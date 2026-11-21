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
  mode: "GEMINI_AI" | "DEMO_FALLBACK";
  note?: string;
}

export async function extractQuestionsFromScreenshots(
  images: Array<{ base64: string; mimeType: string; filename: string }>,
  subjectHint?: string
): Promise<ExtractionResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    // Graceful demo extraction when GEMINI_API_KEY is not configured yet
    return {
      title: subjectHint
        ? `${subjectHint} — Extracted Paper`
        : "Technical Systems & Logic — Model Paper",
      subject: subjectHint || "A/L ICT & Engineering",
      description: `Auto-structured from ${images.length} uploaded paper screenshot(s). Edit any question below or add your GEMINI_API_KEY in .env for live Vision OCR.`,
      mode: "DEMO_FALLBACK",
      note: "GEMINI_API_KEY is not set in .env yet. Showing smart demo extraction so you can test the full Paper Studio workflow immediately.",
      questions: [
        {
          type: "MCQ",
          prompt:
            "පරිගණක ජාලයක OSI ආකෘතියේ (OSI Model) දත්ත පැකට්ටු routing සිදු කරන ස්ථරය කුමක්ද? / Which layer of the OSI model handles logical addressing and packet routing?",
          options: [
            "Data Link Layer (Layer 2)",
            "Network Layer (Layer 3)",
            "Transport Layer (Layer 4)",
            "Session Layer (Layer 5)",
          ],
          correctOption: 1,
          maxMarks: 2,
          markingHint: "Layer 3 (Network Layer) uses IP addresses for routing.",
        },
        {
          type: "MCQ",
          prompt:
            "Binary අගය 101101₂ හි දශමය (Decimal) අගය කුමක්ද? / What is the decimal equivalent of the binary number 101101₂?",
          options: ["43", "45", "47", "53"],
          correctOption: 1,
          maxMarks: 2,
          markingHint: "32 + 8 + 4 + 1 = 45",
        },
        {
          type: "MCQ",
          prompt:
            "Which SQL clause is used to filter aggregated groups after a GROUP BY operation?",
          options: ["WHERE", "ORDER BY", "HAVING", "DISTINCT"],
          correctOption: 2,
          maxMarks: 2,
          markingHint: "HAVING filters grouped rows; WHERE filters individual rows.",
        },
        {
          type: "ESSAY",
          prompt:
            "(a) Normalize the unnormalized student-course table to Third Normal Form (3NF) and clearly show Primary Keys and Foreign Keys.\n(b) පද්ධති ආරක්ෂාව සඳහා Symmetric සහ Asymmetric Encryption අතර වෙනස්කම් රූප සටහනක් ඇසුරින් පැහැදිලි කරන්න. (Upload your handwritten answer as an Image or PDF).",
          maxMarks: 15,
          markingHint:
            "1NF (2m), 2NF (3m), 3NF with PK/FK (4m), Encryption comparison + diagram (6m).",
        },
        {
          type: "ESSAY",
          prompt:
            "Design a logic circuit using only NAND gates for the Boolean expression F = A·B + C' and draw its complete truth table. Upload a clear photo or PDF scan of your circuit diagram.",
          maxMarks: 10,
          markingHint:
            "Boolean simplification (3m), NAND-only circuit diagram (4m), accurate 8-row truth table (3m).",
        },
      ],
    };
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
  ];

  let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null = null;
  let lastError: unknown = null;

  for (const modelName of candidateModels) {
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
      // Only fall back to next model if the model ID was not found / unavailable
      if (!msg.includes("404") && !msg.includes("NOT_FOUND") && !msg.includes("no longer available")) {
        throw err;
      }
    }
  }

  if (!response) {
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
