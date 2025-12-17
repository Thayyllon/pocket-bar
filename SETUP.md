# Guia de Configuração - Pocket Bar

Este guia explica como configurar o backend e instalar as dependências do app.

## 1. Configuração do Backend

### Passo 1: Instalar dependências do servidor
```bash
cd server
npm install
```

### Passo 2: Iniciar o servidor
```bash
npm start
```

O servidor estará rodando em `http://localhost:3000`

**Nota:** Mantenha o servidor rodando enquanto usar o app.

## 2. Configuração do App React Native

### Passo 1: Instalar dependências do app
Na raiz do projeto:
```bash
npm install
```

### Passo 2: Instalar dependências de navegação
```bash
npx expo install @react-navigation/native @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context
```

### Passo 3: Configurar URL da API (se necessário)

Se estiver usando um emulador Android, você pode precisar alterar a URL da API em `services/favoritesApi.ts`:

- **Android Emulator:** Use `http://10.0.2.2:3000` ao invés de `http://localhost:3000`
- **iOS Simulator:** Use `http://localhost:3000`
- **Dispositivo físico:** Use o IP da sua máquina (ex: `http://192.168.1.100:3000`)

## 3. Executar o App

```bash
npm start
```

Depois escolha a plataforma:
- Pressione `a` para Android
- Pressione `i` para iOS
- Pressione `w` para Web

## Estrutura do Projeto

```
pocket-bar/
├── server/              # Backend Node.js/Express
│   ├── server.js       # Servidor principal
│   ├── package.json    # Dependências do servidor
│   └── favorites.json  # Arquivo de armazenamento (gerado automaticamente)
├── screens/            # Telas do app
│   ├── HomeScreen.tsx  # Tela principal com lista de bebidas
│   └── FavoritesScreen.tsx  # Tela de favoritos
├── components/         # Componentes React
│   ├── Card.tsx
│   ├── CocktailModal.tsx
│   └── ...
├── services/           # Serviços de API
│   ├── cocktailApi.ts
│   └── favoritesApi.ts
└── App.tsx            # Componente principal com navegação
```

## Funcionalidades

1. **Tela Inicial:** Lista de bebidas com busca e filtros
2. **Modal de Detalhes:** Exibe imagem, ingredientes e instruções
3. **Favoritos:** Adicionar/remover bebidas dos favoritos
4. **Navegação por Tabs:** Alternar entre Início e Favoritos

## Solução de Problemas

### Erro de conexão com a API
- Verifique se o servidor está rodando
- Verifique a URL da API em `services/favoritesApi.ts`
- Para Android, use `10.0.2.2` ao invés de `localhost`

### Erro ao instalar dependências
- Certifique-se de ter Node.js instalado (versão 14 ou superior)
- Tente limpar o cache: `npm cache clean --force`
- Delete `node_modules` e `package-lock.json` e reinstale

