import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  X,
  Bell,
  StickyNote,
  Calendar,
} from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import { apiRequest } from '../../src/services/api';

interface INote {
  _id: string;
  title: string;
  content?: string;
  type: 'note' | 'reminder';
  dueDate?: string;
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
}

export default function NotesAndRemindersScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');
  const [showEditorModal, setShowEditorModal] = useState(false);
  const [editingNote, setEditingNote] = useState<INote | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<INote | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<'reminder' | 'note'>('reminder');
  const [dueDate, setDueDate] = useState('');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['notes-list', filterStatus],
    queryFn: () =>
      apiRequest<{ success: boolean; data: INote[] }>(`/notes?status=${filterStatus}`),
  });

  const notes: INote[] = data?.data || [];

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title: title.trim(),
        content: content.trim() || undefined,
        type,
        dueDate: type === 'reminder' && dueDate.trim() ? dueDate.trim() : undefined,
      };
      if (editingNote) {
        return apiRequest(`/notes/${editingNote._id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      }
      return apiRequest('/notes', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes-list'] });
      closeEditor();
    },
    onError: (err: any) => {
      Alert.alert('Save Error', err.message || 'Could not save note');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isCompleted }: { id: string; isCompleted: boolean }) =>
      apiRequest(`/notes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isCompleted }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes-list'] });
    },
    onError: (err: any) => {
      Alert.alert('Update Error', err.message || 'Could not update status');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/notes/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes-list'] });
      setNoteToDelete(null);
    },
    onError: (err: any) => {
      Alert.alert('Delete Error', err.message || 'Could not delete item');
    },
  });

  const openCreateModal = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setType('reminder');
    setDueDate(new Date().toISOString().split('T')[0]);
    setShowEditorModal(true);
  };

  const openEditModal = (item: INote) => {
    setEditingNote(item);
    setTitle(item.title);
    setContent(item.content || '');
    setType(item.type);
    setDueDate(item.dueDate || '');
    setShowEditorModal(true);
  };

  const closeEditor = () => {
    setShowEditorModal(false);
    setEditingNote(null);
  };

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Title Required', 'Please enter a title for your note or reminder.');
      return;
    }
    saveMutation.mutate();
  };

  const setQuickDateOffset = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setDueDate(d.toISOString().split('T')[0]);
  };

  const bottomPadding = Math.max(insets.bottom, 14) + 132;

  return (
    <View style={styles.container}>
      <Header
        title="Notes & Reminders"
        subtitle="Quick tasks, follow-ups & site notes"
        showBack
        rightAction={
          <TouchableOpacity style={styles.addHeaderBtn} onPress={openCreateModal} activeOpacity={0.8}>
            <Plus size={18} color={THEME.colors.white} />
          </TouchableOpacity>
        }
      />

      {/* Filter Chips */}
      <View style={styles.filterRow}>
        {(['all', 'pending', 'completed'] as const).map((status) => {
          const active = filterStatus === status;
          const label = status === 'all' ? 'All' : status === 'pending' ? 'Pending' : 'Finished';
          return (
            <TouchableOpacity
              key={status}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setFilterStatus(status)}
              activeOpacity={0.75}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isLoading ? (
        <LoadingState message="Loading notes & reminders..." />
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => item._id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: bottomPadding },
            notes.length === 0 && { flex: 1 },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          ListEmptyComponent={
            <EmptyState
              title="No Notes or Reminders"
              message="Add quick site reminders, follow-ups, or worker notes so nothing gets missed."
              actionLabel="Add Note / Reminder"
              onAction={openCreateModal}
            />
          }
          renderItem={({ item }) => {
            const isToggling =
              toggleMutation.isPending && toggleMutation.variables?.id === item._id;

            return (
              <Card style={[styles.noteCard, item.isCompleted && styles.noteCardCompleted]}>
                <View style={styles.noteRow}>
                  <TouchableOpacity
                    style={styles.checkBtn}
                    onPress={() =>
                      toggleMutation.mutate({ id: item._id, isCompleted: !item.isCompleted })
                    }
                    disabled={isToggling}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    {isToggling ? (
                      <ActivityIndicator size="small" color={THEME.colors.primaryBlue} />
                    ) : item.isCompleted ? (
                      <CheckCircle2 size={24} color={THEME.colors.success} />
                    ) : (
                      <Circle size={24} color={THEME.colors.secondaryText} />
                    )}
                  </TouchableOpacity>

                  <View style={styles.noteBody}>
                    <View style={styles.noteTopMeta}>
                      <View
                        style={[
                          styles.typeBadge,
                          {
                            backgroundColor:
                              item.type === 'reminder'
                                ? THEME.colors.lightBlue
                                : '#FEF3C7',
                          },
                        ]}
                      >
                        {item.type === 'reminder' ? (
                          <Bell size={10} color={THEME.colors.primaryBlue} style={{ marginRight: 4 }} />
                        ) : (
                          <StickyNote size={10} color={THEME.colors.warning} style={{ marginRight: 4 }} />
                        )}
                        <Text
                          style={[
                            styles.typeText,
                            {
                              color:
                                item.type === 'reminder'
                                  ? THEME.colors.primaryBlue
                                  : THEME.colors.warning,
                            },
                          ]}
                        >
                          {item.type === 'reminder' ? 'Reminder' : 'Note'}
                        </Text>
                      </View>

                      {item.dueDate ? (
                        <View style={styles.dateBadge}>
                          <Calendar size={10} color={THEME.colors.secondaryText} style={{ marginRight: 4 }} />
                          <Text style={styles.dateText}>{item.dueDate}</Text>
                        </View>
                      ) : null}
                    </View>

                    <Text
                      style={[
                        styles.noteTitle,
                        item.isCompleted && styles.noteTitleCompleted,
                      ]}
                    >
                      {item.title}
                    </Text>

                    {item.content ? (
                      <Text
                        style={[
                          styles.noteContent,
                          item.isCompleted && styles.noteTitleCompleted,
                        ]}
                      >
                        {item.content}
                      </Text>
                    ) : null}
                  </View>

                  <View style={styles.noteActions}>
                    <TouchableOpacity
                      style={styles.iconBtn}
                      onPress={() => openEditModal(item)}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    >
                      <Pencil size={15} color={THEME.colors.primaryBlue} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.iconBtn, { backgroundColor: '#FDF2F2' }]}
                      onPress={() => setNoteToDelete(item)}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    >
                      <Trash2 size={15} color={THEME.colors.danger} />
                    </TouchableOpacity>
                  </View>
                </View>
              </Card>
            );
          }}
        />
      )}

      {/* Create / Edit Modal */}
      <Modal visible={showEditorModal} transparent animationType="fade" onRequestClose={closeEditor}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingNote ? 'Edit Note / Reminder' : 'New Note / Reminder'}
              </Text>
              <TouchableOpacity onPress={closeEditor} disabled={saveMutation.isPending}>
                <X size={20} color={THEME.colors.secondaryText} />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Type</Text>
            <View style={styles.typeToggleRow}>
              <TouchableOpacity
                style={[styles.typeToggleBtn, type === 'reminder' && styles.typeToggleBtnActive]}
                onPress={() => setType('reminder')}
              >
                <Bell
                  size={15}
                  color={type === 'reminder' ? THEME.colors.white : THEME.colors.primaryNavy}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[
                    styles.typeToggleText,
                    type === 'reminder' && styles.typeToggleTextActive,
                  ]}
                >
                  Reminder
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.typeToggleBtn, type === 'note' && styles.typeToggleBtnActive]}
                onPress={() => setType('note')}
              >
                <StickyNote
                  size={15}
                  color={type === 'note' ? THEME.colors.white : THEME.colors.primaryNavy}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[
                    styles.typeToggleText,
                    type === 'note' && styles.typeToggleTextActive,
                  ]}
                >
                  Note
                </Text>
              </TouchableOpacity>
            </View>

            <Input
              label="Title *"
              placeholder="e.g. Collect billing cheque from site"
              value={title}
              onChangeText={setTitle}
            />

            <Input
              label="Details (Optional)"
              placeholder="Add any extra details..."
              value={content}
              onChangeText={setContent}
              multiline
            />

            {type === 'reminder' && (
              <View style={{ marginTop: 4 }}>
                <Input
                  label="Reminder Date (YYYY-MM-DD)"
                  placeholder="2026-12-05"
                  value={dueDate}
                  onChangeText={setDueDate}
                />
                <View style={styles.quickDatesRow}>
                  <TouchableOpacity style={styles.quickDateChip} onPress={() => setQuickDateOffset(0)}>
                    <Text style={styles.quickDateText}>Today</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.quickDateChip} onPress={() => setQuickDateOffset(1)}>
                    <Text style={styles.quickDateText}>Tomorrow</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.quickDateChip} onPress={() => setQuickDateOffset(7)}>
                    <Text style={styles.quickDateText}>Next Week</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={closeEditor}
                disabled={saveMutation.isPending}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title={editingNote ? 'Update' : 'Save'}
                onPress={handleSave}
                loading={saveMutation.isPending}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={!!noteToDelete}
        transparent
        animationType="fade"
        onRequestClose={() => setNoteToDelete(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Delete Item?</Text>
              <TouchableOpacity
                onPress={() => setNoteToDelete(null)}
                disabled={deleteMutation.isPending}
              >
                <X size={20} color={THEME.colors.secondaryText} />
              </TouchableOpacity>
            </View>
            <Text style={styles.deleteSub}>
              Are you sure you want to delete &ldquo;{noteToDelete?.title}&rdquo;? This action cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setNoteToDelete(null)}
                disabled={deleteMutation.isPending}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Delete"
                variant="danger"
                onPress={() => noteToDelete && deleteMutation.mutate(noteToDelete._id)}
                loading={deleteMutation.isPending}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  addHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: THEME.colors.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  filterChipActive: {
    backgroundColor: THEME.colors.primaryBlue,
    borderColor: THEME.colors.primaryBlue,
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  filterTextActive: {
    color: THEME.colors.white,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  noteCard: {
    padding: 14,
    marginBottom: 10,
  },
  noteCardCompleted: {
    opacity: 0.72,
    backgroundColor: '#F8FAFC',
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkBtn: {
    marginRight: 12,
    marginTop: 2,
  },
  noteBody: {
    flex: 1,
    marginRight: 8,
  },
  noteTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 5,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    fontWeight: '500',
  },
  noteTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  noteTitleCompleted: {
    textDecorationLine: 'line-through',
    color: THEME.colors.secondaryText,
  },
  noteContent: {
    fontSize: 12.5,
    color: THEME.colors.secondaryText,
    marginTop: 4,
    lineHeight: 17,
  },
  noteActions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: THEME.colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(23, 32, 51, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: THEME.colors.white,
    borderRadius: 22,
    padding: 20,
    ...THEME.shadows.floating,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.primaryText,
    marginBottom: 6,
  },
  typeToggleRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  typeToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    backgroundColor: '#F8FAFD',
  },
  typeToggleBtnActive: {
    backgroundColor: THEME.colors.primaryBlue,
    borderColor: THEME.colors.primaryBlue,
  },
  typeToggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
  },
  typeToggleTextActive: {
    color: THEME.colors.white,
    fontWeight: '700',
  },
  quickDatesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  quickDateChip: {
    backgroundColor: THEME.colors.lightBlue,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  quickDateText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: THEME.colors.primaryBlue,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 14,
  },
  deleteSub: {
    fontSize: 13.5,
    color: THEME.colors.secondaryText,
    lineHeight: 19,
    marginBottom: 8,
  },
});
