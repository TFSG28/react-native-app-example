import { Text, View, Button, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const API_BASE_URL = process.env.API_URL;

async function fetchHello() {
  const response = await fetch(`${API_BASE_URL}/users`);
  const data = await response.json();
  alert(data.map((user: any) => user.email));
}

async function fetchHelloTs() {
  const response = await fetch(`${API_BASE_URL}/api/users`);
  const data = await response.json();
  alert(data.map((user: any) => user.email));
}

async function fetchHelloNext() {
  const response = await fetch(`${API_BASE_URL}/api/users`);
  const data = await response.json();
  alert(data.map((user: any) => user.email));
}

export default function SettingsScreen() {
  const { isDarkMode, toggleTheme, currentTheme } = useTheme();

  return (
    <View style={{ 
      flex: 1, 
      justifyContent: 'center', 
      alignItems: 'center', 
      backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff' 
    }}>
      <Text style={{ 
        fontSize: 18, 
        fontWeight: 'bold', 
        marginBottom: 16, 
        color: isDarkMode ? '#ffffff' : '#000000' 
      }}>
        Settings screen
      </Text>
      
      <TouchableOpacity 
        onPress={toggleTheme}
        style={{ 
          marginBottom: 24, 
          padding: 16, 
          borderRadius: 8,
          backgroundColor: isDarkMode ? '#333333' : '#f0f0f0'
        }}
      >
        <Text style={{ color: isDarkMode ? '#ffffff' : '#000000' }}>
          Current Theme: {currentTheme === 'dark' ? 'Dark 🌙' : 'Light ☀️'}
        </Text>
      </TouchableOpacity>
      
      <View style={{ width: '100%', paddingHorizontal: 32 }}>
        <Button color={isDarkMode ? '#6200ee' : '#3700B3'} onPress={() => fetchHello()} title="Fetch hello"/>
        <View style={{ height: 8 }} />
        <Button color={isDarkMode ? '#6200ee' : '#3700B3'} onPress={() => fetchHelloTs()} title="Fetch hello ts"/>
        <View style={{ height: 8 }} />
        <Button color={isDarkMode ? '#6200ee' : '#3700B3'} onPress={() => fetchHelloNext()} title="Fetch hello next"/>
      </View>
    </View>
  );
}
