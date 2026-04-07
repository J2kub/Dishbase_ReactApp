/*
 * Autor: Jakub Glončák (xgloncj00)
 * Dátum: 14.12.2025
 */
// models/boardrecipemodel.js

export class BoardRecipeModel {
    constructor(boardId, recipeId, order = 0) {
        this.boardId = boardId;
        this.recipeId = recipeId;
        this.order = order;  // Poradie receptu v nástenke (pre drag & drop)
    }

    toJSON() {
        return {
            boardId: this.boardId,
            recipeId: this.recipeId,
            order: this.order
        };
    }

    static fromJSON(json) {
        return new BoardRecipeModel(
            json.boardId,
            json.recipeId,
            json.order || 0
        );
    }
}
