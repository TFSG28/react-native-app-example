import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colorScheme } from 'nativewind';
import { useColorScheme, Appearance } from 'react-native';

type ThemeType = 'light' | 'dark';

type ThemeContextType = {
  isDarkMode: boolean;
  toggleTheme: () => void;
  currentTheme: ThemeType;
  setTheme: (theme: ThemeType) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const deviceTheme = useColorScheme() as ThemeType;
  const [currentTheme, setCurrentTheme] = useState<ThemeType>(deviceTheme || 'light');
  const isDarkMode = currentTheme === 'dark';

  // Apply theme to nativewind when it changes
  useEffect(() => {
    colorScheme.set(currentTheme);
  }, [currentTheme]);

  // Handle system theme changes
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme: newColorScheme }) => {
      if (newColorScheme) {
        // Only update if user hasn't explicitly set a preference
        AsyncStorage.getItem('themeOverride').then(override => {
          if (!override) {
            setCurrentTheme(newColorScheme as ThemeType);
          }
        });
      }
    });

    return () => subscription.remove();
  }, []);

  // Load theme preference from storage on initial render
  useEffect(() => {
    const loadThemePreference = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('theme');
        const themeOverride = await AsyncStorage.getItem('themeOverride');
        
        if (savedTheme !== null) {
          const theme = savedTheme as ThemeType;
          setCurrentTheme(theme);
          colorScheme.set(theme);
        } else if (!themeOverride) {
          // If no saved preference and no override, use device theme
          setCurrentTheme(deviceTheme || 'light');
          colorScheme.set(deviceTheme || 'light');
        }
      } catch (error) {
        console.error('Failed to load theme preference:', error);
      }
    };

    loadThemePreference();
  }, [deviceTheme]);

  const setTheme = async (theme: ThemeType) => {
    setCurrentTheme(theme);
    try {
      await AsyncStorage.setItem('theme', theme);
      await AsyncStorage.setItem('themeOverride', 'true');
    } catch (error) {
      console.error('Failed to save theme preference:', error);
    }
  };

  const toggleTheme = () => {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, currentTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeProvider; 