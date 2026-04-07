/*
 * Autor: Jakub Glončák (xgloncj00)
 * Dátum: 14.12.2025
 */
// src/services/api.js

const API_BASE = 'http://localhost:5000/api';

// ========== HELPER FUNCTIONS ==========

const handleResponse = async (response) => {
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Network error' }));
        throw new Error(error.error || 'API Error');
    }
    return response.json();
};

// ========== BOARDS API ==========

export const getAllBoards = async () => {
    const response = await fetch(`${API_BASE}/boards`);
    return handleResponse(response);
};

export const getBoardById = async (id) => {
    const response = await fetch(`${API_BASE}/boards/${id}`);
    return handleResponse(response);
};

export const createBoard = async (boardData) => {
    const response = await fetch(`${API_BASE}/boards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(boardData)
    });
    return handleResponse(response);
};

export const updateBoard = async (id, updates) => {
    const response = await fetch(`${API_BASE}/boards/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
    });
    return handleResponse(response);
};

export const deleteBoard = async (id) => {
    const response = await fetch(`${API_BASE}/boards/${id}`, {
        method: 'DELETE'
    });
    return handleResponse(response);
};

export const bulkDeleteBoards = async (boardIds) => {
    const response = await fetch(`${API_BASE}/boards/bulk`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ boardIds })
    });
    return handleResponse(response);
};

export const getRecipesForBoard = async (boardId) => {
    const response = await fetch(`${API_BASE}/boards/${boardId}/recipes`);
    return handleResponse(response);
};

export const addRecipeToBoard = async (boardId, recipeId) => {
    const response = await fetch(`${API_BASE}/boards/${boardId}/recipes/${recipeId}`, {
        method: 'POST'
    });
    return handleResponse(response);
};

export const removeRecipeFromBoard = async (boardId, recipeId) => {
    const response = await fetch(`${API_BASE}/boards/${boardId}/recipes/${recipeId}`, {
        method: 'DELETE'
    });
    return handleResponse(response);
};

// ========== RECIPES API ==========

export const getAllRecipes = async () => {
    const response = await fetch(`${API_BASE}/recipes`);
    return handleResponse(response);
};

export const getRecipeById = async (id) => {
    const response = await fetch(`${API_BASE}/recipes/${id}`);
    return handleResponse(response);
};

export const createRecipe = async (recipeData) => {
    const response = await fetch(`${API_BASE}/recipes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipeData)
    });
    return handleResponse(response);
};

export const updateRecipe = async (id, updates) => {
    const response = await fetch(`${API_BASE}/recipes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
    });
    return handleResponse(response);
};

export const deleteRecipe = async (id) => {
    const response = await fetch(`${API_BASE}/recipes/${id}`, {
        method: 'DELETE'
    });
    return handleResponse(response);
};

export const filterRecipes = async (filters) => {
    const response = await fetch(`${API_BASE}/recipes/filter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filters)
    });
    return handleResponse(response);
};

export const searchRecipes = async (query) => {
    const response = await fetch(`${API_BASE}/recipes/search?q=${encodeURIComponent(query)}`);
    return handleResponse(response);
};

export const getBoardsForRecipe = async (recipeId) => {
    const response = await fetch(`${API_BASE}/recipes/${recipeId}/boards`);
    return handleResponse(response);
};

export const addRecipeToMultipleBoards = async (recipeId, boardIds) => {
    const response = await fetch(`${API_BASE}/recipes/${recipeId}/boards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ boardIds })
    });
    return handleResponse(response);
};
