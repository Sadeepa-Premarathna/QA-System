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

    const updated = await prisma.paper.update({
      where: { id },
      data: {
        ...(body.status ? { status: body.status === "DRAFT" ? "DRAFT" : "PUBLISHED" } : {}),
        ...(body.title ? { title: String(body.title).trim() } : {}),
        ...(body.subject ? { subject: String(body.subject).trim() } : {}),
      },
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
