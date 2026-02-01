import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Switch,
  Alert,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Category } from "../types/Category";
import { AccountPayable, ChecklistItem } from "../types/AccountPayable";

interface AccountsPayableViewProps {
  categories: Category[];
  accounts: AccountPayable[];
  onAddAccount: (account: any) => void;
  onUpdateAccount: (id: number, account: any) => void;
  onDeleteAccount: (id: number) => void;
  onPayAccount: (id: number) => void;
}

export const AccountsPayableView: React.FC<AccountsPayableViewProps> = ({
  categories,
  accounts,
  onAddAccount,
  onUpdateAccount,
  onDeleteAccount,
  onPayAccount,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAccount, setEditingAccount] = useState<AccountPayable | null>(
    null,
  );

  // Form State
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [newChecklistItemText, setNewChecklistItemText] = useState("");

  const [activeTab, setActiveTab] = useState<"unpaid" | "paid">("unpaid");

  const filteredAccounts = accounts.filter((acc) => acc.status === activeTab);

  const resetForm = () => {
    setDescription("");
    setAmount("");
    setDueDate(new Date().toISOString().split("T")[0]);
    setSelectedCategory("");
    setChecklistItems([]);
    setEditingAccount(null);
  };

  const openModal = (account?: AccountPayable) => {
    if (account) {
      setEditingAccount(account);
      setDescription(account.description);
      setAmount(account.amount.toString());
      setDueDate(account.dueDate);
      setSelectedCategory(account.category || "");
      setChecklistItems(JSON.parse(account.checklist || "[]"));
    } else {
      resetForm();
    }
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!description || !amount) {
      Alert.alert("Erro", "Preencha descrição e valor");
      return;
    }

    const payload = {
      description,
      amount: parseFloat(amount.replace(",", ".")),
      dueDate,
      category: selectedCategory,
      status: editingAccount ? editingAccount.status : "unpaid",
      checklist: JSON.stringify(checklistItems),
    };

    if (editingAccount && editingAccount.id) {
      onUpdateAccount(editingAccount.id, payload);
    } else {
      onAddAccount(payload);
    }
    setModalVisible(false);
    resetForm();
  };

  const addChecklistItem = () => {
    if (!newChecklistItemText.trim()) return;
    setChecklistItems([
      ...checklistItems,
      {
        id: Date.now().toString(),
        text: newChecklistItemText,
        completed: false,
      },
    ]);
    setNewChecklistItemText("");
  };

  const toggleChecklistItem = (id: string) => {
    setChecklistItems(
      checklistItems.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  };

  const removeChecklistItem = (id: string) => {
    setChecklistItems(checklistItems.filter((item) => item.id !== id));
  };

  const calculateTotal = () => {
    return filteredAccounts.reduce((sum, acc) => sum + acc.amount, 0);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Contas a Pagar</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => openModal()}>
          <MaterialIcons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "unpaid" && styles.activeTab]}
          onPress={() => setActiveTab("unpaid")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "unpaid" && styles.activeTabText,
            ]}
          >
            A Pagar
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "paid" && styles.activeTab]}
          onPress={() => setActiveTab("paid")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "paid" && styles.activeTabText,
            ]}
          >
            Pagas
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>
          Total {activeTab === "unpaid" ? "a pagar" : "pago"}
        </Text>
        <Text style={styles.summaryValue}>
          R${" "}
          {calculateTotal().toLocaleString("pt-BR", {
            minimumFractionDigits: 2,
          })}
        </Text>
      </View>

      <ScrollView style={styles.content}>
        {filteredAccounts.map((account) => (
          <TouchableOpacity
            key={account.id}
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => openModal(account)}
          >
            <View style={styles.cardHeader}>
              <View style={styles.cardIcon}>
                <MaterialIcons name="receipt" size={24} color="#4C9A66" />
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>{account.description}</Text>
                <Text style={styles.cardSubtitle}>
                  {new Date(account.dueDate).toLocaleDateString("pt-BR")} •{" "}
                  {account.category || "Sem categoria"}
                </Text>
              </View>
              <Text style={styles.cardAmount}>
                R${" "}
                {account.amount.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </Text>
            </View>

            {account.checklist && JSON.parse(account.checklist).length > 0 && (
              <View style={styles.cardChecklistPreview}>
                <Text style={styles.checklistPreviewText}>
                  {
                    JSON.parse(account.checklist).filter(
                      (i: any) => i.completed,
                    ).length
                  }
                  /{JSON.parse(account.checklist).length} check
                </Text>
              </View>
            )}

            <View style={styles.cardActions}>
              {account.status === "unpaid" && (
                <TouchableOpacity
                  style={styles.payButton}
                  onPress={() => account.id && onPayAccount(account.id)}
                >
                  <MaterialIcons name="check-circle" size={18} color="#FFF" />
                  <Text style={styles.payButtonText}>Pagar</Text>
                </TouchableOpacity>
              )}
              {account.status === "unpaid" && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => account.id && onDeleteAccount(account.id)}
                >
                  <MaterialIcons name="delete" size={18} color="#FF6B6B" />
                </TouchableOpacity>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingAccount ? "Editar Conta" : "Nova Conta"}
            </Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.closeButton}>Fechar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.label}>Descrição</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Aluguel"
              value={description}
              onChangeText={setDescription}
            />

            <Text style={styles.label}>Valor (R$)</Text>
            <TextInput
              style={styles.input}
              placeholder="0,00"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />

            <Text style={styles.label}>Data de Vencimento (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={dueDate}
              onChangeText={setDueDate}
            />

            <Text style={styles.label}>Categoria</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categories}
            >
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryChip,
                    selectedCategory === cat.name &&
                      styles.selectedCategoryChip,
                  ]}
                  onPress={() => setSelectedCategory(cat.name)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      selectedCategory === cat.name &&
                        styles.selectedCategoryChipText,
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.label, { marginTop: 24 }]}>Checklist</Text>
            <View style={styles.addChecklistRow}>
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                placeholder="Novo item..."
                value={newChecklistItemText}
                onChangeText={setNewChecklistItemText}
              />
              <TouchableOpacity
                style={styles.addChecklistButton}
                onPress={addChecklistItem}
              >
                <MaterialIcons name="add" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            {checklistItems.map((item) => (
              <View key={item.id} style={styles.checklistItem}>
                <TouchableOpacity onPress={() => toggleChecklistItem(item.id)}>
                  <MaterialIcons
                    name={
                      item.completed ? "check-box" : "check-box-outline-blank"
                    }
                    size={24}
                    color="#4C9A66"
                  />
                </TouchableOpacity>
                <Text
                  style={[
                    styles.checklistItemText,
                    item.completed && styles.checklistItemTextDone,
                  ]}
                >
                  {item.text}
                </Text>
                <TouchableOpacity onPress={() => removeChecklistItem(item.id)}>
                  <MaterialIcons name="close" size={20} color="#999" />
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Salvar</Text>
            </TouchableOpacity>
            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8F6CC",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0D1B12",
  },
  addButton: {
    backgroundColor: "#4C9A66",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "#E5E7EB",
  },
  activeTab: {
    backgroundColor: "#0D1B12",
  },
  tabText: {
    color: "#666",
    fontWeight: "600",
  },
  activeTabText: {
    color: "#FFF",
  },
  summary: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#666",
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0D1B12",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E8F5E9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0D1B12",
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: "#666",
  },
  cardAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0D1B12",
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
    gap: 8,
    alignItems: "center",
  },
  payButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4C9A66",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  payButtonText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteButton: {
    padding: 6,
  },
  cardChecklistPreview: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  checklistPreviewText: {
    fontSize: 12,
    color: "#666",
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: "#F6F8F6CC",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    backgroundColor: "#FFF",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  closeButton: {
    color: "#4C9A66",
    fontSize: 16,
    fontWeight: "600",
  },
  modalContent: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
    fontWeight: "500",
  },
  input: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    color: "#0D1B12",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  categories: {
    flexDirection: "row",
    marginBottom: 16,
  },
  categoryChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "#E5E7EB",
    marginRight: 8,
  },
  selectedCategoryChip: {
    backgroundColor: "#4C9A66",
  },
  categoryChipText: {
    color: "#666",
    fontWeight: "500",
  },
  selectedCategoryChipText: {
    color: "#FFF",
  },
  addChecklistRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  addChecklistButton: {
    backgroundColor: "#0D1B12",
    borderRadius: 12,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
  },
  checklistItemText: {
    flex: 1,
    fontSize: 16,
  },
  checklistItemTextDone: {
    textDecorationLine: "line-through",
    color: "#999",
  },
  saveButton: {
    backgroundColor: "#4C9A66",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 24,
  },
  saveButtonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
});
