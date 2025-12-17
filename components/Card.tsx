import React from 'react';
import { StyleSheet, View, Image, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { Cocktail } from '../types/cocktail';

interface CardProps {
  cocktail: Cocktail;
  onPress: () => void;
  style?: ViewStyle;
}

export default function Card({ cocktail, onPress, style }: CardProps) {
  const isAlcoholic = cocktail.strAlcoholic === 'Alcoholic';
  
  return (
    <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.8}>
      <Image 
        source={{ uri: cocktail.strDrinkThumb || '' }} 
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>
          {cocktail.strDrink}
        </Text>
        <View style={[styles.tag, isAlcoholic ? styles.alcoholicTag : styles.nonAlcoholicTag]}>
          <Text style={styles.tagText}>
            {isAlcoholic ? 'Alcoólico' : 'Não Alcoólico'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    aspectRatio: 0.8,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: '70%',
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 8,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  alcoholicTag: {
    backgroundColor: '#ff6b6b',
  },
  nonAlcoholicTag: {
    backgroundColor: '#51cf66',
  },
  tagText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#ffffff',
  },
});

