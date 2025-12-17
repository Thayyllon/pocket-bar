import { Cocktail, CocktailResponse, CocktailDetail, CocktailDetailResponse } from '../types/cocktail';

const API_BASE_URL = 'https://www.thecocktaildb.com/api/json/v1/1';

export async function getRandomCocktail(): Promise<Cocktail | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/random.php`);
    const data: CocktailResponse = await response.json();
    
    if (data.drinks && data.drinks.length > 0) {
      return data.drinks[0];
    }
    return null;
  } catch (error) {
    console.error('Error fetching random cocktail:', error);
    return null;
  }
}

export async function getRandomCocktails(count: number): Promise<Cocktail[]> {
  const promises = Array.from({ length: count }, () => getRandomCocktail());
  const results = await Promise.all(promises);
  return results.filter((cocktail): cocktail is Cocktail => cocktail !== null);
}

export async function searchCocktailsByName(name: string): Promise<Cocktail[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/search.php?s=${encodeURIComponent(name)}`);
    const data: CocktailResponse = await response.json();
    
    if (data.drinks && data.drinks.length > 0) {
      return data.drinks;
    }
    return [];
  } catch (error) {
    console.error('Error searching cocktails:', error);
    return [];
  }
}

export async function filterCocktailsByAlcoholic(type: 'Alcoholic' | 'Non_Alcoholic'): Promise<Cocktail[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/filter.php?a=${type}`);
    const data: CocktailResponse = await response.json();
    
    if (data.drinks && data.drinks.length > 0) {
      return data.drinks;
    }
    return [];
  } catch (error) {
    console.error('Error filtering cocktails:', error);
    return [];
  }
}

export async function searchCocktailsByNameAndFilter(name: string, filterType: 'Alcoholic' | 'Non_Alcoholic'): Promise<Cocktail[]> {
  try {
    const searchResults = await searchCocktailsByName(name);
    if (searchResults.length === 0) {
      return [];
    }
    
    const filtered = searchResults.filter((cocktail) => {
      if (filterType === 'Alcoholic') {
        return cocktail.strAlcoholic === 'Alcoholic';
      } else {
        return cocktail.strAlcoholic === 'Non alcoholic';
      }
    });
    
    return filtered;
  } catch (error) {
    console.error('Error searching and filtering cocktails:', error);
    return [];
  }
}

export async function getCocktailDetails(id: string): Promise<CocktailDetail | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/lookup.php?i=${encodeURIComponent(id)}`);
    const data: CocktailDetailResponse = await response.json();
    
    if (data.drinks && data.drinks.length > 0) {
      return data.drinks[0];
    }
    return null;
  } catch (error) {
    console.error('Error fetching cocktail details:', error);
    return null;
  }
}

