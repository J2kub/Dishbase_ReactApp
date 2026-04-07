/*
 * Autor: Jakub Glončák (xgloncj00)
 * Dátum: 14.12.2025
 */
// persistence/datamanager.js

import { writeFileSync, readFileSync, existsSync } from 'fs';
import { RecipeModel } from '../models/recipemodel.js';
import { PinboardModel } from '../models/pinboardmodel.js';
import { BoardRecipeModel } from '../models/boardrecipemodel.js';

const DATA_FILE = './data.json';

export class DataManager {
    constructor() {
        this.recipes = [];           // Všetky recepty
        this.boards = [];            // Všetky nástenky
        this.boardRecipes = [];      // Prepojenia nástenka ↔ recept
        this.nextRecipeId = 1;
        this.nextBoardId = 1;
    }

    // ========== LOAD / SAVE ==========

    loadData() {
        if (!existsSync(DATA_FILE)) {
            console.log('No data.json found — creating empty dataset.');
            this.createDefaultBoard();
            this.saveData();
            return;
        }

        try {
            const raw = readFileSync(DATA_FILE, 'utf-8');
            if (!raw || raw.trim() === '') {
                console.log('data.json is empty — creating default board.');
                this.createDefaultBoard();
                return;
            }

            const parsed = JSON.parse(raw);

            // Načítaj recepty
            this.recipes = (parsed.recipes || []).map(r => RecipeModel.fromJSON(r));

            // Načítaj nástenky
            this.boards = (parsed.boards || []).map(b => PinboardModel.fromJSON(b));

            // Načítaj prepojenia
            this.boardRecipes = (parsed.boardRecipes || []).map(br => BoardRecipeModel.fromJSON(br));

            // Nastav next ID
            if (this.recipes.length > 0) {
                this.nextRecipeId = Math.max(...this.recipes.map(r => r.id)) + 1;
            }
            if (this.boards.length > 0) {
                this.nextBoardId = Math.max(...this.boards.map(b => b.id)) + 1;
            }

            // Ak neexistuje default board, vytvor ho
            if (this.boards.length === 0) {
                this.createDefaultBoard();
            }

            console.log('✅ Data loaded:', {
                recipes: this.recipes.length,
                boards: this.boards.length,
                connections: this.boardRecipes.length
            });
        } catch (err) {
            console.error('❌ Error loading data:', err.message);
            this.createDefaultBoard();
        }
    }

    saveData() {
        const data = {
            recipes: this.recipes.map(r => r.toJSON()),
            boards: this.boards.map(b => b.toJSON()),
            boardRecipes: this.boardRecipes.map(br => br.toJSON())
        };
        writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
        console.log('💾 Data saved');
    }

    createDefaultBoard() {
        const defaultBoard = new PinboardModel(this.nextBoardId++, 'Všetky recepty', 'Všetky tvoje recepty');
        this.boards.push(defaultBoard);
        console.log('📋 Created default board: Všetky recepty');
    }

    // ========== RECEPTY - CRUD ==========

    getAllRecipes() {
        return this.recipes;
    }

    getRecipeById(id) {
        return this.recipes.find(r => r.id === id);
    }

    createRecipe(recipeData) {
        const recipe = new RecipeModel(
            this.nextRecipeId++,
            recipeData.name || '',
            recipeData.ingredients || [],
            recipeData.instructions || '',
            recipeData.time || null,
            recipeData.difficulty || 'medium',
            recipeData.servings || 4,
            recipeData.photoUrl || '',
            recipeData.description || ''
        );
        this.recipes.push(recipe);
        this.saveData();
        return recipe;
    }

    updateRecipe(id, updates) {
        const recipe = this.getRecipeById(id);
        if (!recipe) throw new Error(`Recept s ID ${id} neexistuje`);

        if (updates.name !== undefined) recipe.name = updates.name;
        if (updates.ingredients !== undefined) recipe.ingredients = updates.ingredients;
        if (updates.instructions !== undefined) recipe.instructions = updates.instructions;
        if (updates.time !== undefined) recipe.time = updates.time;
        if (updates.difficulty !== undefined) recipe.difficulty = updates.difficulty;
        if (updates.servings !== undefined) recipe.servings = updates.servings;
        if (updates.photoUrl !== undefined) recipe.photoUrl = updates.photoUrl;
        if (updates.description !== undefined) recipe.description = updates.description;
        if (updates.tags !== undefined) recipe.tags = updates.tags;

        this.saveData();
        return recipe;
    }

    deleteRecipeCompletely(id) {
        // Zmaž recept
        this.recipes = this.recipes.filter(r => r.id !== id);

        // Zmaž všetky prepojenia s nástenkami
        this.boardRecipes = this.boardRecipes.filter(br => br.recipeId !== id);

        this.saveData();
    }

    // ========== NÁSTENKY - CRUD ==========

    getAllBoards() {
        return this.boards;
    }

    getBoardById(id) {
        return this.boards.find(b => b.id === id);
    }

    createBoard(boardData) {
        const board = new PinboardModel(
            this.nextBoardId++,
            boardData.name || '',
            boardData.description || ''
        );
        this.boards.push(board);
        this.saveData();
        return board;
    }

