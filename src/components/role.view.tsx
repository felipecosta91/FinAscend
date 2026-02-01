import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Role, RoleItem } from "../types/Role";
import { Category } from "../types/Category";

interface RoleViewProps {
  categories: Category[];
  roles: Role[];
  onAddRole: (role: {
    name: string;
    budget: number;
    category?: string;
  }) => void;
  onDeleteRole: (id: number) => void;
  onAddRoleItem: (item: {
    roleId: number;
    description: string;
    amount: number;
  }) => void;
  onDeleteRoleItem: (id: number) => void;
  onCloseRole: (id: number) => void;
  onRefresh: () => void;
}

export const RoleView: React.FC<RoleViewProps> = ({
  categories,
  roles,
  onAddRole,
  onDeleteRole,
  onAddRoleItem,
  onDeleteRoleItem,
  onCloseRole,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<"active" | "closed">("active");
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [expandedRoleId, setExpandedRoleId] = useState<number | null>(null);

  // Form states
  const [roleName, setRoleName] = useState("");
  const [roleBudget, setRoleBudget] = useState("");
  const [roleCategory, setRoleCategory] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [itemAmount, setItemAmount] = useState("");

  const filteredRoles = roles.filter((r) =>
    activeTab === "active" ? r.status === "active" : r.status === "closed",
  );

  const handleSaveRole = () => {
    if (!roleName.trim() || !roleBudget.trim()) {
      Alert.alert("Erro", "Preencha nome e orçamento");
      return;
    }

    onAddRole({
      name: roleName.trim(),
      budget: parseFloat(roleBudget.replace(",", ".")),
      category: roleCategory || undefined,
    });

    setRoleName("");
    setRoleBudget("");
    setRoleCategory("");
    setShowRoleModal(false);
  };

  const handleSaveItem = () => {
    if (!itemDescription.trim() || !itemAmount.trim() || !selectedRoleId) {
      Alert.alert("Erro", "Preencha descrição e valor");
      return;
    }

    const role = roles.find((r) => r.id === selectedRoleId);
    const amount = parseFloat(itemAmount.replace(",", "."));

    if (role) {
      const newTotal = (role.totalSpent || 0) + amount;
      const percentage = (newTotal / role.budget) * 100;

      if (newTotal > role.budget) {
        Alert.alert(
          "Limite Excedido! 🚨",
          `Este gasto ultrapassa o orçamento de R$ ${role.budget.toFixed(2)}.\nTotal ficará: R$ ${newTotal.toFixed(2)}\nDeseja continuar?`,
          [
            { text: "Cancelar", style: "cancel" },
            {
              text: "Adicionar mesmo assim",
              style: "destructive",
              onPress: () => addItemAndClose(amount),
            },
          ],
        );
        return;
      }

      if (percentage >= 80) {
        Alert.alert(
          "Atenção! ⚠️",
          `Você está usando ${percentage.toFixed(0)}% do orçamento.\nRestante: R$ ${(role.budget - newTotal).toFixed(2)}`,
          [{ text: "OK", onPress: () => addItemAndClose(amount) }],
        );
        return;
      }
    }

    addItemAndClose(amount);
  };

  const addItemAndClose = (amount: number) => {
    onAddRoleItem({
      roleId: selectedRoleId!,
      description: itemDescription.trim(),
      amount,
    });

    setItemDescription("");
    setItemAmount("");
    setShowItemModal(false);
  };

  const handleCloseRole = (roleId: number) => {
    const role = roles.find((r) => r.id === roleId);
    if (!role) return;

    Alert.alert(
      "Finalizar Rolê",
      `Deseja finalizar "${role.name}"?\n\nTotal gasto: R$ ${(role.totalSpent || 0).toFixed(2)}\n\nEste valor será adicionado aos seus gastos.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Finalizar",
          onPress: () => onCloseRole(roleId),
        },
      ],
    );
  };

  const getProgressColor = (spent: number, budget: number) => {
    const percentage = (spent / budget) * 100;
    if (percentage >= 100) return "#E74C3C";
    if (percentage >= 80) return "#F39C12";
    return "#4C9A66";
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Rolês</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowRoleModal(true)}
        >
          <MaterialIcons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "active" && styles.tabActive]}
          onPress={() => setActiveTab("active")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "active" && styles.tabTextActive,
            ]}
          >
            Ativos ({roles.filter((r) => r.status === "active").length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "closed" && styles.tabActive]}
          onPress={() => setActiveTab("closed")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "closed" && styles.tabTextActive,
            ]}
          >
            Finalizados ({roles.filter((r) => r.status === "closed").length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {filteredRoles.length === 0 && (
          <Text style={styles.emptyText}>
            {activeTab === "active"
              ? "Nenhum rolê ativo"
              : "Nenhum rolê finalizado"}
          </Text>
        )}

        {filteredRoles.map((role) => {
          const percentage = ((role.totalSpent || 0) / role.budget) * 100;
          const isExpanded = expandedRoleId === role.id;

          return (
            <View key={role.id} style={styles.card}>
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => setExpandedRoleId(isExpanded ? null : role.id!)}
              >
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{role.name}</Text>
                  {role.category && (
                    <Text style={styles.cardCategory}>{role.category}</Text>
                  )}
                </View>
                <View style={styles.cardAmounts}>
                  <Text style={styles.cardSpent}>
                    R$ {(role.totalSpent || 0).toFixed(2)}
                  </Text>
                  <Text style={styles.cardBudget}>
                    / R$ {role.budget.toFixed(2)}
                  </Text>
                </View>
                <MaterialIcons
                  name={isExpanded ? "expand-less" : "expand-more"}
                  size={24}
                  color="#666"
                />
              </TouchableOpacity>

              <View style={styles.progressContainer}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: `${Math.min(percentage, 100)}%`,
                      backgroundColor: getProgressColor(
                        role.totalSpent || 0,
                        role.budget,
                      ),
                    },
                  ]}
                />
              </View>

              {percentage >= 80 && role.status === "active" && (
                <View style={styles.alertBanner}>
                  <MaterialIcons name="warning" size={16} color="#F39C12" />
                  <Text style={styles.alertText}>
                    {percentage >= 100
                      ? "Limite excedido!"
                      : `${percentage.toFixed(0)}% do orçamento usado`}
                  </Text>
                </View>
              )}

              {isExpanded && (
                <View style={styles.expandedContent}>
                  <View style={styles.itemsHeader}>
                    <Text style={styles.itemsTitle}>Itens</Text>
                    {role.status === "active" && (
                      <TouchableOpacity
                        style={styles.addItemButton}
                        onPress={() => {
                          setSelectedRoleId(role.id!);
                          setShowItemModal(true);
                        }}
                      >
                        <MaterialIcons name="add" size={18} color="#4C9A66" />
                        <Text style={styles.addItemText}>Adicionar</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {(!role.items || role.items.length === 0) && (
                    <Text style={styles.noItemsText}>
                      Nenhum item adicionado
                    </Text>
                  )}

                  {role.items?.map((item) => (
                    <View key={item.id} style={styles.itemRow}>
                      <Text style={styles.itemDescription}>
                        {item.description}
                      </Text>
                      <View style={styles.itemActions}>
                        <Text style={styles.itemAmount}>
                          R$ {item.amount.toFixed(2)}
                        </Text>
                        {role.status === "active" && (
                          <TouchableOpacity
                            onPress={() => item.id && onDeleteRoleItem(item.id)}
                          >
                            <MaterialIcons
                              name="delete"
                              size={18}
                              color="#E74C3C"
                            />
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  ))}

                  {role.status === "active" && (
                    <View style={styles.cardActions}>
                      <TouchableOpacity
                        style={styles.closeRoleButton}
                        onPress={() => handleCloseRole(role.id!)}
                      >
                        <MaterialIcons
                          name="check-circle"
                          size={18}
                          color="#FFF"
                        />
                        <Text style={styles.closeRoleText}>Finalizar Rolê</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.deleteRoleButton}
                        onPress={() => {
                          Alert.alert(
                            "Excluir Rolê",
                            "Tem certeza? Os itens não serão adicionados aos gastos.",
                            [
                              { text: "Cancelar", style: "cancel" },
                              {
                                text: "Excluir",
                                style: "destructive",
                                onPress: () => onDeleteRole(role.id!),
                              },
                            ],
                          );
                        }}
                      >
                        <MaterialIcons
                          name="delete"
                          size={18}
                          color="#E74C3C"
                        />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Modal Novo Rolê */}
      <Modal visible={showRoleModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Novo Rolê</Text>
              <TouchableOpacity onPress={() => setShowRoleModal(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Nome (ex: Cinema)"
              value={roleName}
              onChangeText={setRoleName}
            />

            <TextInput
              style={styles.input}
              placeholder="Orçamento máximo"
              value={roleBudget}
              onChangeText={setRoleBudget}
              keyboardType="decimal-pad"
            />

            <Text style={styles.label}>Categoria (opcional)</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoriesScroll}
            >
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryChip,
                    roleCategory === cat.name && styles.categoryChipSelected,
                  ]}
                  onPress={() =>
                    setRoleCategory(roleCategory === cat.name ? "" : cat.name)
                  }
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      roleCategory === cat.name &&
                        styles.categoryChipTextSelected,
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSaveRole}
            >
              <Text style={styles.saveButtonText}>Criar Rolê</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal Novo Item */}
      <Modal visible={showItemModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Adicionar Gasto</Text>
              <TouchableOpacity onPress={() => setShowItemModal(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Descrição (ex: Pipoca)"
              value={itemDescription}
              onChangeText={setItemDescription}
            />

            <TextInput
              style={styles.input}
              placeholder="Valor"
              value={itemAmount}
              onChangeText={setItemAmount}
              keyboardType="decimal-pad"
            />

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSaveItem}
            >
              <Text style={styles.saveButtonText}>Adicionar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#FFF",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0D1B12",
  },
  addButton: {
    backgroundColor: "#4C9A66",
    padding: 8,
    borderRadius: 8,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabActive: {
    borderBottomColor: "#4C9A66",
  },
  tabText: {
    color: "#666",
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#4C9A66",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  emptyText: {
    textAlign: "center",
    color: "#666",
    marginTop: 40,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    marginBottom: 12,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0D1B12",
  },
  cardCategory: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  cardAmounts: {
    flexDirection: "row",
    alignItems: "baseline",
    marginRight: 8,
  },
  cardSpent: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0D1B12",
  },
  cardBudget: {
    fontSize: 12,
    color: "#666",
  },
  progressContainer: {
    height: 4,
    backgroundColor: "#E5E7EB",
  },
  progressBar: {
    height: "100%",
  },
  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3CD",
    padding: 8,
    gap: 6,
  },
  alertText: {
    color: "#856404",
    fontSize: 12,
  },
  expandedContent: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  itemsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  itemsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0D1B12",
  },
  addItemButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  addItemText: {
    color: "#4C9A66",
    fontSize: 14,
  },
  noItemsText: {
    color: "#666",
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 12,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  itemDescription: {
    color: "#0D1B12",
    fontSize: 14,
  },
  itemActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  itemAmount: {
    color: "#666",
    fontSize: 14,
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    gap: 12,
  },
  closeRoleButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4C9A66",
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  closeRoleText: {
    color: "#FFF",
    fontWeight: "600",
  },
  deleteRoleButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E74C3C",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0D1B12",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  label: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  categoriesScroll: {
    marginBottom: 16,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    marginRight: 8,
  },
  categoryChipSelected: {
    backgroundColor: "#4C9A66",
  },
  categoryChipText: {
    color: "#666",
  },
  categoryChipTextSelected: {
    color: "#FFF",
  },
  saveButton: {
    backgroundColor: "#4C9A66",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 16,
  },
});
