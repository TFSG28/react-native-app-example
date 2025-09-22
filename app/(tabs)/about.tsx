import { Text, View } from 'react-native';
import { Button, Modal, Portal, Provider, TextInput } from 'react-native-paper';
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

// API base URL configuration - use IP for devices/emulators
const API_BASE_URL = process.env.API_URL;

// User service to handle API calls
const UserService = {
  addUser: async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error adding user:', error);
      throw error;
    }
  },
  getUsers: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }
};

export default function AboutScreen() {
  const { isDarkMode, currentTheme } = useTheme();
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const showModal = () => setVisible(true);
  const hideModal = () => setVisible(false);

  const handleAddUser = async () => {
    if (!email || !password) {
      alert('Please fill in all fields');
      return;
    }
    
    setIsLoading(true);
    try {
      const data = await UserService.addUser(email, password);
      alert('User added: ' + data.id);
      setEmail('');
      setPassword('');
      hideModal();
    } catch (error) {
      alert('Error adding user');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetUsers = async () => {
    try {
      const data = await UserService.getUsers();
      data.forEach((user: any) => {
        alert('Email: ' + user.email + ' Password: ' + user.password);
      });
    } catch (error) {
      alert('Error fetching users');
    }
  };

  return (
    <Provider>
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff'
      }}>
        <Text style={{ 
          marginBottom: 20, 
          color: isDarkMode ? '#ffffff' : '#000000'
        }}>
          About screen
        </Text>
        <Button 
          mode="contained" 
          onPress={showModal}
          style={{ marginTop: 10 }}
        >
          Add User
        </Button>
        <Button
          mode="contained"
          onPress={handleGetUsers}
          style={{ marginTop: 10 }}
        > 
          Get Users
        </Button>
        <Portal>
          <Modal 
            visible={visible} 
            onDismiss={hideModal} 
            contentContainerStyle={{ 
              backgroundColor: isDarkMode ? '#333333' : 'white', 
              padding: 20, 
              margin: 20, 
              borderRadius: 8 
            }}
          >
            <Text style={{ 
              fontSize: 18, 
              fontWeight: 'bold', 
              marginBottom: 16, 
              textAlign: 'center',
              color: isDarkMode ? '#ffffff' : '#000000' 
            }}>
              Add New User
            </Text>
            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              style={{ marginBottom: 16, backgroundColor: isDarkMode ? '#444444' : 'white' }}
              autoCapitalize="none"
              theme={{ colors: { primary: isDarkMode ? '#6200ee' : '#3700B3' } }}
            />
            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              mode="outlined"
              style={{ marginBottom: 16, backgroundColor: isDarkMode ? '#444444' : 'white' }}
              theme={{ colors: { primary: isDarkMode ? '#6200ee' : '#3700B3' } }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Button 
                mode="outlined" 
                onPress={hideModal} 
                style={{ flex: 1, marginHorizontal: 4 }}
              >
                Cancel
              </Button>
              <Button 
                mode="contained" 
                onPress={handleAddUser} 
                loading={isLoading}
                style={{ flex: 1, marginHorizontal: 4 }}
              >
                Save
              </Button>
            </View>
          </Modal>
        </Portal>
      </View>
    </Provider>
  );
}
