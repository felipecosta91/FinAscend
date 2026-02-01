import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  Pressable,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Category } from '../types/Category';

interface CategoriesViewProps {
  categories: Category[];
  onAddCategory: (name: string, color?: string) => void;
  onEditCategory: (id: number, name: string, color?: string) => void;
  onDeleteCategory: (id: number) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
}) => {
  const [categoryName, setCategoryName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#4CAF50');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const colors = [
    '#4CAF50',
    '#2196F3',
    '#FF9800',
    '#E91E63',
    '#9C27B0',
    '#607D8B',
    '#F44336',
    '#00BCD4',
  ];

  const handleAddCategory = () => {
    if (!categoryName.trim()) {
      Alert.alert('Erro', 'Digite o nome da categoria');
      return;
    }

    onAddCategory(categoryName.trim(), selectedColor);
    setCategoryName('');
    setSelectedColor('#4CAF50');
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setSelectedColor(category.color || '#4CAF50');
  };

  const handleSaveEdit = () => {
    if (!categoryName.trim()) {
      Alert.alert('Erro', 'Digite o nome da categoria');
      return;
    }

    if (editingCategory?.id) {
      onEditCategory(editingCategory.id, categoryName.trim(), selectedColor);
      setEditingCategory(null);
      setCategoryName('');
      setSelectedColor('#4CAF50');
    }
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
    setCategoryName('');
    setSelectedColor('#4CAF50');
  };

  const handleDeleteCategory = (id: number | undefined, name: string) => {
    if (!id) return;
    
    Alert.alert(
      'Confirmar',
      `Deseja realmente excluir a categoria "${name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => onDeleteCategory(id),
        },
      ]
    );
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={styles.title}>Gerenciar Categorias</Text>
      </View>

      <View style={styles.listCard}>
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Categorias Cadastradas</Text>
          <Text style={styles.infoText}>As categorias aparecem no gráfico apenas quando há despesas associadas</Text>
        </View>
        {categories.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="category" size={48} color="#E5E7EB" />
            <Text style={styles.emptyText}>Nenhuma categoria cadastrada</Text>
          </View>
        ) : (
          <FlatList
            data={categories}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ gap: 8 }}
            scrollEnabled
            renderItem={({ item }) => (
              <View style={styles.categoryCard}>
                <View style={styles.categoryInfo}>
                  <View
                    style={[
                      styles.colorIndicator,
                      { backgroundColor: item.color || '#4CAF50' },
                    ]}
                  />
                  <Text style={styles.categoryName}>{item.name}</Text>
                </View>
                <View style={styles.categoryActions}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => handleEditCategory(item)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <MaterialIcons name="edit" size={20} color="#2196F3" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteCategory(item.id, item.name)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <MaterialIcons name="delete" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        )}
      </View>

      {!editingCategory && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Nova Categoria</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Nome da categoria"
            value={categoryName}
            onChangeText={setCategoryName}
            placeholderTextColor="#999"
          />

          <View style={styles.colorPickerRow}>
            <Text style={styles.colorLabel}>Cor:</Text>
            <View style={styles.colorPicker}>
              {colors.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => setSelectedColor(color)}
                />
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.addButton} onPress={handleAddCategory}>
            <MaterialIcons name="add" size={18} color="#fff" />
            <Text style={styles.addButtonText}>Adicionar</Text>
          </TouchableOpacity>
        </View>
      )}

      <Modal
        visible={editingCategory !== null}
        transparent
        animationType="fade"
        onRequestClose={handleCancelEdit}
      >
        <Pressable style={styles.modalBackdrop} onPress={handleCancelEdit}>
          <Pressable style={styles.editModal} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Editar Categoria</Text>
              <Pressable onPress={handleCancelEdit} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <MaterialIcons name="close" size={24} color="#102216" />
              </Pressable>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Nome da categoria"
              value={categoryName}
              onChangeText={setCategoryName}
              placeholderTextColor="#999"
            />

            <Text style={styles.colorLabel}>Escolha uma cor:</Text>
            <View style={styles.colorPicker}>
              {colors.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => setSelectedColor(color)}
                />
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancelEdit}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSaveEdit}>
                <MaterialIcons name="check" size={20} color="#fff" />
                <Text style={styles.saveButtonText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#102216',
  },
  listCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  listHeader: {
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#102216',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  formTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#102216',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#102216',
    backgroundColor: '#F9FAFB',
    marginBottom: 10,
  },
  colorPickerRow: {
    marginBottom: 10,
  },
  colorLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#102216',
    marginBottom: 6,
  },
  colorPicker: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  colorOption: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: '#102216',
    borderWidth: 2.5,
  },
  addButton: {
    backgroundColor: '#4C9A66',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 8,
    gap: 6,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  colorIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  categoryName: {
    fontSize: 16,
    color: '#102216',
    fontWeight: '600',
  },
  categoryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 6,
    borderRadius: 6,
  },
  deleteButton: {
    padding: 6,
    borderRadius: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editModal: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#102216',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#4C9A66',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
