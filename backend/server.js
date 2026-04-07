/*
 * Autor: Jakub Glončák (xgloncj00)
 * Dátum: 14.12.2025
 */
// server.js

import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { DataManager } from './persistence/datamanager.js';
import { RecipeController } from './controllers/recipecontroller.js';
import { BoardController } from './controllers/boardcontroller.js';

const server = express();
const PORT = 5000;

// Middleware
server.use(cors());

// ✨ ZVÝŠENÝ LIMIT PRE OBRÁZKY (Base64 stringy sú veľké)
server.use(bodyParser.json({ limit: '50mb' }));
server.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Inicializácia DataManager
const dataManager = new DataManager();
dataManager.loadData();

// Inicializácia Controllers
const recipeController = new RecipeController(dataManager);
const boardController = new BoardController(dataManager);

// ========== RECIPES ROUTES ==========

// 1. Všetky recepty
server.get('/api/recipes', (req, res) => recipeController.getAllRecipes(req, res));

// 2. Filtrovanie (POST)
server.post('/api/recipes/filter', (req, res) => recipeController.filterRecipes(req, res));

// 3. Vyhľadávanie - MUSÍ BYŤ PRED /:id !!!
server.get('/api/recipes/search', (req, res) => recipeController.searchRecipes(req, res));

// 4. Recept podľa ID
server.get('/api/recipes/:id', (req, res) => recipeController.getRecipeById(req, res));

// 5. Vytvorenie receptu
server.post('/api/recipes', (req, res) => recipeController.createRecipe(req, res));

// 6. Úprava receptu
server.put('/api/recipes/:id', (req, res) => recipeController.updateRecipe(req, res));

// 7. Zmazanie receptu
server.delete('/api/recipes/:id', (req, res) => recipeController.deleteRecipe(req, res));

// 8. Nástenky pre recept
server.get('/api/recipes/:id/boards', (req, res) => recipeController.getBoardsForRecipe(req, res));
server.post('/api/recipes/:id/boards', (req, res) => recipeController.addRecipeToBoards(req, res));

// ========== BOARDS ROUTES ==========

server.get('/api/boards', (req, res) => boardController.getAllBoards(req, res));
server.delete('/api/boards/bulk', (req, res) => boardController.bulkDeleteBoards(req, res));
server.get('/api/boards/:id', (req, res) => boardController.getBoardById(req, res));
server.post('/api/boards', (req, res) => boardController.createBoard(req, res));
server.put('/api/boards/:id', (req, res) => boardController.updateBoard(req, res));
server.delete('/api/boards/:id', (req, res) => boardController.deleteBoard(req, res));

server.get('/api/boards/:id/recipes', (req, res) => boardController.getRecipesForBoard(req, res));
server.post('/api/boards/:boardId/recipes/:recipeId', (req, res) => boardController.addRecipeToBoard(req, res));
server.delete('/api/boards/:boardId/recipes/:recipeId', (req, res) => boardController.removeRecipeFromBoard(req, res));
server.put('/api/boards/:boardId/recipes/:recipeId/order', (req, res) => boardController.updateRecipeOrder(req, res));

// ========== START SERVER ==========
server.listen(PORT, () => {
    console.log(`✅ DishBase Backend running on http://localhost:${PORT}`);
    console.log(`📷 Image upload limit set to 50MB`);
});