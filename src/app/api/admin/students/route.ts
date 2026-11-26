import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const students = await prisma.user.findMany({
      where: { role: "STUDENT" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        indexNumber: true,
        createdAt: true,
        attempts: {
          select: {
            id: true,
            paperId: true,
            totalScore: true,
            status: true,
          },
        },
      },
    });

    const formatted = students.map((s) => {
      // Best score per paper
      const bestByPaper = new Map<string, number>();
      for (const a of s.attempts) {
        const prev = bestByPaper.get(a.paperId) ?? -1;
        if (a.totalScore > prev) bestByPaper.set(a.paperId, a.totalScore);
      }
      const totalScore = Number(
        Array.from(bestByPaper.values())
          .reduce((sum, v) => sum + v, 0)
          .toFixed(1)
      );

      return {
        id: s.id,
        name: s.name,
        email: s.email,
        indexNumber: s.indexNumber || "Q-STU",
        createdAt: s.createdAt,
        papersAttempted: bestByPaper.size,
        totalAttempts: s.attempts.length,
        totalScore,
      };
    });

    return NextResponse.json({
      students: formatted,
      totalCount: formatted.length,
    });
  } catch (error) {
    console.error("GET /api/admin/students error:", error);
    return NextResponse.json(
      { error: "Failed to load registered students." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Student ID required." }, { status: 400 });
    }

    await prisma.user.deleteMany({
      where: { id, role: "STUDENT" },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/students error:", error);
    return NextResponse.json(
      { error: "Failed to remove student." },
      { status: 500 }
    );
  }
}
