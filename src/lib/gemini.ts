import { GoogleGenAI, Type } from "@google/genai";

export interface ExtractedQuestion {
  type: "MCQ" | "ESSAY";
  prompt: string;
  options?: string[];
  correctOption?: number;
  maxMarks: number;
  markingHint?: string;
}

export interface ExtractionResult {
  title: string;
  subject: string;
  description: string;
  questions: ExtractedQuestion[];
  mode: "GEMINI_AI";
  note?: string;
}

export async function extractQuestionsFromScreenshots(
  images: Array<{ base64: string; mimeType: string; filename: string }>,
  subjectHint?: string
): Promise<ExtractionResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured in .env. Please add your Gemini API key to extract questions from paper screenshots."
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  const promptText = `You are an expert academic exam paper parser for a technical LMS platform (supporting both English and Sinhala / Tamil / Mathematics / Engineering / ICT past papers).
Analyze the attached exam paper screenshot(s) carefully and extract ALL questions into clean structured JSON.

Rules:
1. Preserve the exact language of the questions (Sinhala, English, or mixed). Keep math symbols and sub-parts clearly formatted.
2. Separate questions strictly into two types:
   - "MCQ": Multiple Choice Questions. Extract all options (typically 4 or 5 options as an array of clean strings without leading A/B/1/2 prefixes if redundant, or clean text). Predict the most accurate "correctOption" (0-based index) based on subject knowledge. Default maxMarks = 2 unless the paper states otherwise.
   - "ESSAY": Structured / Essay / Diagram / Calculation questions where the student needs to write or draw an answer and upload an Image or PDF. Default maxMarks = 10 unless the paper states otherwise.
3. Also provide a concise "markingHint" for the admin grader.
4. Suggest a fitting paper "title", "subject"${subjectHint ? ` (hint: ${subjectHint})` : ""}, and short "description".`;

  const contents = [
    {
      role: "user",
      parts: [
        { text: promptText },
        ...images.map((img) => ({
          inlineData: {
            mimeType: img.mimeType,
            data: img.base64,
          },
        })),
      ],
    },
  ];

  const candidateModels = [
    ...(process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL.trim()] : []),
    "gemini-3.8-flash",
    "gemini-3.0-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
    "gemini-2.5-pro",
  ];

  const isRetryableError = (msg: string) =>
    msg.includes("404") ||
    msg.includes("NOT_FOUND") ||
    msg.includes("no longer available") ||
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED");

  let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null = null;
  let lastError: unknown = null;

  for (const modelName of candidateModels) {
    // Try each model up to 2 attempts if it hits a transient 503 high-demand spike
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                subject: { type: Type.STRING },
                description: { type: Type.STRING },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      type: { type: Type.STRING, enum: ["MCQ", "ESSAY"] },
                      prompt: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctOption: { type: Type.INTEGER },
                      maxMarks: { type: Type.NUMBER },
                      markingHint: { type: Type.STRING },
                    },
                    required: ["type", "prompt", "maxMarks"],
                  },
                },
              },
              required: ["title", "subject", "description", "questions"],
            },
          },
        });
        break;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);

        // If model doesn't exist (404), skip straight to next model
        if (msg.includes("404") || msg.includes("NOT_FOUND") || msg.includes("no longer available")) {
          break;
        }

        // If transient 503 / 429 high demand, wait briefly before retry or moving to next model
        if (isRetryableError(msg)) {
          if (attempt === 1) {
            await new Promise((r) => setTimeout(r, 1200));
            continue;
          }
          break;
        }

        // Non-retryable error (e.g. invalid API key) — throw immediately
        throw err;
      }
    }
    if (response) break;
  }

  if (!response) {
    const rawMsg = lastError instanceof Error ? lastError.message : String(lastError || "");
    if (rawMsg.includes("503") || rawMsg.includes("UNAVAILABLE") || rawMsg.includes("high demand")) {
      throw new Error(
        "Gemini AI servers are temporarily busy across all models. Please wait 10–15 seconds and click Extract Questions again."
      );
    }
    throw lastError instanceof Error
      ? lastError
      : new Error("No compatible Gemini vision model responded.");
  }

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  const parsed = JSON.parse(text) as Omit<ExtractionResult, "mode">;

  return {
    ...parsed,
    questions: (parsed.questions || []).map((q) => ({
      type: q.type === "ESSAY" ? "ESSAY" : "MCQ",
      prompt: q.prompt,
      options: q.type === "MCQ" ? q.options || ["Option A", "Option B", "Option C", "Option D"] : undefined,
      correctOption: q.type === "MCQ" ? (typeof q.correctOption === "number" ? q.correctOption : 0) : undefined,
      maxMarks: Number(q.maxMarks) || (q.type === "MCQ" ? 2 : 10),
      markingHint: q.markingHint || "",
    })),
    mode: "GEMINI_AI",
  };
}
