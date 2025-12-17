import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Modal,
  Image,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { CocktailDetail } from '../types/cocktail';
import { addFavorite, removeFavorite, isFavorite } from '../services/favoritesApi';

interface CocktailModalProps {
  visible: boolean;
  cocktail: CocktailDetail | null;
  loading: boolean;
  onClose: () => void;
}

export default function CocktailModal({ visible, cocktail, loading, onClose }: CocktailModalProps) {
  const [favorite, setFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // Verificar se está nos favoritos quando o cocktail muda
  useEffect(() => {
    if (cocktail) {
      checkFavoriteStatus();
    }
  }, [cocktail]);

  const checkFavoriteStatus = async () => {
    if (!cocktail) return;
    try {
      const isFav = await isFavorite(cocktail.idDrink);
      setFavorite(isFav);
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!cocktail || favoriteLoading) return;

    setFavoriteLoading(true);
    try {
      if (favorite) {
        await removeFavorite(cocktail.idDrink);
        setFavorite(false);
      } else {
        await addFavorite(
          cocktail.idDrink,
          cocktail.strDrink,
          cocktail.strDrinkThumb || ''
        );
        setFavorite(true);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    } finally {
      setFavoriteLoading(false);
    }
  };

  // Função para extrair ingredientes e medidas
  const getIngredients = () => {
    if (!cocktail) return [];
    
    const ingredients: Array<{ ingredient: string; measure: string | null }> = [];
    
    for (let i = 1; i <= 15; i++) {
      const ingredient = cocktail[`strIngredient${i}` as keyof CocktailDetail] as string | null;
      const measure = cocktail[`strMeasure${i}` as keyof CocktailDetail] as string | null;
      
      if (ingredient && ingredient.trim() !== '') {
        ingredients.push({
          ingredient: ingredient.trim(),
          measure: measure ? measure.trim() : null,
        });
      }
    }
    
    return ingredients;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#000000" />
              <Text style={styles.loadingText}>Carregando detalhes...</Text>
            </View>
          ) : cocktail ? (
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
              {/* Botão de fechar */}
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>

              {/* Botão de favorito */}
              <TouchableOpacity
                style={styles.favoriteButton}
                onPress={handleToggleFavorite}
                disabled={favoriteLoading}
              >
                <Text style={[styles.favoriteIcon, favorite && styles.favoriteIconActive]}>
                  {favorite ? '❤️' : '🤍'}
                </Text>
              </TouchableOpacity>

              {/* Imagem grande */}
              <Image
                source={{ uri: cocktail.strDrinkThumb || '' }}
                style={styles.largeImage}
                resizeMode="cover"
              />

              {/* Nome da bebida */}
              <View style={styles.header}>
                <Text style={styles.drinkName}>{cocktail.strDrink}</Text>
                {cocktail.strAlcoholic && (
                  <View
                    style={[
                      styles.tag,
                      cocktail.strAlcoholic === 'Alcoholic'
                        ? styles.alcoholicTag
                        : styles.nonAlcoholicTag,
                    ]}
                  >
                    <Text style={styles.tagText}>
                      {cocktail.strAlcoholic === 'Alcoholic'
                        ? 'Alcoólico'
                        : 'Não Alcoólico'}
                    </Text>
                  </View>
                )}
              </View>

              {/* Lista de ingredientes */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Ingredientes</Text>
                {getIngredients().length > 0 ? (
                  <View style={styles.ingredientsList}>
                    {getIngredients().map((item, index) => (
                      <View key={index} style={styles.ingredientItem}>
                        <Text style={styles.ingredientText}>
                          • {item.ingredient}
                          {item.measure && (
                            <Text style={styles.measureText}> - {item.measure}</Text>
                          )}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.noDataText}>Nenhum ingrediente disponível</Text>
                )}
              </View>

              {/* Instruções de preparo */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Instruções de Preparo</Text>
                {cocktail.strInstructions ? (
                  <Text style={styles.instructionsText}>{cocktail.strInstructions}</Text>
                ) : (
                  <Text style={styles.noDataText}>Nenhuma instrução disponível</Text>
                )}
              </View>
            </ScrollView>
          ) : (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>Erro ao carregar detalhes</Text>
              <TouchableOpacity style={styles.retryButton} onPress={onClose}>
                <Text style={styles.retryButtonText}>Fechar</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    minHeight: '70%',
  },
  scrollView: {
    flex: 1,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#000000',
    fontWeight: '600',
  },
  favoriteButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  favoriteIcon: {
    fontSize: 24,
  },
  favoriteIconActive: {
    fontSize: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
  },
  largeImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  drinkName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 12,
  },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  alcoholicTag: {
    backgroundColor: '#ff6b6b',
  },
  nonAlcoholicTag: {
    backgroundColor: '#51cf66',
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  section: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 12,
  },
  ingredientsList: {
    gap: 8,
  },
  ingredientItem: {
    paddingVertical: 4,
  },
  ingredientText: {
    fontSize: 16,
    color: '#333333',
    lineHeight: 24,
  },
  measureText: {
    fontSize: 16,
    color: '#666666',
    fontStyle: 'italic',
  },
  instructionsText: {
    fontSize: 16,
    color: '#333333',
    lineHeight: 24,
    textAlign: 'justify',
  },
  noDataText: {
    fontSize: 14,
    color: '#999999',
    fontStyle: 'italic',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 16,
    color: '#ff6b6b',
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#000000',
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '600',
  },
});

