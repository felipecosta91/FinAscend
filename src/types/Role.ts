export interface RoleItem {
  id?: number;
  roleId: number;
  description: string;
  amount: number;
  createdAt: string;
}

export interface Role {
  id?: number;
  name: string;
  budget: number;
  status: "active" | "closed";
  category?: string;
  createdAt: string;
  items?: RoleItem[];
  totalSpent?: number;
}
