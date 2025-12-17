import React from 'react';
import { StyleSheet, View, TouchableOpacity, Text } from 'react-native';

export type FilterType = 'none' | 'alcoholic' | 'non_alcoholic';

interface FilterButtonProps {
  selectedFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

export default function FilterButton({ selectedFilter, onFilterChange }: FilterButtonProps) {
  const filters: { key: FilterType; label: string; color: string }[] = [
    { key: 'none', label: 'Sem filtro', color: '#808080' },
    { key: 'alcoholic', label: 'Alcoólico', color: '#ff6b6b' },
    { key: 'non_alcoholic', label: 'Sem álcool', color: '#51cf66' },
  ];

  return (
    <View style={styles.container}>
      {filters.map((filter) => (
        <TouchableOpacity
          key={filter.key}
          style={[
            styles.button,
            selectedFilter === filter.key && { backgroundColor: filter.color },
            selectedFilter !== filter.key && styles.buttonInactive,
          ]}
          onPress={() => onFilterChange(filter.key)}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.buttonText,
              selectedFilter === filter.key && styles.buttonTextActive,
              selectedFilter !== filter.key && styles.buttonTextInactive,
            ]}
          >
            {filter.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
    gap: 8,
  },
  button: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  buttonInactive: {
    backgroundColor: '#f0f0f0',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  buttonTextActive: {
    color: '#ffffff',
  },
  buttonTextInactive: {
    color: '#666666',
  },
});

