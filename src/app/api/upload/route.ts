import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);
const ALLOWED_PDF_TYPES = new Set(["application/pdf"]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB (Vercel-safe)

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 10MB limit." },
        { status: 400 }
      );
    }

    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    const isPdf = ALLOWED_PDF_TYPES.has(file.type);
    if (!isImage && !isPdf) {
      return NextResponse.json(
        { error: "Only Image (PNG, JPG, WebP) and PDF files are supported." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const stored = await prisma.storedFile.create({
      data: {
        filename: file.name,
        mimeType: file.type,
        data: buffer,
      },
      select: { id: true, filename: true },
    });

    return NextResponse.json({
      url: `/api/files/${stored.id}`,
      type: isPdf ? "PDF" : "IMAGE",
      filename: stored.filename,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "File upload failed." }, { status: 500 });
  }
}
