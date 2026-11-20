import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Q-ENGINE LMS database...");

  const adminPass = await bcrypt.hash("admin123", 10);
  const studentPass = await bcrypt.hash("student123", 10);

  // 1. Seed Users (1 Admin + 5 Students)
  const admin = await prisma.user.upsert({
    where: { email: "admin@qengine.lk" },
    update: {},
    create: {
      name: "Dr. Kavinda Perera",
      email: "admin@qengine.lk",
      passwordHash: adminPass,
      role: "ADMIN",
      indexNumber: "ADM-001",
    },
  });

  const studentsData = [
    { name: "Sadeepa Lakshan", email: "sadeepa@student.lk", indexNumber: "Q-2026-001" },
    { name: "Nethmi Fernando", email: "nethmi@student.lk", indexNumber: "Q-2026-002" },
    { name: "Tharindu Jayasinghe", email: "tharindu@student.lk", indexNumber: "Q-2026-003" },
    { name: "Dinithi Silva", email: "dinithi@student.lk", indexNumber: "Q-2026-004" },
    { name: "Kavindu Bandara", email: "kavindu@student.lk", indexNumber: "Q-2026-005" },
  ];

  const students = [];
  for (const s of studentsData) {
    const u = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        ...s,
        passwordHash: studentPass,
        role: "STUDENT",
      },
    });
    students.push(u);
  }

  // Check if papers already exist
  const existingPapers = await prisma.paper.count();
  if (existingPapers > 0) {
    console.log("Papers already seeded. Skipping paper creation.");
    return;
  }

  // 2. Seed Paper 1: A/L ICT — Logic Gates, Networking & Database Systems
  const paper1 = await prisma.paper.create({
    data: {
      title: "A/L ICT 2025 — Logic Circuits, Networking & SQL Mastery",
      subject: "A/L ICT",
      description:
        "Full technical assessment covering Boolean algebra, OSI/TCP-IP networking, binary arithmetic, and 3NF database normalization. Includes auto-graded MCQs and diagram-based Essay uploads.",
      durationMinutes: 45,
      status: "PUBLISHED",
      questions: {
        create: [
          {
            orderIndex: 1,
            type: "MCQ",
            prompt:
              "පරිගණක ජාලයක IP ලිපිනයක් MAC ලිපිනයක් බවට පරිවර්තනය කිරීමට භාවිතා කරන ප්‍රොටෝකෝලය කුමක්ද? / Which protocol resolves an IPv4 address to a physical MAC address?",
            options: JSON.stringify(["DNS", "ARP", "DHCP", "ICMP"]),
            correctOption: 1,
            maxMarks: 2,
            markingHint: "Address Resolution Protocol (ARP) maps IP to MAC.",
          },
          {
            orderIndex: 2,
            type: "MCQ",
            prompt:
              "De Morgan's Law අනුව (A + B)' ප්‍රකාශනය සමාන වන්නේ කුමකටද? / According to De Morgan's theorem, (A + B)' is logically equivalent to:",
            options: JSON.stringify(["A' + B'", "A' · B'", "A · B'", "(A · B)'"]),
            correctOption: 1,
            maxMarks: 2,
            markingHint: "NOR is equivalent to AND with inverted inputs: A' · B'.",
          },
          {
            orderIndex: 3,
            type: "MCQ",
            prompt:
              "Hexadecimal අගය 2F₁₆ හි දශමය (Decimal) අගය කුමක්ද? / What is the decimal value of the hexadecimal number 2F₁₆?",
            options: JSON.stringify(["45", "47", "49", "51"]),
            correctOption: 1,
            maxMarks: 2,
            markingHint: "2 × 16 + 15 = 47.",
          },
          {
            orderIndex: 4,
            type: "MCQ",
            prompt:
              "In a relational database, a Candidate Key that is NOT chosen as the Primary Key is called an:",
            options: JSON.stringify([
              "Foreign Key",
              "Alternate Key",
              "Composite Key",
              "Super Key",
            ]),
            correctOption: 1,
            maxMarks: 2,
            markingHint: "Remaining candidate keys are Alternate Keys.",
          },
          {
            orderIndex: 5,
            type: "MCQ",
            prompt:
              "Which Python data structure is immutable and guarantees hashability when containing immutable elements?",
            options: JSON.stringify(["list", "dict", "set", "tuple"]),
            correctOption: 3,
            maxMarks: 2,
            markingHint: "Tuples are immutable sequences.",
          },
          {
            orderIndex: 6,
            type: "ESSAY",
            prompt:
              "A smart greenhouse controller activates a cooling fan (F = 1) when Temperature is High (T = 1) AND Humidity is High (H = 1), OR when Manual Override (M = 1) is enabled.\n(a) Derive the simplified Boolean expression using a Karnaugh Map (K-Map).\n(b) Draw the equivalent logic circuit using ONLY NAND gates.\n\nUpload a clear photo (Image) or PDF scan of your K-Map and circuit diagram.",
            maxMarks: 15,
            markingHint: "Truth table (3m), K-Map simplification F = TH + M (4m), NAND-only conversion & neat diagram (8m).",
          },
          {
            orderIndex: 7,
            type: "ESSAY",
            prompt:
              "විශ්වවිද්‍යාල පුස්තකාල පද්ධතියක් සඳහා ER රූප සටහනක් (ER Diagram) ඇඳ, එහි Entities, Attributes, Primary Keys සහ Cardinalities පැහැදිලිව දක්වන්න.\n(Design an ER Diagram for a University Library System showing Books, Members, Loans, and Fines. Upload as Image or PDF.)",
            maxMarks: 15,
            markingHint: "Entities & Attributes (5m), Relationships & Cardinalities (6m), Keys & clarity (4m).",
          },
        ],
      },
    },
    include: { questions: true },
  });

  // 3. Seed Paper 2: Engineering Technology — Mechanics & Digital Electronics
  const paper2 = await prisma.paper.create({
    data: {
      title: "Engineering Tech — Digital Systems & Embedded Control",
      subject: "Engineering Technology",
      description:
        "Precision technical paper covering Ohm's law, microcontroller PWM, operational amplifiers, and structural force diagrams.",
      durationMinutes: 40,
      status: "PUBLISHED",
      questions: {
        create: [
          {
            orderIndex: 1,
            type: "MCQ",
            prompt:
              "Three resistors of 6Ω each are connected in parallel. What is the total equivalent resistance?",
            options: JSON.stringify(["18 Ω", "6 Ω", "3 Ω", "2 Ω"]),
            correctOption: 3,
            maxMarks: 2,
            markingHint: "1/Req = 1/6 + 1/6 + 1/6 = 3/6 => Req = 2 Ω.",
          },
          {
            orderIndex: 2,
            type: "MCQ",
            prompt:
              "PWM (Pulse Width Modulation) සංඥාවක Duty Cycle එක 75% නම් සහ Vmax = 5V නම්, සාමාන්‍ය ප්‍රතිදාන වෝල්ටීයතාව (Average Voltage) කොපමණද?",
            options: JSON.stringify(["2.50 V", "3.25 V", "3.75 V", "4.25 V"]),
            correctOption: 2,
            maxMarks: 2,
            markingHint: "0.75 × 5V = 3.75V.",
          },
          {
            orderIndex: 3,
            type: "MCQ",
            prompt:
              "Which semiconductor device is primarily used as a voltage regulator in reverse breakdown mode?",
            options: JSON.stringify([
              "Schottky Diode",
              "Zener Diode",
              "Tunnel Diode",
              "Photodiode",
            ]),
            correctOption: 1,
            maxMarks: 2,
            markingHint: "Zener diodes maintain a stable breakdown voltage.",
          },
          {
            orderIndex: 4,
            type: "MCQ",
            prompt:
              "An 8-bit Analog-to-Digital Converter (ADC) has how many discrete quantization levels?",
            options: JSON.stringify(["128", "256", "512", "1024"]),
            correctOption: 1,
            maxMarks: 2,
            markingHint: "2^8 = 256 levels (0 to 255).",
          },
          {
            orderIndex: 5,
            type: "ESSAY",
            prompt:
              "Draw a complete schematic diagram of a microcontroller-driven DC motor speed controller using an N-Channel MOSFET, a flyback diode, and a potentiometer input. Explain the role of the flyback diode during switching transients. (Upload Image or PDF).",
            maxMarks: 12,
            markingHint: "Circuit schematic accuracy (6m), Flyback diode inductive kickback explanation (4m), PWM control notes (2m).",
          },
        ],
      },
    },
    include: { questions: true },
  });

  // 4. Seed realistic Attempts for Leaderboard + 1 Pending Essay Submission for Admin Grading Console
  const p1Mcqs = paper1.questions.filter((q) => q.type === "MCQ");
  const p1Essays = paper1.questions.filter((q) => q.type === "ESSAY");
  const p1Max = paper1.questions.reduce((acc, q) => acc + q.maxMarks, 0);

  const p2Mcqs = paper2.questions.filter((q) => q.type === "MCQ");
  const p2Essays = paper2.questions.filter((q) => q.type === "ESSAY");
  const p2Max = paper2.questions.reduce((acc, q) => acc + q.maxMarks, 0);

  // Helper to seed a graded attempt
  async function createSeedAttempt(
    userId: string,
    paperId: string,
    mcqs: typeof p1Mcqs,
    essays: typeof p1Essays,
    maxPossible: number,
    mcqCorrectTarget: number,
    essayMarksList: Array<number | null>
  ) {
    let mcqScore = 0;
    let mcqCorrect = 0;
    let essayScore = 0;
    let allGraded = true;

    const answersToCreate = [];

    for (let i = 0; i < mcqs.length; i++) {
      const q = mcqs[i];
      const isRight = i < mcqCorrectTarget;
      const chosen = isRight ? q.correctOption! : ((q.correctOption! + 1) % 4);
      if (isRight) {
        mcqScore += q.maxMarks;
        mcqCorrect++;
      }
      answersToCreate.push({
        questionId: q.id,
        selectedOption: chosen,
        isCorrect: isRight,
        allocatedMarks: isRight ? q.maxMarks : 0,
        gradedAt: new Date(),
      });
    }

    for (let i = 0; i < essays.length; i++) {
      const q = essays[i];
      const marks = essayMarksList[i];
      if (marks === null) {
        allGraded = false;
      } else {
        essayScore += marks;
      }
      answersToCreate.push({
        questionId: q.id,
        attachmentUrl: "/uploads/demo-essay-answer.svg",
        attachmentType: "IMAGE",
        attachmentName: "handwritten_solution_scan.svg",
        textNote: "Attached full step-by-step diagram and derivation.",
        allocatedMarks: marks,
        adminFeedback:
          marks !== null
            ? "Clean K-Map simplification and accurate logic diagram. Well structured."
            : null,
        gradedAt: marks !== null ? new Date() : null,
      });
    }

    await prisma.attempt.create({
      data: {
        userId,
        paperId,
        status: allGraded ? "GRADED" : "SUBMITTED",
        mcqScore,
        essayScore,
        totalScore: mcqScore + essayScore,
        maxPossibleScore: maxPossible,
        mcqCorrectCount: mcqCorrect,
        mcqTotalCount: mcqs.length,
        submittedAt: new Date(),
        answers: {
          create: answersToCreate,
        },
      },
    });
  }

  // Nethmi: Top scorer (both papers graded)
  await createSeedAttempt(students[1].id, paper1.id, p1Mcqs, p1Essays, p1Max, 5, [14, 14.5]);
  await createSeedAttempt(students[1].id, paper2.id, p2Mcqs, p2Essays, p2Max, 4, [11]);

  // Tharindu: #2 (both papers graded)
  await createSeedAttempt(students[2].id, paper1.id, p1Mcqs, p1Essays, p1Max, 4, [13, 13.5]);
  await createSeedAttempt(students[2].id, paper2.id, p2Mcqs, p2Essays, p2Max, 4, [10]);

  // Dinithi: #3 (Paper 1 graded, Paper 2 pending essay review!)
  await createSeedAttempt(students[3].id, paper1.id, p1Mcqs, p1Essays, p1Max, 5, [12, 13]);
  await createSeedAttempt(students[3].id, paper2.id, p2Mcqs, p2Essays, p2Max, 3, [null]);

  // Kavindu: #4 (Paper 1 pending essay review!)
  await createSeedAttempt(students[4].id, paper1.id, p1Mcqs, p1Essays, p1Max, 4, [null, 11]);

  // Sadeepa: Demo student (Paper 2 graded, Paper 1 open to attempt!)
  await createSeedAttempt(students[0].id, paper2.id, p2Mcqs, p2Essays, p2Max, 4, [10.5]);

  console.log("Seed complete!");
  console.log("Admin Login:   admin@qengine.lk / admin123");
  console.log("Student Login: sadeepa@student.lk / student123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
