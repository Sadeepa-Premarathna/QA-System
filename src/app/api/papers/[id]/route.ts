import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getSession();
    const isAdmin = session?.role === "ADMIN";

    const paper = await prisma.paper.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { orderIndex: "asc" },
        },
      },
    });

    if (!paper || (!isAdmin && paper.status !== "PUBLISHED")) {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }

    let myAttempt = null;
    if (session) {
      myAttempt = await prisma.attempt.findFirst({
        where: { userId: session.userId, paperId: paper.id },
        orderBy: { submittedAt: "desc" },
        include: {
          answers: true,
        },
      });
    }

    const revealAnswers = isAdmin || Boolean(myAttempt);

    const questions = paper.questions.map((q) => ({
      id: q.id,
      orderIndex: q.orderIndex,
      type: q.type,
      prompt: q.prompt,
      options: q.options ? (JSON.parse(q.options) as string[]) : [],
      maxMarks: q.maxMarks,
      referenceImage: q.referenceImage,
      ...(revealAnswers
        ? { correctOption: q.correctOption, markingHint: q.markingHint }
        : {}),
    }));

    return NextResponse.json({
      paper: {
        id: paper.id,
        title: paper.title,
        subject: paper.subject,
        description: paper.description,
        durationMinutes: paper.durationMinutes,
        status: paper.status,
        sourceImages: paper.sourceImages
          ? (JSON.parse(paper.sourceImages) as string[])
          : [],
        questions,
      },
      myAttempt,
    });
  } catch (error) {
    console.error("GET /api/papers/[id] error:", error);
    return NextResponse.json({ error: "Failed to load paper." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }
    const { id } = await context.params;
    const body = await request.json();

    // Update paper metadata
    await prisma.paper.update({
      where: { id },
      data: {
        ...(body.status ? { status: body.status === "DRAFT" ? "DRAFT" : "PUBLISHED" } : {}),
        ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
        ...(body.subject !== undefined ? { subject: String(body.subject).trim() } : {}),
        ...(body.description !== undefined ? { description: String(body.description).trim() } : {}),
        ...(body.durationMinutes !== undefined
          ? { durationMinutes: Number(body.durationMinutes) || 60 }
          : {}),
      },
    });

    // If full questions array is provided, sync questions while preserving existing IDs & student answers
    if (Array.isArray(body.questions)) {
      const existingQuestions = await prisma.question.findMany({
        where: { paperId: id },
        select: { id: true },
      });
      const existingIdSet = new Set(existingQuestions.map((q) => q.id));

      const incomingQuestions = body.questions as Array<{
        id?: string;
        type: string;
        prompt: string;
        options?: string[];
        correctOption?: number;
        maxMarks?: number;
        referenceImage?: string | null;
        markingHint?: string | null;
      }>;

      const keptIds = new Set<string>();

      for (let idx = 0; idx < incomingQuestions.length; idx++) {
        const q = incomingQuestions[idx];
        const isMcq = q.type !== "ESSAY";
        const questionData = {
          orderIndex: idx + 1,
          type: isMcq ? "MCQ" : "ESSAY",
          prompt:
            String(q.prompt || "").trim() ||
            (q.referenceImage ? "Refer to the question image below." : ""),
          options: isMcq
            ? JSON.stringify(
                Array.isArray(q.options) && q.options.length > 0
                  ? q.options
                  : ["Option A", "Option B", "Option C", "Option D"]
              )
            : null,
          correctOption: isMcq ? Number(q.correctOption ?? 0) : null,
          maxMarks: Number(q.maxMarks) || (isMcq ? 2 : 10),
          referenceImage: q.referenceImage || null,
          markingHint: q.markingHint || null,
        };

        if (q.id && existingIdSet.has(q.id)) {
          keptIds.add(q.id);
          await prisma.question.update({
            where: { id: q.id },
            data: questionData,
          });
        } else {
          await prisma.question.create({
            data: {
              paperId: id,
              ...questionData,
            },
          });
        }
      }

      const toDelete = existingQuestions
        .map((q) => q.id)
        .filter((qid) => !keptIds.has(qid));
      if (toDelete.length > 0) {
        await prisma.question.deleteMany({
          where: { id: { in: toDelete }, paperId: id },
        });
      }
    }

    const updated = await prisma.paper.findUnique({
      where: { id },
      include: { questions: { orderBy: { orderIndex: "asc" } } },
    });

    return NextResponse.json({ paper: updated });
  } catch (error) {
    console.error("PATCH /api/papers/[id] error:", error);
    return NextResponse.json({ error: "Failed to update paper." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }
    const { id } = await context.params;
    await prisma.paper.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/papers/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete paper." }, { status: 500 });
  }
}
