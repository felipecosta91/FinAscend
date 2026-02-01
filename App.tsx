import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  DeviceEventEmitter,
} from "react-native";
import * as QuickActions from "expo-quick-actions";
import * as Notifications from "expo-notifications";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { databaseService } from "./src/services/DatabaseService";
import { Transaction } from "./src/types/Transaction";
import { Category } from "./src/types/Category";
import { BottomMenu } from "./src/components/bottom-menu";
import { StatusBar } from "./src/components/statusbar";
import { HomeView, CategoriesView } from "./src/components";

import { AccountsPayableView } from "./src/components/accounts-payable.view";
import { AccountPayable } from "./src/types/AccountPayable";
import { notificationService } from "./src/services/NotificationService";
import { RoleView } from "./src/components/role.view";
import { Role } from "./src/types/Role";
import { OnboardingView } from "./src/components/onboarding.view";

const ONBOARDING_KEY = "@contas:onboarding_complete";

function AppContent() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState({ income: 0, expense: 0, balance: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [selectedTab, setSelectedTab] = useState<
    "home" | "categories" | "accounts" | "roles"
  >("home");
  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<AccountPayable[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [previousExpense, setPreviousExpense] = useState(0);

  useEffect(() => {
    checkOnboarding();
    setupQuickActions();
    setupNotificationHandling();
  }, []);

  const setupQuickActions = () => {
    QuickActions.setItems([
      {
        title: "Nova Despesa",
        subtitle: "Adicionar pagamento",
        icon: "compose",
        id: "new_expense",
        params: { href: "/new-expense" },
      },
    ]);

    const subscription = QuickActions.addListener((action: any) => {
      if (action.id === "new_expense") {
        handleQuickAction();
      }
    });
    return () => subscription.remove();
  };

  const setupNotificationHandling = () => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response: any) => {
        const data = response.notification.request.content.data;
        if (data?.action === "new_expense") {
          handleQuickAction();
          notificationService.showPersistentNotification();
        }
      },
    );
    return () => subscription.remove();
  };

  const handleQuickAction = () => {
    setSelectedTab("home");
    setTimeout(() => {
      DeviceEventEmitter.emit("openNewTransactionModal");
    }, 500);
  };

  const checkOnboarding = async () => {
    try {
      const onboardingComplete = await AsyncStorage.getItem(ONBOARDING_KEY);
      if (onboardingComplete !== "true") {
        setShowOnboarding(true);
        setIsLoading(false);
      } else {
        await initDatabase();
      }
    } catch (error) {
      console.error("Error checking onboarding:", error);
      await initDatabase();
    }
  };

  const handleOnboardingComplete = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, "true");
      setShowOnboarding(false);
      setIsLoading(true);
      await initDatabase();
    } catch (error) {
      console.error("Error saving onboarding state:", error);
    }
  };

  const initDatabase = async () => {
    try {
      await databaseService.init();

      try {
        await notificationService.init();
        await notificationService.showPersistentNotification();
      } catch (error) {
        console.warn("Failed to initialize notifications:", error);
      }

      await loadMonthData(new Date());
      await loadCategories();
      await loadAccounts();
      await loadRoles();
      setIsLoading(false);
    } catch (error) {
      console.error("Error initializing database:", error);
      Alert.alert("Erro", "Falha ao inicializar o banco de dados");
      setIsLoading(false);
    }
  };

  const getMonthRange = (date: Date) => {
    const start = new Date(date.getFullYear(), date.getMonth(), 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    const prevStart = new Date(date.getFullYear(), date.getMonth() - 1, 1);

    return {
      startIso: start.toISOString(),
      endIso: end.toISOString(),
      prevStartIso: prevStart.toISOString(),
      prevEndIso: start.toISOString(),
    };
  };

  const loadMonthData = async (targetDate: Date = currentMonth) => {
    try {
      const { startIso, endIso, prevStartIso, prevEndIso } =
        getMonthRange(targetDate);

      const data = await databaseService.getTransactionsByRange(
        startIso,
        endIso,
      );
      setTransactions(data as Transaction[]);

      const monthBalance = await databaseService.getBalanceByRange(
        startIso,
        endIso,
      );
      setBalance(monthBalance);

      const prevBalance = await databaseService.getBalanceByRange(
        prevStartIso,
        prevEndIso,
      );
      setPreviousExpense(prevBalance.expense);
    } catch (error) {
      console.error("Error loading month data:", error);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await databaseService.getAllCategories();
      setCategories(data as Category[]);
    } catch (error) {
      console.error("Error loading categories:", error);
    }
  };

  const loadAccounts = async () => {
    try {
      const data = await databaseService.getAllAccountsPayable();
      setAccounts(data as AccountPayable[]);
    } catch (error) {
      console.error("Error loading accounts:", error);
    }
  };

  const addCategory = async (name: string, color?: string) => {
    try {
      await databaseService.addCategory({ name, color });
      await loadCategories();
      Alert.alert("Sucesso", "Categoria adicionada com sucesso");
    } catch (error) {
      console.error("Error adding category:", error);
      Alert.alert("Erro", "Falha ao adicionar categoria. Ela pode já existir.");
    }
  };

  const deleteCategory = async (id: number) => {
    try {
      await databaseService.deleteCategory(id);
      await loadCategories();
    } catch (error) {
      console.error("Error deleting category:", error);
      Alert.alert("Erro", "Falha ao excluir categoria");
    }
  };

  const editCategory = async (id: number, name: string, color?: string) => {
    try {
      await databaseService.updateCategory(id, { name, color });
      await loadCategories();
      Alert.alert("Sucesso", "Categoria atualizada com sucesso");
    } catch (error) {
      console.error("Error updating category:", error);
      Alert.alert(
        "Erro",
        "Falha ao atualizar categoria. Ela pode já existir com outro nome.",
      );
    }
  };

  const addTransaction = async (transaction: {
    description: string;
    amount: number;
    category: string;
  }) => {
    try {
      await databaseService.addTransaction({
        description: transaction.description,
        amount: transaction.amount,
        type: "expense",
        date: new Date().toISOString(),
        category: transaction.category,
      });

      await loadMonthData(currentMonth);
      Alert.alert("Sucesso", "Despesa adicionada com sucesso!");
    } catch (error) {
      console.error("Error adding transaction:", error);
      Alert.alert("Erro", "Falha ao adicionar transação");
    }
  };

  const editTransaction = async (
    id: number,
    transaction: { description: string; amount: number; category: string },
  ) => {
    try {
      await databaseService.updateTransaction(id, {
        description: transaction.description,
        amount: transaction.amount,
        type: "expense",
        date: new Date().toISOString(),
        category: transaction.category,
      });

      await loadMonthData(currentMonth);
      Alert.alert("Sucesso", "Despesa atualizada com sucesso!");
    } catch (error) {
      console.error("Error updating transaction:", error);
      Alert.alert("Erro", "Falha ao atualizar transação");
    }
  };

  const deleteTransaction = async (id: number) => {
    Alert.alert("Confirmar", "Deseja realmente excluir esta transação?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await databaseService.deleteTransaction(id);
            await loadMonthData(currentMonth);
          } catch (error) {
            console.error("Error deleting transaction:", error);
            Alert.alert("Erro", "Falha ao excluir transação");
          }
        },
      },
    ]);
  };

  const addAccount = async (account: any) => {
    try {
      const id = await databaseService.addAccountPayable(account);
      await loadAccounts();

      if (account.status === "unpaid") {
        await notificationService.scheduleNotification({ ...account, id });
      }

      Alert.alert("Sucesso", "Conta adicionada!");
    } catch (error) {
      console.error("Error adding account:", error);
      Alert.alert("Erro", "Falha ao adicionar conta");
    }
  };

  const updateAccount = async (id: number, account: any) => {
    try {
      await databaseService.updateAccountPayable(id, account);
      await loadAccounts();

      if (account.status === "unpaid") {
        await notificationService.scheduleNotification({ ...account, id });
      } else {
        await notificationService.cancelNotification(id.toString());
      }

      Alert.alert("Sucesso", "Conta atualizada!");
    } catch (error) {
      console.error("Error updating account:", error);
      Alert.alert("Erro", "Falha ao atualizar conta");
    }
  };

  const deleteAccount = async (id: number) => {
    Alert.alert(
      "Confirmar",
      "Deseja realmente excluir esta conta e seu checklist?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",

          onPress: async () => {
            try {
              await databaseService.deleteAccountPayable(id);
              await notificationService.cancelNotification(id.toString());
              await loadAccounts();
            } catch (error) {
              console.error("Error deleting account:", error);
              Alert.alert("Erro", "Falha ao excluir conta");
            }
          },
        },
      ],
    );
  };

  const payAccount = async (id: number) => {
    Alert.alert(
      "Confirmar Pagamento",
      "Deseja marcar como pago e adicionar ao orçamento?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {
            try {
              await databaseService.payAccount(id);
              await notificationService.cancelNotification(id.toString());
              await loadAccounts();
              await loadMonthData(currentMonth);
              Alert.alert("Sucesso", "Conta paga e adicionada ao orçamento!");
            } catch (error) {
              console.error("Error paying account:", error);
              Alert.alert("Erro", "Falha ao pagar conta");
            }
          },
        },
      ],
    );
  };

  const loadRoles = async () => {
    try {
      const rolesData = await databaseService.getAllRoles();
      setRoles(rolesData as Role[]);
    } catch (error) {
      console.error("Error loading roles:", error);
    }
  };

  const addRole = async (role: {
    name: string;
    budget: number;
    category?: string;
  }) => {
    try {
      await databaseService.addRole(role);
      await loadRoles();
      Alert.alert("Sucesso", "Rolê criado!");
    } catch (error) {
      console.error("Error adding role:", error);
      Alert.alert("Erro", "Falha ao criar rolê");
    }
  };

  const deleteRole = async (id: number) => {
    try {
      await databaseService.deleteRole(id);
      await loadRoles();
    } catch (error) {
      console.error("Error deleting role:", error);
      Alert.alert("Erro", "Falha ao excluir rolê");
    }
  };

  const addRoleItem = async (item: {
    roleId: number;
    description: string;
    amount: number;
  }) => {
    try {
      await databaseService.addRoleItem(item);
      await loadRoles();
    } catch (error) {
      console.error("Error adding role item:", error);
      Alert.alert("Erro", "Falha ao adicionar item");
    }
  };

  const deleteRoleItem = async (id: number) => {
    try {
      await databaseService.deleteRoleItem(id);
      await loadRoles();
    } catch (error) {
      console.error("Error deleting role item:", error);
      Alert.alert("Erro", "Falha ao excluir item");
    }
  };

  const closeRole = async (id: number) => {
    try {
      await databaseService.closeRole(id);
      await loadRoles();
      await loadMonthData(currentMonth);
      Alert.alert("Sucesso", "Rolê finalizado e adicionado aos gastos!");
    } catch (error) {
      console.error("Error closing role:", error);
      Alert.alert("Erro", "Falha ao finalizar rolê");
    }
  };

  if (showOnboarding) {
    return <OnboardingView onComplete={handleOnboardingComplete} />;
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loadingText}>Carregando...</Text>
      </SafeAreaView>
    );
  }

  const handlePreviousMonth = async () => {
    const nextDate = new Date(currentMonth);
    nextDate.setMonth(currentMonth.getMonth() - 1);
    setCurrentMonth(nextDate);
    await loadMonthData(nextDate);
  };

  const handleNextMonth = async () => {
    const nextDate = new Date(currentMonth);
    nextDate.setMonth(currentMonth.getMonth() + 1);
    setCurrentMonth(nextDate);
    await loadMonthData(nextDate);
  };

  const monthLabelRaw = currentMonth.toLocaleString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  const monthLabel =
    monthLabelRaw.charAt(0).toUpperCase() + monthLabelRaw.slice(1);

  const isPastMonth = () => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthNum = now.getMonth();
    const selectedYear = currentMonth.getFullYear();
    const selectedMonthNum = currentMonth.getMonth();

    return (
      selectedYear < currentYear ||
      (selectedYear === currentYear && selectedMonthNum < currentMonthNum)
    );
  };

  const renderContent = () => {
    if (selectedTab === "home") {
      return (
        <View style={{ flex: 1 }}>
          <StatusBar
            month={monthLabel}
            onPrevious={handlePreviousMonth}
            onNext={handleNextMonth}
          />
          <HomeView
            month={monthLabel}
            value={balance.expense}
            beforeValue={previousExpense}
            categories={categories}
            transactions={transactions}
            isPastMonth={isPastMonth()}
            onPrevious={handlePreviousMonth}
            onNext={handleNextMonth}
            onAddTransaction={addTransaction}
            onEditTransaction={editTransaction}
            onDeleteTransaction={deleteTransaction}
          />
        </View>
      );
    }

    if (selectedTab === "accounts") {
      return (
        <AccountsPayableView
          categories={categories}
          accounts={accounts}
          onAddAccount={addAccount}
          onUpdateAccount={updateAccount}
          onDeleteAccount={deleteAccount}
          onPayAccount={payAccount}
        />
      );
    }

    if (selectedTab === "roles") {
      return (
        <RoleView
          categories={categories}
          roles={roles}
          onAddRole={addRole}
          onDeleteRole={deleteRole}
          onAddRoleItem={addRoleItem}
          onDeleteRoleItem={deleteRoleItem}
          onCloseRole={closeRole}
          onRefresh={loadRoles}
        />
      );
    }

    return (
      <CategoriesView
        categories={categories}
        onAddCategory={addCategory}
        onEditCategory={editCategory}
        onDeleteCategory={deleteCategory}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {renderContent()}
      <BottomMenu
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
        }}
        selected={selectedTab}
        onSelect={setSelectedTab}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8F6CC",
  },
  loadingText: {
    flex: 1,
    textAlign: "center",
    marginTop: 50,
    fontSize: 18,
    color: "#666",
  },
});

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}
