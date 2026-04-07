// controllers/boardcontroller.js

import { DataManager } from '../persistence/datamanager.js';

export class BoardController {
    constructor(dataManager) {
        this.dataManager = dataManager;
    }

    // Získaj všetky nástenky
    getAllBoards(req, res) {
        try {
            const boards = this.dataManager.getAllBoards();

            // Pridaj počet receptov pre každú nástenku
            const boardsWithCounts = boards.map(board => ({
                ...board.toJSON(),
                recipeCount: this.dataManager.getRecipesForBoard(board.id).length
            }));

            res.json(boardsWithCounts);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        }
    }

    // Získaj nástenku podľa ID
    getBoardById(req, res) {
        try {
            const id = parseInt(req.params.id, 10);
            const board = this.dataManager.getBoardById(id);
            if (!board) {
                return res.status(404).json({ error: 'Nástenka neexistuje' });
            }
            res.json(board);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        }
    }

    // Vytvor novú nástenku
    createBoard(req, res) {
        try {
            const board = this.dataManager.createBoard(req.body);
            res.status(201).json(board);
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }

    // Uprav nástenku (inline edit)
    updateBoard(req, res) {
        try {
            const id = parseInt(req.params.id, 10);
            const board = this.dataManager.updateBoard(id, req.body);
            res.json(board);
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }

    // Zmaž nástenku
    deleteBoard(req, res) {
        try {
            const id = parseInt(req.params.id, 10);
            this.dataManager.deleteBoard(id);
            res.json({ message: 'Nástenka zmazaná' });
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }

    // Bulk delete násteniek
    bulkDeleteBoards(req, res) {
        try {
            const { boardIds } = req.body;
            if (!Array.isArray(boardIds)) {
                return res.status(400).json({ error: 'boardIds musí byť array' });
            }
            this.dataManager.bulkDeleteBoards(boardIds);
            res.json({ message: `${boardIds.length} násteniek zmazaných` });
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }

    // Získaj recepty v nástenke
    getRecipesForBoard(req, res) {
        try {
            const id = parseInt(req.params.id, 10);
            const recipes = this.dataManager.getRecipesForBoard(id);
            res.json(recipes);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        }
    }

    // Pridaj recept do nástenky
    addRecipeToBoard(req, res) {
        try {
            const boardId = parseInt(req.params.boardId, 10);
            const recipeId = parseInt(req.params.recipeId, 10);

            this.dataManager.addRecipeToBoard(recipeId, boardId);
            res.json({ message: 'Recept pridaný do nástenky' });
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }

    // Odstráň recept z nástenky (nie úplne zmazať)
    removeRecipeFromBoard(req, res) {
        try {
            const boardId = parseInt(req.params.boardId, 10);
            const recipeId = parseInt(req.params.recipeId, 10);

            this.dataManager.removeRecipeFromBoard(recipeId, boardId);
            res.json({ message: 'Recept odstránený z nástenky' });
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }

    // Uprav poradie receptu v nástenke (pre drag & drop)
    updateRecipeOrder(req, res) {
        try {
            const boardId = parseInt(req.params.boardId, 10);
            const recipeId = parseInt(req.params.recipeId, 10);
            const { order } = req.body;

            this.dataManager.updateRecipeOrder(boardId, recipeId, order);
            res.json({ message: 'Poradie zmenené' });
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }
}
