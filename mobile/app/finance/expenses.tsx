import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Plus, Receipt } from 'lucide-react-native';
import { THEME, formatINR } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { LoadingState } from '../../components/LoadingState';
import { EmptyState } from '../../components/EmptyState';
import { apiRequest } from '../../src/services/api';

export default function ExpensesScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['expenses-list', selectedCategory],
    queryFn: () => {
      let q = '/expenses';
      if (selectedCategory !== 'all') q += `?categoryId=${selectedCategory}`;
      return apiRequest(q);
    },
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['expense-categories'],
    queryFn: () => apiRequest('/expenses/categories'),
  });

  const expenses: any[] = data?.data || [];
  const categories: any[] = categoriesData?.data || [];
  const totalAmountPaise = expenses.reduce((sum, e) => sum + (e.amountPaise || 0), 0);

  const renderExpenseItem = ({ item }: { item: any }) => {
    const catName = typeof item.categoryId === 'object' ? item.categoryId?.name : 'Expense';

    return (
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.amount}>{formatINR(item.amountPaise)}</Text>
        </View>
        <View style={styles.subRow}>
          <Badge label={catName} variant="info" size="sm" />
          <Text style={styles.dateText}>{item.expenseDate?.split('T')[0]} • {item.paymentMethod}</Text>
        </View>
        {item.description ? (
          <Text style={styles.descText}>{item.description}</Text>
        ) : null}
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <Header
        title="Business Expenses"
        subtitle={`Total: ${formatINR(totalAmountPaise)}`}
        showBack
        rightAction={
          <Button
            title="Add"
            size="sm"
            onPress={() => router.push('/finance/add-expense')}
            icon={<Plus size={16} color={THEME.colors.white} />}
          />
        }
      />

      {/* Category Pills */}
      <View style={styles.categoryFilter}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[{ _id: 'all', name: 'All' }, ...categories]}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryPill,
                selectedCategory === item._id && styles.categoryPillActive,
              ]}
              onPress={() => setSelectedCategory(item._id)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === item._id && styles.categoryTextActive,
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8 }}
        />
      </View>

      {isLoading ? (
        <LoadingState message="Loading expenses..." />
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item._id}
          renderItem={renderExpenseItem}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
          ListEmptyComponent={
            <EmptyState
              title="No expenses recorded"
              description="Record your business expenses to keep cash flow and profits accurate."
              actionTitle="Add New Expense"
              onAction={() => router.push('/finance/add-expense')}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  categoryFilter: { backgroundColor: THEME.colors.white, borderBottomWidth: 1, borderBottomColor: THEME.colors.border },
  categoryPill: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: THEME.colors.mainBackground,
    marginRight: 8,
  },
  categoryPillActive: { backgroundColor: THEME.colors.primaryNavy },
  categoryText: { fontSize: 12, fontWeight: '600', color: THEME.colors.secondaryText },
  categoryTextActive: { color: THEME.colors.white },
  listContent: { padding: 16, paddingBottom: 40 },
  card: { padding: 14, marginBottom: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: THEME.colors.primaryNavy, flex: 1 },
  amount: { fontSize: 15, fontWeight: '700', color: THEME.colors.error, marginLeft: 8 },
  subRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  dateText: { fontSize: 11, color: THEME.colors.secondaryText, marginLeft: 8 },
  descText: { fontSize: 12, color: THEME.colors.secondaryText, marginTop: 6, fontStyle: 'italic' },
});
