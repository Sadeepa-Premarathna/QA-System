import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { extractQuestionsFromScreenshots } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const formData = await request.formData();
    const subjectHint = String(formData.get("subjectHint") || "").trim();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Please upload at least one paper screenshot." },
        { status: 400 }
      );
    }

    const savedUrls: string[] = [];
    const imagePayloads: Array<{ base64: string; mimeType: string; filename: string }> = [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const mimeType = file.type || "image/png";

      const stored = await prisma.storedFile.create({
        data: {
          filename: file.name,
          mimeType,
          data: buffer,
        },
        select: { id: true },
      });
      savedUrls.push(`/api/files/${stored.id}`);

      imagePayloads.push({
        base64: buffer.toString("base64"),
        mimeType,
        filename: file.name,
      });
    }

    const extracted = await extractQuestionsFromScreenshots(imagePayloads, subjectHint);

    return NextResponse.json({
      ...extracted,
      sourceImages: savedUrls,
    });
  } catch (error) {
    console.error("POST /api/admin/extract error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `AI Extraction failed: ${error.message}`
            : "AI Extraction failed.",
      },
      { status: 500 }
    );
  }
}
