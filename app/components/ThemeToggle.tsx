import { TouchableOpacity, Text, SafeAreaView } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { isDarkMode, toggleTheme, currentTheme } = useTheme();
  return ( 
    <SafeAreaView className="flex-1 justify-center items-center bg-transparent p-4">
      <TouchableOpacity
        onPress={toggleTheme}
        className={`
          px-5 py-3 rounded-full shadow-md 
          ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200'}
        `}
        style={{ marginRight: 15 }}
      >
        <Text className={`${isDarkMode ? 'text-white' : 'text-black'} text-lg font-semibold`}>
          {compact 
            ? currentTheme === 'dark' ? '🌙' : '☀️'
            : currentTheme === 'dark' ? 'Dark Mode 🌙' : 'Light Mode ☀️'}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

export default ThemeToggle;