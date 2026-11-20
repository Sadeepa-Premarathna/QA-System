import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const answerId = String(body.answerId || "");
    const allocatedMarks = Number(body.allocatedMarks);
    const adminFeedback = String(body.adminFeedback || "").trim();

    if (!answerId || Number.isNaN(allocatedMarks)) {
      return NextResponse.json(
        { error: "Valid answerId and numeric allocatedMarks are required." },
        { status: 400 }
      );
    }

    const answer = await prisma.answer.findUnique({
      where: { id: answerId },
      include: { question: true, attempt: true },
    });

    if (!answer) {
      return NextResponse.json({ error: "Submission not found." }, { status: 404 });
    }

    if (allocatedMarks < 0 || allocatedMarks > answer.question.maxMarks) {
      return NextResponse.json(
        {
          error: `Marks must be between 0 and ${answer.question.maxMarks}.`,
        },
        { status: 400 }
      );
    }

    await prisma.answer.update({
      where: { id: answerId },
      data: {
        allocatedMarks,
        adminFeedback: adminFeedback || null,
        gradedAt: new Date(),
      },
    });

    // Recalculate attempt essayScore, totalScore, and status
    const allAttemptAnswers = await prisma.answer.findMany({
      where: { attemptId: answer.attemptId },
      include: { question: { select: { type: true } } },
    });

    let essayScore = 0;
    let allEssaysGraded = true;

    for (const a of allAttemptAnswers) {
      if (a.question.type === "ESSAY") {
        if (a.allocatedMarks === null) {
          allEssaysGraded = false;
        } else {
          essayScore += a.allocatedMarks;
        }
      }
    }

    const updatedAttempt = await prisma.attempt.update({
      where: { id: answer.attemptId },
      data: {
        essayScore,
        totalScore: answer.attempt.mcqScore + essayScore,
        status: allEssaysGraded ? "GRADED" : "SUBMITTED",
      },
    });

    return NextResponse.json({
      ok: true,
      attempt: updatedAttempt,
    });
  } catch (error) {
    console.error("POST /api/admin/grade error:", error);
    return NextResponse.json({ error: "Failed to allocate marks." }, { status: 500 });
  }
}
