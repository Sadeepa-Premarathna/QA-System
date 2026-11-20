import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Please log in to submit." }, { status: 401 });
    }

    const body = await request.json();
    const paperId = String(body.paperId || "");
    const mcqAnswers: Record<string, number> = body.mcqAnswers || {};
    const essayAnswers: Record<
      string,
      {
        attachmentUrl?: string;
        attachmentType?: string;
        attachmentName?: string;
        textNote?: string;
      }
    > = body.essayAnswers || {};

    const paper = await prisma.paper.findUnique({
      where: { id: paperId },
      include: { questions: { orderBy: { orderIndex: "asc" } } },
    });

    if (!paper || paper.status !== "PUBLISHED") {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }

    let mcqScore = 0;
    let mcqCorrectCount = 0;
    let mcqTotalCount = 0;
    let hasEssays = false;
    const maxPossibleScore = paper.questions.reduce((acc, q) => acc + q.maxMarks, 0);

    const answersToCreate = paper.questions.map((q) => {
      if (q.type === "MCQ") {
        mcqTotalCount++;
        const selected =
          typeof mcqAnswers[q.id] === "number" ? mcqAnswers[q.id] : null;
        const isCorrect = selected !== null && selected === q.correctOption;
        if (isCorrect) {
          mcqScore += q.maxMarks;
          mcqCorrectCount++;
        }
        return {
          questionId: q.id,
          selectedOption: selected,
          isCorrect,
          allocatedMarks: isCorrect ? q.maxMarks : 0,
          gradedAt: new Date(),
        };
      } else {
        hasEssays = true;
        const e = essayAnswers[q.id] || {};
        return {
          questionId: q.id,
          attachmentUrl: e.attachmentUrl || null,
          attachmentType: e.attachmentType || null,
          attachmentName: e.attachmentName || null,
          textNote: e.textNote ? String(e.textNote).trim() : null,
          allocatedMarks: null, // Pending admin review
        };
      }
    });

    const attempt = await prisma.attempt.create({
      data: {
        userId: session.userId,
        paperId: paper.id,
        status: hasEssays ? "SUBMITTED" : "GRADED",
        mcqScore,
        essayScore: 0,
        totalScore: mcqScore,
        maxPossibleScore,
        mcqCorrectCount,
        mcqTotalCount,
        submittedAt: new Date(),
        answers: {
          create: answersToCreate,
        },
      },
      include: {
        answers: true,
      },
    });

    return NextResponse.json({ attempt }, { status: 201 });
  } catch (error) {
    console.error("POST /api/attempts error:", error);
    return NextResponse.json({ error: "Failed to submit paper." }, { status: 500 });
  }
}
