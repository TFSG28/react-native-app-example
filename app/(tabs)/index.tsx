import { Text, View, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { DataTable, Button, Modal, Portal, TextInput, Provider, IconButton } from 'react-native-paper';
import '../../globals.css';
import { useTheme } from '../context/ThemeContext';

// API base URL configuration - use IP for devices/emulators
const API_BASE_URL = process.env.API_URL;

// User service to handle API calls
const UserService = {
  getUsers: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },
  
  addUser: async (password: string, email: string, age: number) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, age }), 
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error adding user:', error);
      throw error;
    }
  },
  
  deleteUser: async (id: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }
};

interface User {
  id: string;
  email: string;
  password: string;
  age?: number;
}

export default function App() {
  const { isDarkMode, currentTheme } = useTheme();
  const [items, setItems] = useState<User[] | null>(null);
  const [visible, setVisible] = useState(false);
  const [newUser, setNewUser] = useState({ password: '', age: '', email: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(true);

  const showModal = () => setVisible(true);
  const hideModal = () => setVisible(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const users = await UserService.getUsers();
      setItems(users);
    } catch (error) {
      console.error('Failed to load users:', error);
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const addUser = async () => {
    try {
      setFormError('');
      setSubmitting(true);

      // Validate form
      if (!newUser.password || !newUser.email || !newUser.age) {
        setFormError('All fields are required');
        setSubmitting(false);
        return;
      }

      const age = parseInt(newUser.age);
      if (isNaN(age)) {
        setFormError('Age must be a number');
        setSubmitting(false);
        return;
      }

      // Add user via API
      await UserService.addUser(newUser.password, newUser.email, age);

      // Reset form and reload users
      setNewUser({ password: '', age: '', email: '' });
      hideModal();
      await loadUsers();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteUser = async (id: string) => {
    try {
      Alert.alert(
        "Confirm Delete",
        "Are you sure you want to delete this user?",
        [
          {
            text: "Cancel",
            style: "cancel"
          },
          {
            text: "Delete", 
            onPress: async () => {
              await UserService.deleteUser(id);
              await loadUsers();
            },
            style: "destructive"
          }
        ]
      );
    } catch (error) {
      console.error('Failed to delete user:', error);
      Alert.alert('Error', 'Failed to delete user');
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff' }}>
        <Text style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>Loading users...</Text>
      </View>
    );
  }

  if (items === null || items.length === 0) {
    return (
      <Provider>
        <View style={{ flex: 1, padding: 16, backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff' }}>
          <Text style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>No users found</Text>
          <Button mode="contained" onPress={showModal} style={{ marginTop: 10 }}>
            Add User
          </Button>
          <UserFormModal
            visible={visible}
            hideModal={hideModal}
            newUser={newUser}
            setNewUser={setNewUser}
            handleAddUser={addUser}
            submitting={submitting}
            formError={formError}
            isDarkMode={isDarkMode}
          />
        </View>
      </Provider>
    );
  }

  return (
    <Provider>
      <View style={{ flex: 1, padding: 16, backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff' }}>
        <Text style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>Users</Text>
        <DataTable style={{ marginBottom: 20, backgroundColor: isDarkMode ? '#333333' : '#f5f5f5' }}>
          <DataTable.Header style={{ backgroundColor: isDarkMode ? '#444444' : '#e0e0e0' }}>
            <DataTable.Title style={{ flex: 3 }}><Text style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>Email</Text></DataTable.Title>
            <DataTable.Title style={{ flex: 2 }}><Text style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>Password</Text></DataTable.Title>
            <DataTable.Title style={{ flex: 1 }}><Text style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>Age</Text></DataTable.Title>
            <DataTable.Title style={{ flex: 1, justifyContent: 'flex-end' }}><Text style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>Actions</Text></DataTable.Title>
          </DataTable.Header>
          {items.map((item) => (
            <DataTable.Row key={item.id} style={{ backgroundColor: isDarkMode ? '#222222' : '#ffffff' }}>
              <DataTable.Cell style={{ flex: 3 }}><Text style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>{item.email}</Text></DataTable.Cell>
              <DataTable.Cell style={{ flex: 2 }}><Text style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>{item.password}</Text></DataTable.Cell>
              <DataTable.Cell style={{ flex: 1 }}><Text style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>{item.age}</Text></DataTable.Cell>
              <DataTable.Cell style={{ flex: 1, justifyContent: 'flex-end' }}>
                <IconButton
                  icon="delete"
                  size={20}
                  onPress={() => deleteUser(item.id)}
                  iconColor={isDarkMode ? "#FF6B6B" : "#FF5252"}
                />
              </DataTable.Cell>
            </DataTable.Row>
          ))}
        </DataTable>
        
        <Button mode="contained" onPress={showModal} style={{ marginTop: 10 }}>
          Add User
        </Button>
        
        <UserFormModal
          visible={visible}
          hideModal={hideModal}
          newUser={newUser}
          setNewUser={setNewUser}
          handleAddUser={addUser}
          submitting={submitting}
          formError={formError}
          isDarkMode={isDarkMode}
        />
      </View>
    </Provider>
  );
}

// User Form Modal Component
interface UserFormModalProps {
  visible: boolean;
  hideModal: () => void;
  newUser: { password: string; age: string; email: string };
  setNewUser: (user: { password: string; age: string; email: string }) => void;
  handleAddUser: () => Promise<void>;
  submitting: boolean;
  formError: string;
  isDarkMode: boolean;
}

const UserFormModal = ({ visible, hideModal, newUser, setNewUser, handleAddUser, submitting, formError, isDarkMode }: UserFormModalProps) => (
  <Portal>
    <Modal 
      visible={visible} 
      onDismiss={hideModal} 
      contentContainerStyle={{ 
        backgroundColor: isDarkMode ? '#333333' : 'white', 
        padding: 20, 
        margin: 20, 
        borderRadius: 5 
      }}
    >
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: isDarkMode ? '#ffffff' : '#000000' }}>Add New User</Text>
      
      {formError ? <Text style={{ color: '#ff5252', marginBottom: 10, textAlign: 'center' }}>{formError}</Text> : null}
      
      <TextInput
        label="Email"
        value={newUser.email}
        onChangeText={(text) => setNewUser({ ...newUser, email: text })}
        keyboardType="email-address"
        style={{ marginBottom: 16, backgroundColor: isDarkMode ? '#444444' : 'white' }}
        theme={{ colors: { primary: isDarkMode ? '#6200ee' : '#3700B3' } }}
      />

      <TextInput
        label="Password"
        value={newUser.password}
        onChangeText={(text) => setNewUser({ ...newUser, password: text })}
        style={{ marginBottom: 16, backgroundColor: isDarkMode ? '#444444' : 'white' }}
        theme={{ colors: { primary: isDarkMode ? '#6200ee' : '#3700B3' } }}
      />

      <TextInput
        label="Age"
        value={newUser.age}
        onChangeText={(text) => setNewUser({ ...newUser, age: text })}
        keyboardType="numeric"
        style={{ marginBottom: 16, backgroundColor: isDarkMode ? '#444444' : 'white' }}
        theme={{ colors: { primary: isDarkMode ? '#6200ee' : '#3700B3' } }}
      />
      
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
        <Button mode="outlined" onPress={hideModal} style={{ flex: 1, marginHorizontal: 4 }} disabled={submitting}>
          Cancel
        </Button>
        <Button mode="contained" onPress={handleAddUser} style={{ flex: 1, marginHorizontal: 4 }} loading={submitting} disabled={submitting}>
          Add
        </Button>
      </View>
    </Modal>
  </Portal>
);

