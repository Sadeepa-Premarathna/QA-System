import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ensureOfficialPapers } from "@/lib/ensureOfficialPapers";

export async function GET() {
  try {
    await ensureOfficialPapers();
    const session = await getSession();
    const isAdmin = session?.role === "ADMIN";

    const papers = await prisma.paper.findMany({
      where: isAdmin ? {} : { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      include: {
        questions: {
          select: { id: true, type: true, maxMarks: true },
        },
        _count: {
          select: { attempts: true },
        },
        attempts: session
          ? {
              where: { userId: session.userId },
              orderBy: { submittedAt: "desc" },
              take: 1,
              select: {
                id: true,
                status: true,
                mcqScore: true,
                essayScore: true,
                totalScore: true,
                maxPossibleScore: true,
                submittedAt: true,
              },
            }
          : false,
      },
    });

    const formatted = papers.map((p) => {
      const mcqCount = p.questions.filter((q) => q.type === "MCQ").length;
      const essayCount = p.questions.filter((q) => q.type === "ESSAY").length;
      const totalMarks = p.questions.reduce((sum, q) => sum + q.maxMarks, 0);
      return {
        id: p.id,
        title: p.title,
        subject: p.subject,
        description: p.description,
        durationMinutes: p.durationMinutes,
        status: p.status,
        createdAt: p.createdAt,
        mcqCount,
        essayCount,
        totalMarks,
        attemptsCount: p._count.attempts,
        myAttempt: Array.isArray(p.attempts) && p.attempts.length > 0 ? p.attempts[0] : null,
      };
    });

    return NextResponse.json({ papers: formatted });
  } catch (error) {
    console.error("GET /api/papers error:", error);
    return NextResponse.json({ error: "Failed to load papers." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const title = String(body.title || "").trim();
    const subject = String(body.subject || "").trim();
    const description = String(body.description || "").trim();
    const durationMinutes = Number(body.durationMinutes) || 60;
    const status = body.status === "DRAFT" ? "DRAFT" : "PUBLISHED";
    const sourceImages = Array.isArray(body.sourceImages) ? body.sourceImages : [];
    const questions = Array.isArray(body.questions) ? body.questions : [];

    if (!title || !subject || questions.length === 0) {
      return NextResponse.json(
        { error: "Title, subject, and at least one question are required." },
        { status: 400 }
      );
    }

    const paper = await prisma.paper.create({
      data: {
        title,
        subject,
        description,
        durationMinutes,
        status,
        sourceImages: sourceImages.length > 0 ? JSON.stringify(sourceImages) : null,
        questions: {
          create: questions.map(
            (
              q: {
                type: string;
                prompt: string;
                options?: string[];
                correctOption?: number;
                maxMarks?: number;
                referenceImage?: string;
                markingHint?: string;
              },
              idx: number
            ) => ({
              orderIndex: idx + 1,
              type: q.type === "ESSAY" ? "ESSAY" : "MCQ",
              prompt:
                String(q.prompt || "").trim() ||
                (q.referenceImage ? "Refer to the question image below." : ""),
              options:
                q.type === "MCQ"
                  ? JSON.stringify(
                      Array.isArray(q.options) && q.options.length > 0
                        ? q.options
                        : ["Option A", "Option B", "Option C", "Option D"]
                    )
                  : null,
              correctOption:
                q.type === "MCQ" ? Number(q.correctOption ?? 0) : null,
              maxMarks: Number(q.maxMarks) || (q.type === "MCQ" ? 2 : 10),
              referenceImage: q.referenceImage || null,
              markingHint: q.markingHint || null,
            })
          ),
        },
      },
      include: { questions: true },
    });

    return NextResponse.json({ paper }, { status: 201 });
  } catch (error) {
    console.error("POST /api/papers error:", error);
    return NextResponse.json({ error: "Failed to create paper." }, { status: 500 });
  }
}
