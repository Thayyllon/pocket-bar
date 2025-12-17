# Pocket Bar - Backend Server

Servidor backend simples para gerenciar favoritos do app Pocket Bar.

## Instalação

1. Navegue até a pasta do servidor:
```bash
cd server
```

2. Instale as dependências:
```bash
npm install
```

## Execução

Para iniciar o servidor:
```bash
npm start
```

Para desenvolvimento com auto-reload (requer nodemon):
```bash
npm run dev
```

O servidor estará rodando em `http://localhost:3000`

## Endpoints

### GET /favorites
Retorna todos os favoritos salvos.

**Resposta:**
```json
[
  {
    "id": "11007",
    "name": "Margarita",
    "imageUrl": "https://...",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### POST /favorites
Adiciona um novo favorito.

**Body:**
```json
{
  "id": "11007",
  "name": "Margarita",
  "imageUrl": "https://..."
}
```

**Resposta:**
```json
{
  "id": "11007",
  "name": "Margarita",
  "imageUrl": "https://...",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### DELETE /favorites/:id
Remove um favorito pelo ID.

**Resposta:**
```json
{
  "message": "Favorito removido com sucesso"
}
```

## Armazenamento

Os favoritos são salvos em `favorites.json` na pasta do servidor.

