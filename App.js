import { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Alert,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@expenses";

const CATEGORIES = [
  { id: "food", name: "Food", emoji: "🍽️", color: "#FF6B6B" },
  { id: "transport", name: "Transport", emoji: "🚗", color: "#4ECDC4" },
  { id: "shopping", name: "Shopping", emoji: "🛍️", color: "#45B7D1" },
  { id: "charity", name: "Charity", emoji: "🤲", color: "#96CEB4" },
  { id: "bills", name: "Bills", emoji: "💡", color: "#DDA0DD" },
  { id: "other", name: "Other", emoji: "📦", color: "#FFB6C1" },
];

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("food");
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    loadExpenses();
  }, []);

  useEffect(() => {
    saveExpenses();
  }, [expenses]);

  const loadExpenses = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setExpenses(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Load error:", error);
    }
  };

  const saveExpenses = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch (error) {
      console.error("Save error:", error);
    }
  };

  const addExpense = () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount");
      return;
    }

    const newExpense = {
      id: Date.now().toString(),
      amount: Number(amount),
      category: selectedCategory,
      note: note || "No note",
      date: new Date().toISOString(),
    };

    setExpenses([newExpense, ...expenses]);

    // Reset form
    setAmount("");
    setNote("");
    setShowAddForm(false);

    Alert.alert("✅ Added!", `Expense of ${amount} BDT added`);
  };

  const deleteExpense = (id) => {
    Alert.alert("Delete Expense", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          setExpenses(expenses.filter((e) => e.id !== id));
        },
      },
    ]);
  };

  const getTotalSpent = () => {
    return expenses.reduce((sum, exp) => sum + exp.amount, 0);
  };

  const getCategoryTotal = (categoryId) => {
    return expenses
      .filter((exp) => exp.category === categoryId)
      .reduce((sum, exp) => sum + exp.amount, 0);
  };

  const getCategoryObj = (id) => {
    return CATEGORIES.find((cat) => cat.id === id);
  };

  const renderExpense = ({ item }) => {
    const category = getCategoryObj(item.category);

    return (
      <View style={styles.expenseCard}>
        <View style={styles.expenseLeft}>
          <Text style={styles.categoryEmoji}>{category.emoji}</Text>
          <View style={styles.expenseInfo}>
            <Text style={styles.expenseNote}>{item.note}</Text>
            <Text style={styles.expenseCategory}>{category.name}</Text>
            <Text style={styles.expenseDate}>
              {new Date(item.date).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.expenseRight}>
          <Text style={styles.expenseAmount}>{item.amount} BDT</Text>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => deleteExpense(item.id)}
          >
            <Text style={styles.deleteText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (showAddForm) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.formContainer}>
          <Text style={styles.formTitle}>💰 Add Expense</Text>

          {/* Amount */}
          <Text style={styles.label}>Amount (BDT)</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />

          {/* Category */}
          <Text style={styles.label}>Category</Text>
          <View style={styles.categories}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryButton,
                  { backgroundColor: cat.color },
                  selectedCategory === cat.id && styles.categorySelected,
                ]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={styles.categoryButtonEmoji}>{cat.emoji}</Text>
                <Text style={styles.categoryButtonText}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Note */}
          <Text style={styles.label}>Note (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="What was it for?"
            value={note}
            onChangeText={setNote}
          />

          {/* Buttons */}
          <View style={styles.formButtons}>
            <TouchableOpacity
              style={[styles.formButton, styles.cancelButton]}
              onPress={() => setShowAddForm(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.formButton, styles.addButton]}
              onPress={addExpense}
            >
              <Text style={styles.addButtonText}>Add Expense</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>💰 Expense Tracker</Text>
        <Text style={styles.subtitle}>Ramadan Budget 🌙</Text>
      </View>

      {/* Total */}
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Spent</Text>
        <Text style={styles.totalAmount}>{getTotalSpent()} BDT</Text>
        <Text style={styles.totalCount}>{expenses.length} expenses</Text>
      </View>

      {/* Category Stats */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>By Category</Text>
        <View style={styles.statsGrid}>
          {CATEGORIES.map((cat) => {
            const total = getCategoryTotal(cat.id);
            if (total === 0) return null;

            return (
              <View
                key={cat.id}
                style={[styles.statCard, { backgroundColor: cat.color }]}
              >
                <Text style={styles.statEmoji}>{cat.emoji}</Text>
                <Text style={styles.statAmount}>{total} BDT</Text>
                <Text style={styles.statName}>{cat.name}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Expenses List */}
      <View style={styles.listContainer}>
        <Text style={styles.listTitle}>Recent Expenses</Text>

        {expenses.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>💸</Text>
            <Text style={styles.emptyText}>No expenses yet!</Text>
            <Text style={styles.emptySubtext}>
              Tap + to add your first expense
            </Text>
          </View>
        ) : (
          <FlatList
            data={expenses}
            renderItem={renderExpense}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
          />
        )}
      </View>

      {/* Add Button */}
      <TouchableOpacity style={styles.fab} onPress={() => setShowAddForm(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#fff",
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  totalCard: {
    backgroundColor: "#007AFF",
    margin: 16,
    padding: 24,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  totalLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    marginBottom: 8,
  },
  totalAmount: {
    color: "#fff",
    fontSize: 42,
    fontWeight: "bold",
    marginBottom: 4,
  },
  totalCount: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
  },
  statsContainer: {
    padding: 16,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  statCard: {
    width: "31%",
    margin: "1%",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 6,
  },
  statAmount: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 2,
  },
  statName: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 11,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  list: {
    paddingBottom: 80,
  },
  expenseCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  expenseLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  categoryEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  expenseInfo: {
    flex: 1,
  },
  expenseNote: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  expenseCategory: {
    fontSize: 12,
    color: "#888",
    marginBottom: 2,
  },
  expenseDate: {
    fontSize: 11,
    color: "#aaa",
  },
  expenseRight: {
    alignItems: "flex-end",
  },
  expenseAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#007AFF",
    marginBottom: 8,
  },
  deleteButton: {
    padding: 4,
  },
  deleteText: {
    fontSize: 18,
  },
  emptyState: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#666",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
  },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "bold",
  },
  formContainer: {
    padding: 20,
    paddingTop: 60,
  },
  formTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  categories: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  categoryButton: {
    width: "31%",
    margin: "1%",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    opacity: 0.6,
  },
  categorySelected: {
    opacity: 1,
    borderWidth: 3,
    borderColor: "#fff",
  },
  categoryButtonEmoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  categoryButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  formButtons: {
    flexDirection: "row",
    marginTop: 30,
  },
  formButton: {
    flex: 1,
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 6,
  },
  cancelButton: {
    backgroundColor: "#f0f0f0",
  },
  cancelButtonText: {
    color: "#333",
    fontSize: 16,
    fontWeight: "600",
  },
  addButton: {
    backgroundColor: "#007AFF",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
