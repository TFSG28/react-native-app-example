import { useSQLiteDevTools } from 'expo-sqlite-devtools';
import * as SQLite from 'expo-sqlite';
import { View, StyleSheet, Text } from 'react-native';

const db = SQLite.openDatabaseSync('db.db');

export default function App() {
  useSQLiteDevTools(db);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Hello, World!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#25292e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#fff',
  },
  button: {
    fontSize: 20,
    textDecorationLine: 'underline',
    color: '#fff',
  },
});

