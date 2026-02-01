import * as SQLite from "expo-sqlite";

const DB_NAME = "contas.db";

export class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;

  async init() {
    this.db = await SQLite.openDatabaseAsync(DB_NAME);
    await this.createTables();
  }

  private async createTables() {
    if (!this.db) throw new Error("Database not initialized");

    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        type TEXT NOT NULL,
        date TEXT NOT NULL,
        category TEXT
      );

      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        color TEXT,
        icon TEXT
      );

      CREATE TABLE IF NOT EXISTS accounts_payable (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        dueDate TEXT NOT NULL,
        category TEXT,
        status TEXT NOT NULL,
        checklist TEXT
      );

      CREATE TABLE IF NOT EXISTS roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        budget REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        category TEXT,
        createdAt TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS role_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        roleId INTEGER NOT NULL,
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        createdAt TEXT NOT NULL,
        FOREIGN KEY (roleId) REFERENCES roles(id) ON DELETE CASCADE
      );
    `);
  }

  async addTransaction(transaction: {
    description: string;
    amount: number;
    type: string;
    date: string;
    category?: string;
  }) {
    if (!this.db) throw new Error("Database not initialized");

    const result = await this.db.runAsync(
      "INSERT INTO transactions (description, amount, type, date, category) VALUES (?, ?, ?, ?, ?)",
      transaction.description,
      transaction.amount,
      transaction.type,
      transaction.date,
      transaction.category || null,
    );
    return result.lastInsertRowId;
  }

  async getAllTransactions() {
    if (!this.db) throw new Error("Database not initialized");

    const result = await this.db.getAllAsync(
      "SELECT * FROM transactions ORDER BY date DESC",
    );
    return result;
  }

  async getTransactionsByRange(startIso: string, endIso: string) {
    if (!this.db) throw new Error("Database not initialized");

    const result = await this.db.getAllAsync(
      "SELECT * FROM transactions WHERE date >= ? AND date < ? ORDER BY date DESC",
      startIso,
      endIso,
    );
    return result;
  }

  async getTransactionById(id: number) {
    if (!this.db) throw new Error("Database not initialized");

    const result = await this.db.getFirstAsync(
      "SELECT * FROM transactions WHERE id = ?",
      id,
    );
    return result;
  }

  async updateTransaction(
    id: number,
    transaction: {
      description: string;
      amount: number;
      type: string;
      date: string;
      category?: string;
    },
  ) {
    if (!this.db) throw new Error("Database not initialized");

    await this.db.runAsync(
      "UPDATE transactions SET description = ?, amount = ?, type = ?, date = ?, category = ? WHERE id = ?",
      transaction.description,
      transaction.amount,
      transaction.type,
      transaction.date,
      transaction.category || null,
      id,
    );
  }

  async deleteTransaction(id: number) {
    if (!this.db) throw new Error("Database not initialized");

    await this.db.runAsync("DELETE FROM transactions WHERE id = ?", id);
  }

  async getBalance() {
    if (!this.db) throw new Error("Database not initialized");

    const income = await this.db.getFirstAsync<{ total: number }>(
      "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'income'",
    );
    const expense = await this.db.getFirstAsync<{ total: number }>(
      "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'expense'",
    );

    return {
      income: income?.total || 0,
      expense: expense?.total || 0,
      balance: (income?.total || 0) - (expense?.total || 0),
    };
  }

  async getBalanceByRange(startIso: string, endIso: string) {
    if (!this.db) throw new Error("Database not initialized");

    const income = await this.db.getFirstAsync<{ total: number }>(
      "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'income' AND date >= ? AND date < ?",
      startIso,
      endIso,
    );
    const expense = await this.db.getFirstAsync<{ total: number }>(
      "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'expense' AND date >= ? AND date < ?",
      startIso,
      endIso,
    );

    return {
      income: income?.total || 0,
      expense: expense?.total || 0,
      balance: (income?.total || 0) - (expense?.total || 0),
    };
  }

  async clearAllTransactions() {
    if (!this.db) throw new Error("Database not initialized");

    await this.db.runAsync("DELETE FROM transactions");
  }

  // Category methods
  async addCategory(category: { name: string; color?: string; icon?: string }) {
    if (!this.db) throw new Error("Database not initialized");

    const result = await this.db.runAsync(
      "INSERT INTO categories (name, color, icon) VALUES (?, ?, ?)",
      category.name,
      category.color || null,
      category.icon || null,
    );
    return result.lastInsertRowId;
  }

  async getAllCategories() {
    if (!this.db) throw new Error("Database not initialized");

    const result = await this.db.getAllAsync(
      "SELECT * FROM categories ORDER BY name ASC",
    );
    return result;
  }

  async deleteCategory(id: number) {
    if (!this.db) throw new Error("Database not initialized");

    await this.db.runAsync("DELETE FROM categories WHERE id = ?", id);
  }

  async updateCategory(
    id: number,
    category: { name: string; color?: string; icon?: string },
  ) {
    if (!this.db) throw new Error("Database not initialized");

    await this.db.runAsync(
      "UPDATE categories SET name = ?, color = ?, icon = ? WHERE id = ?",
      category.name,
      category.color || null,
      category.icon || null,
      id,
    );
  }

  // Account Payable methods
  async addAccountPayable(account: {
    description: string;
    amount: number;
    dueDate: string;
    category?: string;
    status: "paid" | "unpaid";
    checklist: string;
  }) {
    if (!this.db) throw new Error("Database not initialized");

    const result = await this.db.runAsync(
      "INSERT INTO accounts_payable (description, amount, dueDate, category, status, checklist) VALUES (?, ?, ?, ?, ?, ?)",
      account.description,
      account.amount,
      account.dueDate,
      account.category || null,
      account.status,
      account.checklist,
    );
    return result.lastInsertRowId;
  }

  async getAllAccountsPayable() {
    if (!this.db) throw new Error("Database not initialized");

    const result = await this.db.getAllAsync(
      "SELECT * FROM accounts_payable ORDER BY dueDate ASC",
    );
    return result;
  }

  async updateAccountPayable(
    id: number,
    account: {
      description: string;
      amount: number;
      dueDate: string;
      category?: string;
      status: "paid" | "unpaid";
      checklist: string;
    },
  ) {
    if (!this.db) throw new Error("Database not initialized");

    await this.db.runAsync(
      "UPDATE accounts_payable SET description = ?, amount = ?, dueDate = ?, category = ?, status = ?, checklist = ? WHERE id = ?",
      account.description,
      account.amount,
      account.dueDate,
      account.category || null,
      account.status,
      account.checklist,
      id,
    );
  }

  async deleteAccountPayable(id: number) {
    if (!this.db) throw new Error("Database not initialized");

    await this.db.runAsync("DELETE FROM accounts_payable WHERE id = ?", id);
  }

  async payAccount(id: number) {
    if (!this.db) throw new Error("Database not initialized");

    const account = await this.db.getFirstAsync<{
      description: string;
      amount: number;
      category: string;
      checklist: string;
    }>("SELECT * FROM accounts_payable WHERE id = ?", id);

    if (!account) throw new Error("Account not found");

    await this.db.withTransactionAsync(async () => {
      // Update account status
      await this.db?.runAsync(
        "UPDATE accounts_payable SET status = 'paid' WHERE id = ?",
        id,
      );

      // Add to transactions
      await this.db?.runAsync(
        "INSERT INTO transactions (description, amount, type, date, category) VALUES (?, ?, ?, ?, ?)",
        account.description,
        account.amount,
        "expense",
        new Date().toISOString(),
        account.category || null,
      );
    });
  }

  // Role methods
  async addRole(role: { name: string; budget: number; category?: string }) {
    if (!this.db) throw new Error("Database not initialized");

    const result = await this.db.runAsync(
      "INSERT INTO roles (name, budget, status, category, createdAt) VALUES (?, ?, 'active', ?, ?)",
      role.name,
      role.budget,
      role.category || null,
      new Date().toISOString(),
    );
    return result.lastInsertRowId;
  }

  async getAllRoles() {
    if (!this.db) throw new Error("Database not initialized");

    const roles = await this.db.getAllAsync<{
      id: number;
      name: string;
      budget: number;
      status: string;
      category: string;
      createdAt: string;
    }>("SELECT * FROM roles ORDER BY createdAt DESC");

    // Get items and calculate total for each role
    const rolesWithItems = await Promise.all(
      roles.map(async (role) => {
        const items = await this.db!.getAllAsync<{
          id: number;
          roleId: number;
          description: string;
          amount: number;
          createdAt: string;
        }>(
          "SELECT * FROM role_items WHERE roleId = ? ORDER BY createdAt DESC",
          role.id,
        );

        const totalSpent = items.reduce((sum, item) => sum + item.amount, 0);

        return {
          ...role,
          items,
          totalSpent,
        };
      }),
    );

    return rolesWithItems;
  }

  async getRoleById(id: number) {
    if (!this.db) throw new Error("Database not initialized");

    const role = await this.db.getFirstAsync<{
      id: number;
      name: string;
      budget: number;
      status: string;
      category: string;
      createdAt: string;
    }>("SELECT * FROM roles WHERE id = ?", id);

    if (!role) return null;

    const items = await this.db.getAllAsync<{
      id: number;
      roleId: number;
      description: string;
      amount: number;
      createdAt: string;
    }>("SELECT * FROM role_items WHERE roleId = ? ORDER BY createdAt DESC", id);

    const totalSpent = items.reduce((sum, item) => sum + item.amount, 0);

    return { ...role, items, totalSpent };
  }

  async deleteRole(id: number) {
    if (!this.db) throw new Error("Database not initialized");

    await this.db.runAsync("DELETE FROM role_items WHERE roleId = ?", id);
    await this.db.runAsync("DELETE FROM roles WHERE id = ?", id);
  }

  async addRoleItem(item: {
    roleId: number;
    description: string;
    amount: number;
  }) {
    if (!this.db) throw new Error("Database not initialized");

    const result = await this.db.runAsync(
      "INSERT INTO role_items (roleId, description, amount, createdAt) VALUES (?, ?, ?, ?)",
      item.roleId,
      item.description,
      item.amount,
      new Date().toISOString(),
    );
    return result.lastInsertRowId;
  }

  async deleteRoleItem(id: number) {
    if (!this.db) throw new Error("Database not initialized");

    await this.db.runAsync("DELETE FROM role_items WHERE id = ?", id);
  }

  async closeRole(id: number) {
    if (!this.db) throw new Error("Database not initialized");

    const role = await this.getRoleById(id);
    if (!role) throw new Error("Role not found");

    await this.db.withTransactionAsync(async () => {
      // Update role status
      await this.db?.runAsync(
        "UPDATE roles SET status = 'closed' WHERE id = ?",
        id,
      );

      // Add total as transaction
      if (role.totalSpent > 0) {
        await this.db?.runAsync(
          "INSERT INTO transactions (description, amount, type, date, category) VALUES (?, ?, ?, ?, ?)",
          role.name,
          role.totalSpent,
          "expense",
          new Date().toISOString(),
          role.category || null,
        );
      }
    });
  }
}

export const databaseService = new DatabaseService();
