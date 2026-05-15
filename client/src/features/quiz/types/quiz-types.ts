export interface Quiz {
  _id: string;
  draftId: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
  status: "pending" | "published";
  totalVoterCount: number; // NEW
  optionStats: number[];   // NEW
  createdAt: string;
}
