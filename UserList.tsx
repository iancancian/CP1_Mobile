import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Alert } from 'react-native';
import { getUsers, deleteUser, User } from './UserStorage';
import { useNavigation, useIsFocused, NavigationProp, useFocusEffect } from '@react-navigation/native';

type RootStackParamList = {
  EditUser: { user: User };
  CreateUser: undefined;
};

export default function UserListScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const loadUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      const usersList = await getUsers();
      setUsers(usersList);
    } catch (error) {
      Alert.alert('Erro', 'Erro ao carregar usuários.');
      console.error('Erro ao carregar usuários:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadUsers();
    }, [loadUsers])
  );

  const handleDeleteUser = useCallback(async (id: string, nome: string) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja realmente excluir o usuário "${nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteUser(id);
              await loadUsers(); // Recarrega a lista
              Alert.alert('Sucesso', 'Usuário excluído com sucesso!');
            } catch (error) {
              const errorMessage = error instanceof Error ? error.message : 'Erro ao excluir usuário.';
              Alert.alert('Erro', errorMessage);
              console.error('Erro ao excluir usuário:', error);
            }
          }
        }
      ]
    );
  }, [loadUsers]);
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Usuários</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('CreateUser')}>
          <Text style={styles.addIcon}>+</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={users}
        keyExtractor={item => item.id}
        refreshing={isLoading}
        onRefresh={loadUsers}
        renderItem={({ item }) => (
          <View style={styles.userCard}>
            <Image 
              source={{ uri: item.avatar }} 
              style={styles.avatar}
            />
            <View style={styles.info}>
              <Text style={styles.nome}>{item.nome}</Text>
              <Text style={styles.email}>{item.email}</Text>
            </View>            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('EditUser', { user: item })}>
                <Text style={styles.editIcon}>✎</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton} onPress={() => handleDeleteUser(item.id, item.nome)}>
                <Text style={styles.deleteIcon}>×</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum usuário cadastrado</Text>
            <Text style={styles.emptySubText}>Toque em "Novo Usuário" para começar</Text>
          </View>        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ed145b', padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16, position: 'relative' },
  title: { fontSize: 32, color: '#fff', fontWeight: 'bold' },
  addButton: { 
    position: 'absolute', 
    right: 0, 
    backgroundColor: '#fff', 
    borderRadius: 20, 
    width: 40, 
    height: 40, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  addIcon: { fontSize: 24, color: '#ed145b', fontWeight: 'bold' },
  userCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, marginBottom: 12, alignItems: 'center', padding: 12 },
  avatar: { width: 64, height: 64, borderRadius: 32, marginRight: 12 },
  info: { flex: 1 },
  nome: { fontSize: 20, fontWeight: 'bold', color: '#ed145b' },
  email: { fontSize: 16, color: '#333' },  actions: { flexDirection: 'row' },  actionButton: { 
    backgroundColor: '#f0f0f0', 
    borderRadius: 16, 
    width: 32, 
    height: 32, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginLeft: 8 
  },
  editIcon: { fontSize: 18, color: '#ed145b', fontWeight: 'bold' },
  deleteIcon: { fontSize: 20, color: '#ed145b', fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 18, color: '#fff', fontWeight: 'bold', marginBottom: 8 },
  emptySubText: { fontSize: 14, color: '#fff', opacity: 0.8 },
});
