const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const FAVORITES_FILE = path.join(__dirname, 'favorites.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Garantir que o arquivo de favoritos existe
if (!fs.existsSync(FAVORITES_FILE)) {
  fs.writeFileSync(FAVORITES_FILE, JSON.stringify([], null, 2));
}

// Função auxiliar para ler favoritos
function readFavorites() {
  try {
    const data = fs.readFileSync(FAVORITES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading favorites:', error);
    return [];
  }
}

// Função auxiliar para salvar favoritos
function saveFavorites(favorites) {
  try {
    fs.writeFileSync(FAVORITES_FILE, JSON.stringify(favorites, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving favorites:', error);
    return false;
  }
}

// GET /favorites - Retorna todos os favoritos
app.get('/favorites', (req, res) => {
  try {
    const favorites = readFavorites();
    res.json(favorites);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar favoritos' });
  }
});

// POST /favorites - Adiciona um favorito
app.post('/favorites', (req, res) => {
  try {
    const { id, name, imageUrl } = req.body;

    // Validação
    if (!id || !name || !imageUrl) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios: id, name, imageUrl' 
      });
    }

    const favorites = readFavorites();

    // Verificar se já existe
    const exists = favorites.find(fav => fav.id === id);
    if (exists) {
      return res.status(409).json({ error: 'Bebida já está nos favoritos' });
    }

    // Adicionar novo favorito
    const newFavorite = {
      id,
      name,
      imageUrl,
      createdAt: new Date().toISOString()
    };

    favorites.push(newFavorite);
    saveFavorites(favorites);

    res.status(201).json(newFavorite);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao adicionar favorito' });
  }
});

// DELETE /favorites/:id - Remove um favorito
app.delete('/favorites/:id', (req, res) => {
  try {
    const { id } = req.params;
    const favorites = readFavorites();

    const index = favorites.findIndex(fav => fav.id === id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Favorito não encontrado' });
    }

    favorites.splice(index, 1);
    saveFavorites(favorites);

    res.json({ message: 'Favorito removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover favorito' });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📁 Arquivo de favoritos: ${FAVORITES_FILE}`);
});

