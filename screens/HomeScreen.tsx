import React, { useEffect, useState, useRef, useCallback } from 'react';
import { StyleSheet, View, FlatList, Image, ActivityIndicator, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import TaskBar from '../components/TaskBar';
import FilterButton, { FilterType } from '../components/FilterButton';
import Card from '../components/Card';
import CocktailModal from '../components/CocktailModal';
import { Cocktail, CocktailDetail } from '../types/cocktail';
import { getRandomCocktails, searchCocktailsByName, searchCocktailsByNameAndFilter, getCocktailDetails, getRandomCocktail } from '../services/cocktailApi';
import { useShakeDetection } from '../hooks/useShakeDetection';

export default function HomeScreen() {
  const [cocktails, setCocktails] = useState<Cocktail[]>([]);
  const [filteredCocktails, setFilteredCocktails] = useState<Cocktail[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('none');
  const [searchText, setSearchText] = useState('');
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [selectedCocktail, setSelectedCocktail] = useState<CocktailDetail | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    loadRandomCocktails();
  }, []);

  // Função para buscar e abrir drink aleatório quando detectar shake
  const handleShake = useCallback(async () => {
    try {
      setModalVisible(true);
      setLoadingDetails(true);
      setSelectedCocktail(null);

      // Buscar um drink aleatório
      const randomCocktail = await getRandomCocktail();
      
      if (randomCocktail) {
        // Buscar detalhes completos
        const details = await getCocktailDetails(randomCocktail.idDrink);
        setSelectedCocktail(details);
      } else {
        console.error('Não foi possível obter um drink aleatório');
        setLoadingDetails(false);
        setModalVisible(false);
      }
    } catch (err) {
      console.error('Error handling shake:', err);
      setLoadingDetails(false);
      setModalVisible(false);
    } finally {
      setLoadingDetails(false);
    }
  }, []);

  // Detectar shake do dispositivo
  useShakeDetection({
    threshold: 1.5, // Sensibilidade do shake
    debounceTime: 1500, // Tempo mínimo entre shakes (1.5 segundos)
    onShake: handleShake,
  });

  const loadRandomCocktails = async () => {
    try {
      setLoading(true);
      setError(null);
      const randomCocktails = await getRandomCocktails(20);
      setCocktails(randomCocktails);
      applyFiltersAndSearch(randomCocktails, '', selectedFilter);
    } catch (err) {
      setError('Erro ao carregar coquetéis. Tente novamente.');
      console.error('Error loading cocktails:', err);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSearch = async (baseCocktails: Cocktail[], text: string, filter: FilterType) => {
    try {
      setError(null);
      
      if (text.trim() !== '') {
        setSearching(true);
        
        let results: Cocktail[] = [];
        
        if (filter === 'alcoholic') {
          results = await searchCocktailsByNameAndFilter(text, 'Alcoholic');
        } else if (filter === 'non_alcoholic') {
          results = await searchCocktailsByNameAndFilter(text, 'Non_Alcoholic');
        } else {
          results = await searchCocktailsByName(text);
        }
        
        setFilteredCocktails(results);
        setSearching(false);
      } else {
        if (filter === 'alcoholic') {
          const filtered = baseCocktails.filter((cocktail) => cocktail.strAlcoholic === 'Alcoholic');
          setFilteredCocktails(filtered);
        } else if (filter === 'non_alcoholic') {
          const filtered = baseCocktails.filter((cocktail) => cocktail.strAlcoholic === 'Non alcoholic');
          setFilteredCocktails(filtered);
        } else {
          setFilteredCocktails(baseCocktails);
        }
      }
    } catch (err) {
      setError('Erro ao buscar bebidas. Tente novamente.');
      setSearching(false);
      console.error('Error applying filters and search:', err);
    }
  };

  const handleSearch = async (text: string) => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    setSearchText(text);

    searchTimeoutRef.current = setTimeout(async () => {
      await applyFiltersAndSearch(cocktails, text, selectedFilter);
    }, 500);
  };

  const handleFilterChange = async (filter: FilterType) => {
    setSelectedFilter(filter);
    await applyFiltersAndSearch(cocktails, searchText, filter);
  };

  const handleCardPress = async (cocktail: Cocktail) => {
    setModalVisible(true);
    setLoadingDetails(true);
    setSelectedCocktail(null);
    
    try {
      const details = await getCocktailDetails(cocktail.idDrink);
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
  };

  const renderItem = ({ item }: { item: Cocktail }) => (
    <Card cocktail={item} onPress={() => handleCardPress(item)} />
  );

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.header}>
        <Image source={require('../assets/images/title.png')} style={styles.logo} resizeMode="contain" />
        <TaskBar onSearch={handleSearch} />
        <FilterButton selectedFilter={selectedFilter} onFilterChange={handleFilterChange} />
      </View>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
          <Text style={styles.loadingText}>Carregando bebidas...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.retryText} onPress={loadRandomCocktails}>
            Tentar novamente
          </Text>
        </View>
      ) : (
        <>
          {searching && (
            <View style={styles.searchingContainer}>
              <ActivityIndicator size="small" color="#000000" />
              <Text style={styles.searchingText}>Buscando...</Text>
            </View>
          )}
          <FlatList
            data={filteredCocktails}
            renderItem={renderItem}
            keyExtractor={(item) => item.idDrink}
            numColumns={2}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={styles.row}
            ListEmptyComponent={
              !searching && filteredCocktails.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Image source={require('../assets/favicon.png')} style={styles.emptyImage} resizeMode="contain" />
                  <Text style={styles.emptyText}>
                    {searchText.trim() !== '' 
                      ? 'Nenhuma bebida encontrada' 
                      : 'Nenhuma bebida disponível'}
                  </Text>
                  {searchText.trim() !== '' && (
                    <Text style={styles.emptySubtext}>
                      Tente buscar com outro termo
                    </Text>
                  )}
                </View>
              ) : null
            }
          />
        </>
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
    alignItems: 'center',
    paddingTop: 40,
  },
  logo: {
    width: 200,
    height: 60,
    marginBottom: 20,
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
  retryText: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '500',
    textDecorationLine: 'underline',
    padding: 12,
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
  },
  row: {
    justifyContent: 'space-between',
  },
  searchingContainer: {
    padding: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  searchingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    minHeight: 300,
  },
  emptyImage: {
    width: 150,
    height: 45,
    opacity: 0.3,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#666666',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    marginTop: 8,
  },
});
