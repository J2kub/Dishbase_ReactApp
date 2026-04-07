// models/recipemodel.js

export class RecipeModel {
    constructor(
        id,
        name = '',
        ingredients = [],
        instructions = '',
        time = null,
        difficulty = 'medium',
        servings = 4,
        photoUrl = '',
        description = '',
        tags = [] // <--- NOVÉ: Pole pre tagy
    ) {
        this.id = id;
        this.name = name;
        this.ingredients = ingredients;
        this.instructions = instructions;
        this.time = time;
        this.difficulty = difficulty;
        this.servings = servings;
        this.photoUrl = photoUrl;
        this.description = description;
        this.tags = tags; // <--- Uloženie
    }

    // Validácia receptu (skrátená pre prehľadnosť, validate() ostáva rovnaké)
    validate() { /* ... tvoj existujúci kód ... */ return { isValid: true }; }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            ingredients: this.ingredients,
            instructions: this.instructions,
            time: this.time,
            difficulty: this.difficulty,
            servings: this.servings,
            photoUrl: this.photoUrl,
            description: this.description,
            tags: this.tags // <--- Pridanie do JSONu
        };
    }

    static fromJSON(json) {
        return new RecipeModel(
            json.id,
            json.name,
            json.ingredients || [],
            json.instructions || '',
            json.time || null,
            json.difficulty || 'medium',
            json.servings || 4,
            json.photoUrl || '',
            json.description || '',
            json.tags || [] // <--- Načítanie z JSONu (default prázdne pole)
        );
    }
}