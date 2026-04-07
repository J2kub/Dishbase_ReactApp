// controllers/recipecontroller.js

import { DataManager } from '../persistence/datamanager.js';

export class RecipeController {
    constructor(dataManager) {
        this.dataManager = dataManager;
    }

    // Získaj všetky recepty
    getAllRecipes(req, res) {
        try {
            const recipes = this.dataManager.getAllRecipes();
            res.json(recipes);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        }
    }

    // Získaj recept podľa ID
    getRecipeById(req, res) {
        try {
            const id = parseInt(req.params.id, 10);
            const recipe = this.dataManager.getRecipeById(id);
            if (!recipe) {
                return res.status(404).json({ error: 'Recept neexistuje' });
            }
            res.json(recipe);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        }
    }

    // Vytvor nový recept
    createRecipe(req, res) {
        try {
            const recipe = this.dataManager.createRecipe(req.body);
            res.status(201).json(recipe);
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }

    // Uprav recept (inline edit - auto-save)
    updateRecipe(req, res) {
        try {
            const id = parseInt(req.params.id, 10);
            const recipe = this.dataManager.updateRecipe(id, req.body);
            res.json(recipe);
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }

    // Zmaž recept úplne (zo všetkých násteniek)
    deleteRecipe(req, res) {
        try {
            const id = parseInt(req.params.id, 10);
            this.dataManager.deleteRecipeCompletely(id);
            res.json({ message: 'Recept zmazaný' });
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }

    // Filtruj recepty
    filterRecipes(req, res) {
        try {
            const filters = req.body;
            const recipes = this.dataManager.filterRecipes(filters);
            res.json(recipes);
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }

    // Vyhľadaj recepty
    searchRecipes(req, res) {
        try {
            const query = req.query.q || '';
            const recipes = this.dataManager.searchRecipes(query);
            res.json(recipes);
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }

    // Získaj nástenky pre recept
    getBoardsForRecipe(req, res) {
        try {
            const recipeId = parseInt(req.params.id, 10);
            const boards = this.dataManager.getBoardsForRecipe(recipeId);
            res.json(boards);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        }
    }

    // Pridaj recept do viacerých násteniek naraz
    addRecipeToBoards(req, res) {
        try {
            const recipeId = parseInt(req.params.id, 10);
            const { boardIds } = req.body;

            if (!Array.isArray(boardIds)) {
                return res.status(400).json({ error: 'boardIds musí byť array' });
            }

            this.dataManager.addRecipeToMultipleBoards(recipeId, boardIds);
            res.json({ message: 'Recept pridaný do násteniek' });
        } catch (err) {
            console.error(err);
            res.status(400).json({ error: err.message });
        }
    }
}
