import { prisma } from "@/lib/prisma";
import StudentOnboardingGateway from "@/components/StudentOnboardingGateway";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  let papers = 0;
  let students = 0;

  try {
    [papers, students] = await Promise.all([
      prisma.paper.count({ where: { status: "PUBLISHED" } }),
      prisma.user.count({ where: { role: "STUDENT" } }),
    ]);
  } catch (err) {
    console.error("RegisterPage stats fetch warning:", err);
  }

  return <StudentOnboardingGateway stats={{ papers, students }} />;
}
