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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, Receipt, Download } from 'lucide-react-native';
import { THEME, formatINR } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { TransactionCard } from '../../components/TransactionCard';
import { LoadingState } from '../../components/LoadingState';
import { EmptyState } from '../../components/EmptyState';
import { apiRequest } from '../../src/services/api';
import { generateExpenseReportHtml, exportOrSharePdf } from '../../src/services/pdf';

export default function ExpensesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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

  const [exportingPdf, setExportingPdf] = useState(false);

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const catMap: Record<string, { totalAmountPaise: number; count: number }> = {};
      for (const e of expenses) {
        const cName = typeof e.categoryId === 'object' ? e.categoryId?.name : 'General Expense';
        if (!catMap[cName]) catMap[cName] = { totalAmountPaise: 0, count: 0 };
        catMap[cName].totalAmountPaise += e.amountPaise || 0;
        catMap[cName].count += 1;
      }
      const categoryBreakdown = Object.entries(catMap).map(([categoryName, data]) => ({
        categoryName,
        totalAmountPaise: data.totalAmountPaise,
        count: data.count,
      }));

      const html = generateExpenseReportHtml({
        totalExpensesPaise: totalAmountPaise,
        totalPaidPaise: totalAmountPaise,
        expenseCount: expenses.length,
        categoryBreakdown,
        expenses: expenses.map((e: any) => ({
          expenseDate: e.expenseDate,
          title: e.title,
          categoryName: typeof e.categoryId === 'object' ? e.categoryId?.name : 'Expense',
          paymentMethod: e.paymentMethod,
          amountPaise: e.amountPaise,
          description: e.description,
          isPaid: e.isPaid,
        })),
      });

      const fileName = `Niyojan_Expense_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: 'Share Expense Report',
      });
    } catch (err: any) {
      console.log('PDF export error:', err);
    } finally {
      setExportingPdf(false);
    }
  };

  const bottomPadding = Math.max(insets.bottom, 14) + 132;

  return (
    <View style={styles.container}>
      <Header
        title="Business Expenses"
        subtitle={`Total: ${formatINR(totalAmountPaise)}`}
        showBack
        rightAction={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: THEME.colors.lightBlue }]}
              onPress={handleExportPdf}
              disabled={exportingPdf}
              activeOpacity={0.8}
            >
              <Download size={14} color={THEME.colors.primaryNavy} strokeWidth={2.5} />
              <Text style={[styles.addBtnText, { color: THEME.colors.primaryNavy }]}>PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => router.push('/finance/add-expense')}
              activeOpacity={0.8}
            >
              <Plus size={15} color={THEME.colors.white} strokeWidth={2.5} />
              <Text style={styles.addBtnText}>Add</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Category Pills */}
      <View style={styles.categoryFilter}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[{ _id: 'all', name: 'All Categories' }, ...categories]}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => {
            const isSelected = selectedCategory === item._id;
            return (
              <TouchableOpacity
                style={[
                  styles.categoryPill,
                  isSelected && styles.categoryPillActive,
                ]}
                onPress={() => setSelectedCategory(item._id)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isSelected && styles.categoryTextActive,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={{ paddingHorizontal: THEME.spacing.screenPadding, paddingVertical: 8, gap: 8 }}
        />
      </View>

      {isLoading ? (
        <LoadingState message="Loading business expenses..." />
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => {
            const catName = typeof item.categoryId === 'object' ? item.categoryId?.name : 'Expense';
            return (
              <TransactionCard
                type="expense"
                title={item.title}
                subtitle={catName}
                date={item.expenseDate}
                amountPaise={item.amountPaise}
                paymentMethod={item.paymentMethod}
              />
            );
          }}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: bottomPadding },
            expenses.length === 0 && { flex: 1 },
          ]}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          ListEmptyComponent={
            <EmptyState
              title="No Expenses Found"
              message="Record operational, material, transport, and site expenses."
              actionLabel="Add Expense"
              onAction={() => router.push('/finance/add-expense')}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.mainBackground,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.primaryBlue,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    gap: 4,
  },
  addBtnText: {
    color: THEME.colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  categoryFilter: {
    marginBottom: 4,
  },
  categoryPill: {
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    ...THEME.shadows.subtle,
  },
  categoryPillActive: {
    backgroundColor: THEME.colors.primaryBlue,
    borderColor: THEME.colors.primaryBlue,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  categoryTextActive: {
    color: THEME.colors.white,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: THEME.spacing.screenPadding,
    paddingTop: 4,
  },
});
