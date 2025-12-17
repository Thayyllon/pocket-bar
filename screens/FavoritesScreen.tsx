import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  Image,
  Text,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import Card from '../components/Card';
import CocktailModal from '../components/CocktailModal';
import { Favorite } from '../services/favoritesApi';
import { getFavorites, removeFavorite } from '../services/favoritesApi';
import { Cocktail, CocktailDetail } from '../types/cocktail';
import { getCocktailDetails } from '../services/cocktailApi';

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCocktail, setSelectedCocktail] = useState<CocktailDetail | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const loadFavorites = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const favs = await getFavorites();
      setFavorites(favs);
    } catch (err) {
      setError('Erro ao carregar favoritos');
      console.error('Error loading favorites:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Recarregar favoritos sempre que a tela ganhar foco
  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [loadFavorites])
  );

  const handleCardPress = async (favorite: Favorite) => {
    setModalVisible(true);
    setLoadingDetails(true);
    setSelectedCocktail(null);

    try {
      const details = await getCocktailDetails(favorite.id);
      setSelectedCocktail(details);
    } catch (err) {
      console.error('Error loading cocktail details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedCocktail(null);
    // Recarregar favoritos quando fechar o modal (pode ter sido removido)
    loadFavorites();
  };

  const handleRemoveFavorite = async (id: string) => {
    try {
      await removeFavorite(id);
      await loadFavorites();
    } catch (err) {
      console.error('Error removing favorite:', err);
    }
  };

  const renderItem = ({ item }: { item: Favorite }) => {
    // Converter Favorite para Cocktail para usar o Card
    const cocktail: Cocktail = {
      idDrink: item.id,
      strDrink: item.name,
      strDrinkThumb: item.imageUrl,
      strAlcoholic: null,
    };

    return (
      <View style={styles.cardContainer}>
        <Card 
          cocktail={cocktail} 
          onPress={() => handleCardPress(item)}
          style={styles.cardFullWidth}
        />
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveFavorite(item.id)}
        >
          <Text style={styles.removeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.header}>
        <Text style={styles.title}>Favoritos</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
          <Text style={styles.loadingText}>Carregando favoritos...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadFavorites}>
            <Text style={styles.retryButtonText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>❤️</Text>
          <Text style={styles.emptyText}>Nenhum favorito ainda</Text>
          <Text style={styles.emptySubtext}>
            Adicione bebidas aos favoritos clicando no coração
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
        />
      )}

      <CocktailModal
        visible={modalVisible}
        cocktail={selectedCocktail}
        loading={loadingDetails}
        onClose={handleCloseModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#ff6b6b',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
  },
  row: {
    justifyContent: 'space-between',
  },
  cardContainer: {
    width: '48%',
    position: 'relative',
  },
  cardFullWidth: {
    width: '100%',
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 107, 107, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  removeButtonText: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: '700',
  },
});

