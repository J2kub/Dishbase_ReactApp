/*
 * Autor: Jakub Gloncak (xgloncj00)
 * Dátum: 14.12.2025
 */
// src/components/FilterPanel.jsx

import { useState, useEffect } from 'react';
import './FilterPanel.css';

function FilterPanel({ onFilterChange, onClose }) {
    const [ingredients, setIngredients] = useState([]);
    const [ingredientInput, setIngredientInput] = useState('');
    const [time, setTime] = useState(null);
    const [difficulty, setDifficulty] = useState([]);
    const [servings, setServings] = useState(null);
    const [matchedCount, setMatchedCount] = useState(0);

    // Apply filters when they change
    useEffect(() => {
        const filters = {
            ingredients: ingredients.length > 0 ? ingredients : undefined,
            time: time || undefined,
            difficulty: difficulty.length > 0 ? difficulty : undefined,
            servings: servings || undefined
        };

        onFilterChange(filters);
    }, [ingredients, time, difficulty, servings, onFilterChange]);

    // Add ingredient
    const addIngredient = () => {
        if (!ingredientInput.trim()) return;
        if (ingredients.includes(ingredientInput.trim())) return;

        setIngredients([...ingredients, ingredientInput.trim()]);
        setIngredientInput('');
    };

    // Remove ingredient
    const removeIngredient = (ing) => {
        setIngredients(ingredients.filter(i => i !== ing));
    };

    // Toggle difficulty
    const toggleDifficulty = (level) => {
        if (difficulty.includes(level)) {
            setDifficulty(difficulty.filter(d => d !== level));
        } else {
            setDifficulty([...difficulty, level]);
        }
    };

    // Reset filters
    const handleReset = () => {
        setIngredients([]);
        setIngredientInput('');
        setTime(null);
        setDifficulty([]);
        setServings(null);
    };

    return (
        <aside className="filter-panel">

            <div className="filter-header">
                <h3>🎛️ Filtre</h3>
                <button className="filter-close-btn" onClick={onClose}>×</button>
            </div>

            {/* Ingrediencie */}
            <div className="filter-section">
                <h4>🥕 Moje ingrediencie</h4>

                <div className="ingredient-input-group">
                    <input
                        type="text"
                        className="ingredient-input"
                        placeholder="Pridaj ingredienciu..."
                        value={ingredientInput}
                        onChange={(e) => setIngredientInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') addIngredient();
                        }}
                    />
                    <button className="ingredient-add-btn" onClick={addIngredient}>+</button>
                </div>

                <div className="ingredient-chips">
                    {ingredients.map(ing => (
                        <div key={ing} className="ingredient-chip">
                            <span>{ing}</span>
                            <button onClick={() => removeIngredient(ing)}>×</button>
                        </div>
                    ))}
                </div>

                {ingredients.length > 0 && (
                    <p className="match-count">🎯 Hľadám recepty s týmito ingredienciami</p>
                )}
            </div>

            {/* Čas prípravy */}
            <div className="filter-section">
                <h4>⏱️ Čas prípravy</h4>

                <div className="filter-options">
                    <label className="filter-radio">
                        <input
                            type="radio"
                            name="time"
                            checked={time === 'quick'}
                            onChange={() => setTime('quick')}
                        />
                        <span>Rýchle (do 15 min)</span>
                    </label>

                    <label className="filter-radio">
                        <input
                            type="radio"
                            name="time"
                            checked={time === 'medium'}
                            onChange={() => setTime('medium')}
                        />
                        <span>Stredné (15-45 min)</span>
                    </label>

                    <label className="filter-radio">
                        <input
                            type="radio"
                            name="time"
                            checked={time === 'long'}
                            onChange={() => setTime('long')}
                        />
                        <span>Dlhé (45+ min)</span>
                    </label>
                </div>
            </div>

            {/* Narocnost */}
            <div className="filter-section">
                <h4>🔥 Náročnosť</h4>

                <div className="filter-options">
                    <label className="filter-checkbox">
                        <input
                            type="checkbox"
                            checked={difficulty.includes('easy')}
                            onChange={() => toggleDifficulty('easy')}
                        />
                        <span>Ľahká</span>
                    </label>

                    <label className="filter-checkbox">
                        <input
                            type="checkbox"
                            checked={difficulty.includes('medium')}
                            onChange={() => toggleDifficulty('medium')}
                        />
                        <span>Stredná</span>
                    </label>

                    <label className="filter-checkbox">
                        <input
                            type="checkbox"
                            checked={difficulty.includes('hard')}
                            onChange={() => toggleDifficulty('hard')}
                        />
                        <span>Pokročilá</span>
                    </label>
                </div>
            </div>

            {/* Porcie */}
            <div className="filter-section">
                <h4>👥 Porcie</h4>

                <div className="filter-options">
                    <label className="filter-radio">
                        <input
                            type="radio"
                            name="servings"
                            checked={servings === '1-2'}
                            onChange={() => setServings('1-2')}
                        />
                        <span>1-2 osoby</span>
                    </label>

                    <label className="filter-radio">
                        <input
                            type="radio"
                            name="servings"
                            checked={servings === '3-4'}
                            onChange={() => setServings('3-4')}
                        />
                        <span>3-4 osoby</span>
                    </label>

                    <label className="filter-radio">
                        <input
                            type="radio"
                            name="servings"
                            checked={servings === '5+'}
                            onChange={() => setServings('5+')}
                        />
                        <span>5+ osôb</span>
                    </label>
                </div>
            </div>

            {/* Actions */}
            <div className="filter-actions">
                <button className="filter-reset-btn" onClick={handleReset}>
                    Reset
                </button>
                <button className="filter-apply-btn" onClick={onClose}>
                    Hotovo
                </button>
            </div>

        </aside>
    );
}

export default FilterPanel;
