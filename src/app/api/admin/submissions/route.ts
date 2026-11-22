import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("filter") || "pending"; // pending | graded | all

    const answers = await prisma.answer.findMany({
      where: {
        question: { type: "ESSAY" },
        ...(filter === "pending"
          ? { allocatedMarks: null }
          : filter === "graded"
          ? { NOT: { allocatedMarks: null } }
          : {}),
      },
      orderBy: [{ allocatedMarks: "asc" }, { attempt: { submittedAt: "desc" } }],
      include: {
        question: {
          select: {
            id: true,
            orderIndex: true,
            prompt: true,
            maxMarks: true,
            markingHint: true,
            referenceImage: true,
          },
        },
        attempt: {
          select: {
            id: true,
            submittedAt: true,
            status: true,
            mcqScore: true,
            essayScore: true,
            totalScore: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                indexNumber: true,
              },
            },
            paper: {
              select: {
                id: true,
                title: true,
                subject: true,
              },
            },
          },
        },
      },
    });

    const pendingCount = await prisma.answer.count({
      where: { question: { type: "ESSAY" }, allocatedMarks: null },
    });
    const gradedCount = await prisma.answer.count({
      where: { question: { type: "ESSAY" }, NOT: { allocatedMarks: null } },
    });

    return NextResponse.json({
      submissions: answers,
      counts: {
        pending: pendingCount,
        graded: gradedCount,
        all: pendingCount + gradedCount,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/submissions error:", error);
    return NextResponse.json(
      { error: "Failed to load essay submissions." },
      { status: 500 }
    );
  }
}
