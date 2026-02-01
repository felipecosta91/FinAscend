import React, { useMemo, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  DeviceEventEmitter,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { PieChart } from "react-native-chart-kit";
import { Transaction } from "../types/Transaction";
import { Category } from "../types/Category";

interface HomeViewProps {
  month: string;
  value: number;
  beforeValue: number;
  categories: Category[];
  transactions: Transaction[];
  isPastMonth: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onAddTransaction: (transaction: {
    description: string;
    amount: number;
    category: string;
  }) => Promise<void>;
  onEditTransaction: (
    id: number,
    transaction: { description: string; amount: number; category: string },
  ) => Promise<void>;
  onDeleteTransaction: (id: number) => Promise<void>;
}

export const HomeView: React.FC<HomeViewProps> = ({
  month,
  value,
  beforeValue,
  categories,
  transactions,
  isPastMonth,
  onPrevious,
  onNext,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) => {
  const [showAll, setShowAll] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDescription, setNewDescription] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showActionsModal, setShowActionsModal] = useState(false);
  const [actionTx, setActionTx] = useState<Transaction | null>(null);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      "openNewTransactionModal",
      () => {
        setTimeout(() => setShowAddModal(true), 100);
      },
    );
    return () => subscription.remove();
  }, []);

  const truncateLabel = (label: string, max = 12) =>
    label.length > max ? `${label.slice(0, max)}…` : label;

  const categoryTotals = useMemo(() => {
    const totals = new Map<string, number>();

    transactions.forEach((tx) => {
      if (tx.type === "expense" && tx.category) {
        const current = totals.get(tx.category) || 0;
        totals.set(tx.category, current + tx.amount);
      }
    });

    return Array.from(totals.entries()).map(([name, value]) => ({
      name,
      value,
    }));
  }, [transactions]);

  const chartData = useMemo(() => {
    if (categoryTotals.length === 0) {
      return [
        {
          name: "Sem dados",
          population: 1,
          color: "#E5E7EB",
          legendFontColor: "#102216",
          legendFontSize: 11,
        },
      ];
    }

    return categoryTotals.map((catTotal) => {
      const registeredCat = categories.find((c) => c.name === catTotal.name);
      return {
        name: truncateLabel(catTotal.name),
        population: catTotal.value,
        color: registeredCat?.color || "#607D8B",
        legendFontColor: "#102216",
        legendFontSize: 11,
      };
    });
  }, [categoryTotals, categories]);

  const chartWidth = Dimensions.get("window").width - 40;

  const allTransactions = transactions;

  const recentTransactions = useMemo(
    () => transactions.slice(0, 5),
    [transactions],
  );

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(amount);

  const processValueBeforeShow = (
    currentValue: number,
    previousValue: number,
  ) => {
    if (!Number.isFinite(previousValue) || previousValue === 0) {
      return "Sem histórico do mês anterior";
    }

    const difference = currentValue - previousValue;
    const percentageChange = (difference / previousValue) * 100;

    if (percentageChange > 0) {
      return `↑ ${percentageChange.toFixed(2)}% a mais que o mês anterior`;
    }

    if (percentageChange < 0) {
      return `↓ ${Math.abs(percentageChange).toFixed(2)}% a menos que o mês anterior`;
    }

    return "Sem alteração em relação ao mês anterior";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR");
  };

  const handleAddTransaction = async () => {
    if (!newDescription.trim() || !newAmount.trim() || !selectedCategory) {
      alert("Preencha todos os campos");
      return;
    }

    const numericAmount = Number.parseFloat(newAmount.replace(",", "."));
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      alert("Digite um valor válido");
      return;
    }

    try {
      if (editingId !== null) {
        await onEditTransaction(editingId, {
          description: newDescription.trim(),
          amount: numericAmount,
          category: selectedCategory,
        });
      } else {
        await onAddTransaction({
          description: newDescription.trim(),
          amount: numericAmount,
          category: selectedCategory,
        });
      }

      setNewDescription("");
      setNewAmount("");
      setSelectedCategory("");
      setEditingId(null);
      setShowAddModal(false);
    } catch (error) {
      console.error("Error adding/updating transaction:", error);
      alert("Erro ao salvar transação");
    }
  };

  const handleLongPressTx = (tx: Transaction) => {
    setActionTx(tx);
    setShowActionsModal(true);
  };

  const handleEditSelected = () => {
    if (!actionTx) return;
    setEditingId(actionTx.id ?? null);
    setNewDescription(actionTx.description);
    setNewAmount(String(actionTx.amount));
    setSelectedCategory(actionTx.category || "");
    setShowActionsModal(false);
    setShowAddModal(true);
  };

  const handleDeleteSelected = async () => {
    if (!actionTx?.id) {
      setShowActionsModal(false);
      return;
    }
    try {
      await onDeleteTransaction(actionTx.id);
    } catch (error) {
      alert("Erro ao excluir transação");
    }
    setShowActionsModal(false);
  };

  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.container}>
          <View style={styles.containerHeader}>
            <Text style={styles.text}>Gastos até o momento</Text>
            {!isPastMonth && (
              <TouchableOpacity
                onPress={() => {
                  setShowAddModal(true);
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="add-circle-outline" size={28} color="#102216" />
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.textValue}>{formatCurrency(value)}</Text>
          <Text style={styles.textStatistica}>
            {processValueBeforeShow(value, beforeValue)}
          </Text>
        </View>
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Distribuição por categoria</Text>
          <PieChart
            data={chartData}
            width={chartWidth}
            height={160}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="0"
            hasLegend
            chartConfig={{
              backgroundGradientFrom: "#F6F8F6",
              backgroundGradientTo: "#F6F8F6",
              color: () => "#102216",
              labelColor: () => "#102216",
            }}
          />
        </View>
        <View style={styles.listCard}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Transações recentes</Text>
            <TouchableOpacity
              onPress={() => setShowAll(true)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.link}>Ver todas</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={recentTransactions}
            keyExtractor={(item) =>
              String(item.id ?? `${item.description}-${item.date}`)
            }
            scrollEnabled={true}
            ItemSeparatorComponent={() => <View style={styles.divider} />}
            renderItem={({ item }) => (
              <TouchableOpacity
                onLongPress={() => handleLongPressTx(item)}
                activeOpacity={0.8}
              >
                <View style={styles.txRow}>
                  <View style={styles.txInfo}>
                    <Text
                      style={styles.txDescription}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {item.description}
                    </Text>
                    <Text style={styles.txDate}>{formatDate(item.date)}</Text>
                  </View>
                  <Text
                    style={[
                      styles.txAmount,
                      item.type === "income" ? styles.income : styles.expense,
                    ]}
                    numberOfLines={1}
                  >
                    {formatCurrency(item.amount)}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      </View>

      <Modal
        visible={showAll}
        transparent
        animationType="slide"
        presentationStyle="pageSheet"
        statusBarTranslucent
        onRequestClose={() => setShowAll(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Todas as transações</Text>
              <Pressable
                onPress={() => setShowAll(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.link}>Fechar</Text>
              </Pressable>
            </View>
            <FlatList
              data={allTransactions}
              keyExtractor={(item) =>
                String(item.id ?? `${item.description}-${item.date}`)
              }
              ItemSeparatorComponent={() => <View style={styles.divider} />}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onLongPress={() => handleLongPressTx(item)}
                  activeOpacity={0.8}
                >
                  <View style={styles.txRow}>
                    <View style={styles.txInfo}>
                      <Text
                        style={styles.txDescription}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {item.description}
                      </Text>
                      <Text style={styles.txDate}>{formatDate(item.date)}</Text>
                    </View>
                    <Text
                      style={[
                        styles.txAmount,
                        item.type === "income" ? styles.income : styles.expense,
                      ]}
                      numberOfLines={1}
                    >
                      {formatCurrency(item.amount)}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        presentationStyle="pageSheet"
        statusBarTranslucent
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nova Despesa</Text>
              <Pressable
                onPress={() => setShowAddModal(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.link}>Fechar</Text>
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.scrollContent}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Descrição</Text>
                <TextInput
                  style={styles.input}
                  value={newDescription}
                  onChangeText={setNewDescription}
                  placeholder="Ex: Supermercado"
                  placeholderTextColor="#999"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Valor</Text>
                <TextInput
                  style={styles.input}
                  value={newAmount}
                  onChangeText={setNewAmount}
                  placeholder="0,00"
                  placeholderTextColor="#999"
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Categoria</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.categoryScroll}
                >
                  {categories.map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.categoryChip,
                        { backgroundColor: cat.color || "#ccc" },
                        selectedCategory === cat.name &&
                          styles.categoryChipSelected,
                      ]}
                      onPress={() => setSelectedCategory(cat.name)}
                    >
                      <Text style={styles.categoryChipText}>{cat.name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  (!newDescription.trim() ||
                    !newAmount.trim() ||
                    !selectedCategory) &&
                    styles.submitButtonDisabled,
                ]}
                onPress={handleAddTransaction}
                disabled={
                  !newDescription.trim() ||
                  !newAmount.trim() ||
                  !selectedCategory
                }
              >
                <Text style={styles.submitButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showActionsModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowActionsModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.actionsModalContent}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleEditSelected}
              disabled={!actionTx?.id}
            >
              <Text style={styles.actionButtonText}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.actionDelete]}
              onPress={handleDeleteSelected}
              disabled={!actionTx?.id}
            >
              <Text style={[styles.actionButtonText, styles.actionDeleteText]}>
                Excluir
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.actionCancel]}
              onPress={() => setShowActionsModal(false)}
            >
              <Text style={styles.actionButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#F6F8F6CC",
  },
  addIcon: {
    position: "absolute",
    right: 20,
    zIndex: 1000,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 8,
  },
  container: {
    padding: 20,
    backgroundColor: "#00f300ff",
    maxHeight: 200,
    maxWidth: "90%",
    alignContent: "center",
    justifyContent: "center",
    borderRadius: 10,
    marginLeft: "5%",
  },
  containerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  text: {
    color: "#102216b3",
    fontSize: 10,
    fontFamily: "Manrope",
    fontWeight: "900",
    textTransform: "uppercase",
  },
  textValue: {
    color: "#102216",
    fontSize: 28,
    fontFamily: "Manrope",
    fontWeight: "900",
  },
  textStatistica: {
    color: "#102216b3",
    fontSize: 10,
    fontFamily: "Manrope",
    fontWeight: "600",
  },
  chartCard: {
    marginTop: 20,
    padding: 14,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginHorizontal: "5%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  chartTitle: {
    color: "#0D1B12",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },
  listCard: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginHorizontal: "5%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
    maxHeight: 260,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  listTitle: {
    color: "#0D1B12",
    fontSize: 14,
    fontWeight: "700",
  },
  link: {
    color: "#2196F3",
    fontSize: 14,
    fontWeight: "600",
  },
  txRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  txInfo: {
    flex: 1,
  },
  txDescription: {
    color: "#102216",
    fontSize: 14,
    fontWeight: "700",
  },
  txDate: {
    color: "#102216b3",
    fontSize: 12,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 8,
  },
  income: {
    color: "#4CAF50",
  },
  expense: {
    color: "#F44336",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-start",
  },
  modalContent: {
    flex: 1,
    marginTop: 16,
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    color: "#0D1B12",
    fontSize: 16,
    fontWeight: "800",
  },
  scrollContent: {
    paddingBottom: 100,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    color: "#0D1B12",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#F6F8F6",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: "#102216",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  categoryScroll: {
    flexDirection: "row",
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  categoryChipSelected: {
    borderColor: "#102216",
    borderWidth: 2,
  },
  categoryChipText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "700",
  },
  submitButton: {
    backgroundColor: "#00f300ff",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  submitButtonDisabled: {
    backgroundColor: "#cccccc",
  },
  submitButtonText: {
    color: "#102216",
    fontSize: 16,
    fontWeight: "800",
  },
  actionsModalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginHorizontal: 24,
    padding: 16,
  },
  actionButton: {
    backgroundColor: "#F6F8F6",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  actionButtonText: {
    color: "#0D1B12",
    fontSize: 16,
    fontWeight: "700",
  },
  actionDelete: {
    backgroundColor: "#FDECEC",
  },
  actionDeleteText: {
    color: "#D32F2F",
  },
  actionCancel: {
    backgroundColor: "#E5E7EB",
  },
});
