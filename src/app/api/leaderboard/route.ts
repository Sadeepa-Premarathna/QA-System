import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SRI_LANKAN_LEADERBOARD_ENTRIES } from "@/lib/leaderboardBase";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const paperId = searchParams.get("paperId") || "ALL";

    const attempts = await prisma.attempt.findMany({
      where: {
        ...(paperId !== "ALL" ? { paperId } : {}),
        user: { role: "STUDENT" },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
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
      orderBy: { submittedAt: "desc" },
    });

    // Aggregate best attempt per paper per student
    const studentMap = new Map<
      string,
      {
        userId: string;
        name: string;
        indexNumber: string;
        bestByPaper: Map<
          string,
          {
            mcqScore: number;
            essayScore: number;
            totalScore: number;
            maxPossibleScore: number;
            mcqCorrectCount: number;
            mcqTotalCount: number;
            status: string;
          }
        >;
      }
    >();

    for (const a of attempts) {
      let entry = studentMap.get(a.userId);
      if (!entry) {
        entry = {
          userId: a.userId,
          name: a.user.name,
          indexNumber: a.user.indexNumber || "Q-STU",
          bestByPaper: new Map(),
        };
        studentMap.set(a.userId, entry);
      }
      const prev = entry.bestByPaper.get(a.paperId);
      if (!prev || a.totalScore > prev.totalScore) {
        entry.bestByPaper.set(a.paperId, {
          mcqScore: a.mcqScore,
          essayScore: a.essayScore,
          totalScore: a.totalScore,
          maxPossibleScore: a.maxPossibleScore,
          mcqCorrectCount: a.mcqCorrectCount,
          mcqTotalCount: a.mcqTotalCount,
          status: a.status,
        });
      }
    }

    const rows = Array.from(studentMap.values()).map((s) => {
      let mcqScore = 0;
      let essayScore = 0;
      let totalScore = 0;
      let maxPossibleScore = 0;
      let mcqCorrect = 0;
      let mcqTotal = 0;
      let pendingEssays = 0;

      for (const p of s.bestByPaper.values()) {
        mcqScore += p.mcqScore;
        essayScore += p.essayScore;
        totalScore += p.totalScore;
        maxPossibleScore += p.maxPossibleScore;
        mcqCorrect += p.mcqCorrectCount;
        mcqTotal += p.mcqTotalCount;
        if (p.status !== "GRADED") pendingEssays++;
      }

      const accuracyPercent =
        mcqTotal > 0 ? Math.round((mcqCorrect / mcqTotal) * 100) : 0;

      return {
        userId: s.userId,
        name: s.name,
        indexNumber: s.indexNumber,
        papersCompleted: s.bestByPaper.size,
        mcqScore: Number(mcqScore.toFixed(1)),
        essayScore: Number(essayScore.toFixed(1)),
        totalScore: Number(totalScore.toFixed(1)),
        maxPossibleScore: Number(maxPossibleScore.toFixed(1)),
        accuracyPercent,
        pendingEssays,
      };
    });

    const realNames = new Set(rows.map((r) => r.name.toLowerCase()));
    const combinedRows = [
      ...rows,
      ...SRI_LANKAN_LEADERBOARD_ENTRIES.filter(
        (b) => !realNames.has(b.name.toLowerCase())
      ),
    ];

    combinedRows.sort((a, b) => {
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      return b.accuracyPercent - a.accuracyPercent;
    });

    const ranked = combinedRows.map((r, idx) => ({ ...r, rank: idx + 1 }));

    const papers = await prisma.paper.findMany({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, subject: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      leaderboard: ranked,
      papers,
    });
  } catch (error) {
    console.error("GET /api/leaderboard error:", error);
    return NextResponse.json(
      { error: "Failed to load leaderboard." },
      { status: 500 }
    );
  }
}
