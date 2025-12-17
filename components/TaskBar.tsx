import React, { useState } from 'react';
import { StyleSheet, View, TextInput } from 'react-native';

interface TaskBarProps {
  onSearch: (searchText: string) => void;
}

export default function TaskBar({ onSearch }: TaskBarProps) {
  const [searchText, setSearchText] = useState('');

  const handleTextChange = (text: string) => {
    setSearchText(text);
    onSearch(text);
  };

  return (
    <View style={styles.taskBar}>
      <TextInput
        style={styles.searchInput}
        placeholder="Verificando por drinks..."
        placeholderTextColor="#999999"
        value={searchText}
        onChangeText={handleTextChange}
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  taskBar: {
    width: '100%',
    height: 50,
    backgroundColor: '#e0e0e0',
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#000000',
  },
});

