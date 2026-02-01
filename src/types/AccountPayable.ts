export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface AccountPayable {
  id?: number;
  description: string;
  amount: number;
  dueDate: string;
  category?: string;
  status: "paid" | "unpaid";
  checklist: string; // JSON string of ChecklistItem[]
}
