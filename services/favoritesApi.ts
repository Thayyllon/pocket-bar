const API_BASE_URL = 'http://localhost:3000';

export interface Favorite {
  id: string;
  name: string;
  imageUrl: string;
  createdAt: string;
}

// GET /favorites - Busca todos os favoritos
export async function getFavorites(): Promise<Favorite[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/favorites`);
    
    if (!response.ok) {
      throw new Error('Erro ao buscar favoritos');
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching favorites:', error);
    throw error;
  }
}

// POST /favorites - Adiciona um favorito
export async function addFavorite(id: string, name: string, imageUrl: string): Promise<Favorite> {
  try {
    const response = await fetch(`${API_BASE_URL}/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id, name, imageUrl }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Erro ao adicionar favorito');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error adding favorite:', error);
    throw error;
  }
}

// DELETE /favorites/:id - Remove um favorito
export async function removeFavorite(id: string): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/favorites/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Erro ao remover favorito');
    }
  } catch (error) {
    console.error('Error removing favorite:', error);
    throw error;
  }
}

// Verifica se uma bebida está nos favoritos
export async function isFavorite(id: string): Promise<boolean> {
  try {
    const favorites = await getFavorites();
    return favorites.some(fav => fav.id === id);
  } catch (error) {
    console.error('Error checking favorite:', error);
    return false;
  }
}