    updateBoard(id, updates) {
        const board = this.getBoardById(id);
        if (!board) throw new Error(`Nástenka s ID ${id} neexistuje`);

        if (updates.name !== undefined) board.name = updates.name;
        if (updates.description !== undefined) board.description = updates.description;

        this.saveData();
        return board;
    }

    deleteBoard(id) {
        // Nemôžeš zmazať "Všetky recepty"
        const board = this.getBoardById(id);
        if (board && board.name === 'Všetky recepty') {
            throw new Error('Nástenku "Všetky recepty" nie je možné zmazať');
        }

        // Zmaž nástenku
        this.boards = this.boards.filter(b => b.id !== id);

        // Zmaž všetky prepojenia
        this.boardRecipes = this.boardRecipes.filter(br => br.boardId !== id);

        this.saveData();
    }

    bulkDeleteBoards(boardIds) {
        boardIds.forEach(id => {
            if (id !== 1) { // Predpokladáme že ID 1 je "Všetky recepty"
                this.deleteBoard(id);
            }
        });
    }

    // ========== MANY-TO-MANY LOGIKA ==========

    addRecipeToBoard(recipeId, boardId) {
        // Skontroluj či existujú
        const recipe = this.getRecipeById(recipeId);
        const board = this.getBoardById(boardId);
        if (!recipe) throw new Error(`Recept ${recipeId} neexistuje`);
        if (!board) throw new Error(`Nástenka ${boardId} neexistuje`);

        // Skontroluj či už nie je v nástenke
        const exists = this.boardRecipes.find(
            br => br.boardId === boardId && br.recipeId === recipeId
        );
        if (exists) {
            console.log('Recept už je v nástenke');
            return;
        }

        // Pridaj prepojenie
        const order = this.boardRecipes.filter(br => br.boardId === boardId).length;
        const connection = new BoardRecipeModel(boardId, recipeId, order);
        this.boardRecipes.push(connection);

        this.saveData();
    }

    removeRecipeFromBoard(recipeId, boardId) {
        this.boardRecipes = this.boardRecipes.filter(
            br => !(br.boardId === boardId && br.recipeId === recipeId)
        );
        this.saveData();
    }

    addRecipeToMultipleBoards(recipeId, boardIds) {
        boardIds.forEach(boardId => {
            this.addRecipeToBoard(recipeId, boardId);
        });
    }

    getRecipesForBoard(boardId) {
        // Nájdi všetky recipeIds pre túto nástenku
        const connections = this.boardRecipes
            .filter(br => br.boardId === boardId)
            .sort((a, b) => a.order - b.order); // Zoraď podľa poradia

        // Vráť recepty
        return connections
            .map(br => this.getRecipeById(br.recipeId))
            .filter(r => r !== undefined);
    }

    getBoardsForRecipe(recipeId) {
        const connections = this.boardRecipes.filter(br => br.recipeId === recipeId);
        return connections
            .map(br => this.getBoardById(br.boardId))
            .filter(b => b !== undefined);
    }

    updateRecipeOrder(boardId, recipeId, newOrder) {
        const connection = this.boardRecipes.find(
            br => br.boardId === boardId && br.recipeId === recipeId
        );
        if (connection) {
            connection.order = newOrder;
            this.saveData();
        }
    }

    // ========== FILTER METÓDY ==========

    filterRecipes(filters) {
        let filtered = [...this.recipes];

        // Filter by ingredients
        if (filters.ingredients && filters.ingredients.length > 0) {
            filtered = filtered.filter(recipe => {
                return filters.ingredients.every(ing =>
                    recipe.ingredients.some(recipeIng =>
                        recipeIng.toLowerCase().includes(ing.toLowerCase())
                    )
                );
            });
        }

        // Filter by time
        if (filters.time) {
            const timeRanges = {
                'quick': { max: 15 },
                'medium': { min: 15, max: 45 },
                'long': { min: 45 }
            };
            const range = timeRanges[filters.time];
            if (range) {
                filtered = filtered.filter(r => {
                    if (!r.time) return false;
                    if (range.min && r.time < range.min) return false;
                    if (range.max && r.time > range.max) return false;
                    return true;
                });
            }
        }

        // Filter by difficulty
        if (filters.difficulty && filters.difficulty.length > 0) {
            filtered = filtered.filter(r =>
                filters.difficulty.includes(r.difficulty)
            );
        }

        // Filter by servings
        if (filters.servings) {
            const ranges = {
                '1-2': { min: 1, max: 2 },
                '3-4': { min: 3, max: 4 },
                '5+': { min: 5 }
            };
            const range = ranges[filters.servings];
            if (range) {
                filtered = filtered.filter(r => {
                    if (!r.servings) return false;
                    if (range.min && r.servings < range.min) return false;
                    if (range.max && r.servings > range.max) return false;
                    return true;
                });
            }
        }

        return filtered;
    }

    searchRecipes(query) {
        const lowerQuery = query.toLowerCase();
        return this.recipes.filter(r =>
            r.name.toLowerCase().includes(lowerQuery) ||
            r.ingredients.some(ing => ing.toLowerCase().includes(lowerQuery)) ||
            (r.description && r.description.toLowerCase().includes(lowerQuery))
        );
    }
}
