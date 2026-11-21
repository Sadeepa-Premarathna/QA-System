import { prisma } from "@/lib/prisma";
import StudentOnboardingGateway from "@/components/StudentOnboardingGateway";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const [papers, students] = await Promise.all([
    prisma.paper.count({ where: { status: "PUBLISHED" } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
  ]);

  return <StudentOnboardingGateway stats={{ papers, students }} />;
}
