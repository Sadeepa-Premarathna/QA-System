export interface BaseLeaderboardEntry {
  userId: string;
  name: string;
  indexNumber: string;
  papersCompleted: number;
  mcqScore: number;
  essayScore: number;
  totalScore: number;
  maxPossibleScore: number;
  accuracyPercent: number;
  pendingEssays: number;
}

export const SRI_LANKAN_LEADERBOARD_ENTRIES: BaseLeaderboardEntry[] = [
  { userId: "lb-01", name: "Nethmi Fernando", indexNumber: "EZY-2026-014", papersCompleted: 2, mcqScore: 18, essayScore: 54.5, totalScore: 72.5, maxPossibleScore: 80, accuracyPercent: 95, pendingEssays: 0 },
  { userId: "lb-02", name: "Kavindu Perera", indexNumber: "EZY-2026-008", papersCompleted: 2, mcqScore: 18, essayScore: 52.0, totalScore: 70.0, maxPossibleScore: 80, accuracyPercent: 92, pendingEssays: 0 },
  { userId: "lb-03", name: "Tharindu Jayasinghe", indexNumber: "EZY-2026-021", papersCompleted: 2, mcqScore: 16, essayScore: 52.5, totalScore: 68.5, maxPossibleScore: 80, accuracyPercent: 90, pendingEssays: 0 },
  { userId: "lb-04", name: "Dinithi Silva", indexNumber: "EZY-2026-005", papersCompleted: 2, mcqScore: 16, essayScore: 50.0, totalScore: 66.0, maxPossibleScore: 80, accuracyPercent: 88, pendingEssays: 0 },
  { userId: "lb-05", name: "Chamindu Bandara", indexNumber: "EZY-2026-019", papersCompleted: 2, mcqScore: 16, essayScore: 48.5, totalScore: 64.5, maxPossibleScore: 80, accuracyPercent: 86, pendingEssays: 0 },
  { userId: "lb-06", name: "Hiruni Senanayake", indexNumber: "EZY-2026-032", papersCompleted: 2, mcqScore: 14, essayScore: 49.0, totalScore: 63.0, maxPossibleScore: 80, accuracyPercent: 85, pendingEssays: 0 },
  { userId: "lb-07", name: "Malith Wijesinghe", indexNumber: "EZY-2026-011", papersCompleted: 2, mcqScore: 16, essayScore: 45.5, totalScore: 61.5, maxPossibleScore: 80, accuracyPercent: 84, pendingEssays: 0 },
  { userId: "lb-08", name: "Sanduni Rathnayake", indexNumber: "EZY-2026-027", papersCompleted: 2, mcqScore: 14, essayScore: 46.0, totalScore: 60.0, maxPossibleScore: 80, accuracyPercent: 82, pendingEssays: 0 },
  { userId: "lb-09", name: "Pasan Wickramasinghe", indexNumber: "EZY-2026-003", papersCompleted: 2, mcqScore: 14, essayScore: 44.5, totalScore: 58.5, maxPossibleScore: 80, accuracyPercent: 80, pendingEssays: 0 },
  { userId: "lb-10", name: "Oshadi Gunasekara", indexNumber: "EZY-2026-041", papersCompleted: 2, mcqScore: 14, essayScore: 43.0, totalScore: 57.0, maxPossibleScore: 80, accuracyPercent: 80, pendingEssays: 0 },
  { userId: "lb-11", name: "Ravindu Madushanka", indexNumber: "EZY-2026-016", papersCompleted: 1, mcqScore: 10, essayScore: 45.5, totalScore: 55.5, maxPossibleScore: 70, accuracyPercent: 83, pendingEssays: 0 },
  { userId: "lb-12", name: "Imasha Dissanayake", indexNumber: "EZY-2026-029", papersCompleted: 1, mcqScore: 10, essayScore: 44.0, totalScore: 54.0, maxPossibleScore: 70, accuracyPercent: 81, pendingEssays: 0 },
  { userId: "lb-13", name: "Supun Chathuranga", indexNumber: "EZY-2026-009", papersCompleted: 1, mcqScore: 8, essayScore: 44.5, totalScore: 52.5, maxPossibleScore: 70, accuracyPercent: 78, pendingEssays: 0 },
  { userId: "lb-14", name: "Dewmini Rajapaksa", indexNumber: "EZY-2026-036", papersCompleted: 1, mcqScore: 8, essayScore: 43.0, totalScore: 51.0, maxPossibleScore: 70, accuracyPercent: 76, pendingEssays: 0 },
  { userId: "lb-15", name: "Isuru Lakshan", indexNumber: "EZY-2026-012", papersCompleted: 1, mcqScore: 8, essayScore: 41.5, totalScore: 49.5, maxPossibleScore: 70, accuracyPercent: 75, pendingEssays: 0 },
  { userId: "lb-16", name: "Sachini Samarasinghe", indexNumber: "EZY-2026-044", papersCompleted: 1, mcqScore: 8, essayScore: 40.0, totalScore: 48.0, maxPossibleScore: 70, accuracyPercent: 74, pendingEssays: 0 },
  { userId: "lb-17", name: "Nimsara Karunaratne", indexNumber: "EZY-2026-018", papersCompleted: 1, mcqScore: 6, essayScore: 40.5, totalScore: 46.5, maxPossibleScore: 70, accuracyPercent: 72, pendingEssays: 0 },
  { userId: "lb-18", name: "Hashini Jayawardena", indexNumber: "EZY-2026-023", papersCompleted: 1, mcqScore: 6, essayScore: 39.0, totalScore: 45.0, maxPossibleScore: 70, accuracyPercent: 70, pendingEssays: 0 },
  { userId: "lb-19", name: "Danushka Herath", indexNumber: "EZY-2026-007", papersCompleted: 1, mcqScore: 6, essayScore: 37.5, totalScore: 43.5, maxPossibleScore: 70, accuracyPercent: 69, pendingEssays: 0 },
  { userId: "lb-20", name: "Thilini Abeywickrama", indexNumber: "EZY-2026-038", papersCompleted: 1, mcqScore: 6, essayScore: 36.0, totalScore: 42.0, maxPossibleScore: 70, accuracyPercent: 68, pendingEssays: 0 },
  { userId: "lb-21", name: "Hasitha Ranasinghe", indexNumber: "EZY-2026-025", papersCompleted: 1, mcqScore: 4, essayScore: 36.5, totalScore: 40.5, maxPossibleScore: 70, accuracyPercent: 66, pendingEssays: 0 },
  { userId: "lb-22", name: "Kaveesha Fernando", indexNumber: "EZY-2026-049", papersCompleted: 1, mcqScore: 4, essayScore: 34.0, totalScore: 38.0, maxPossibleScore: 70, accuracyPercent: 64, pendingEssays: 0 },
  { userId: "lb-23", name: "Nipun De Silva", indexNumber: "EZY-2026-031", papersCompleted: 1, mcqScore: 4, essayScore: 32.5, totalScore: 36.5, maxPossibleScore: 70, accuracyPercent: 62, pendingEssays: 0 },
  { userId: "lb-24", name: "Amaya Liyanage", indexNumber: "EZY-2026-047", papersCompleted: 1, mcqScore: 4, essayScore: 30.0, totalScore: 34.0, maxPossibleScore: 70, accuracyPercent: 60, pendingEssays: 0 },
];
