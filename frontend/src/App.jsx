/*
 * Autor: Jakub Glončák (xgloncj00)
 * Dátum: 14.12.2025
 */
// src/App.jsx

import { useState, useEffect, useMemo } from 'react';
import './App.css';
import Header from './components/Header';
import BoardList from './components/BoardList';
import RecipeList from './components/RecipeList';
import FilterPanel from './components/FilterPanel';
import * as api from './services/api';
import { useToast } from './contexts/ToastContext';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragOverlay } from '@dnd-kit/core';

// --- HELPER PRE FILTROVANIE TAGOV ---
const getRecipeTags = (recipe) => {
    const tags = [];
    if (recipe.tags && recipe.tags.length > 0) {
        recipe.tags.forEach(t => tags.push(t.label));
    }
    const ings = (recipe.ingredients || []).map(i => i.toLowerCase()).join(' ');
    const name = (recipe.name || '').toLowerCase();

    // ⚠️ AUTOMATICKÉ TAGY (zhodné s RecipeList)
    if (recipe.time && recipe.time <= 20) tags.push('Rýchlovka ⚡');

    const meatKeywords = ['mäso', 'kuracie', 'hovädzie', 'bravčové', 'slanina', 'šunka', 'klobása', 'losos', 'ryba', 'tuniak'];
    const hasMeat = meatKeywords.some(keyword => ings.includes(keyword));
    if (!hasMeat) tags.push('Vegetarián 🌱');

    if (ings.includes('chilli') || ings.includes('feferónky') || ings.includes('pálivé')) tags.push('Pikantné 🌶️');
    if (ings.includes('cukor') || ings.includes('med') || ings.includes('čokoláda') || name.includes('koláč') || name.includes('torta')) tags.push('Sladké 🍰');
    if (recipe.difficulty === 'easy') tags.push('Easy');

    if (ings.includes('bez lepku')) tags.push('Bez lepku 🚫');
    if (ings.includes('zdrav')) tags.push('Zdravé 🥗');

    return tags;
};

function App() {
    const [boards, setBoards] = useState([]);
    const [allRecipes, setAllRecipes] = useState([]);
    const [displayedRecipes, setDisplayedRecipes] = useState([]);

    const [selectedBoard, setSelectedBoard] = useState(null);
    const [filterMode, setFilterMode] = useState(false);
    const [loading, setLoading] = useState(true);
    const [activeRecipe, setActiveRecipe] = useState(null);

    // ✨ TIP NA DNES
    const [dailyTip, setDailyTip] = useState(null);

    // ✨ MULTI-SELECT STATE
    const [selectedRecipeIds, setSelectedRecipeIds] = useState([]);

    const [searchQuery, setSearchQuery] = useState('');
    const [activeTags, setActiveTags] = useState([]);
    const [advancedFilters, setAdvancedFilters] = useState({});
    const [sortOption, setSortOption] = useState('newest');

    const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
    const { showToast } = useToast();

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
    );

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            await refreshBoards();
            const b = await api.getAllBoards();
            if (b.length > 0) handleBoardSelect(b[0]);

            // ✨ Vyberieme Tip na dnes (iba raz pri štarte)
            const all = await api.getAllRecipes();
            if (all.length > 0) {
                // Jednoduchý náhodný výber.
                // Ak by si chcel striktne 24h, musel by si ukladať ID a dátum do localStorage.
                const randomRecipe = all[Math.floor(Math.random() * all.length)];
                setDailyTip(randomRecipe);
            }

        } catch (error) {
            console.error(error);
            showToast('Nepodarilo sa načítať dáta', 'error');
        } finally {
            setLoading(false);
        }
    };

    const refreshBoards = async () => {
        const data = await api.getAllBoards();
        setBoards(data);
    };

    const handleBoardSelect = async (board) => {
        setSelectedBoard(board);
        setLoading(true);
        setSelectedRecipeIds([]);
        try {
            let recipes;
            if (board.name === 'Všetky recepty') {
                recipes = await api.getAllRecipes();
            } else {
                recipes = await api.getRecipesForBoard(board.id);
            }
            setAllRecipes(recipes);
        } catch (error) {
            console.error(error);
            showToast('Chyba pri načítaní receptov', 'error');
        } finally {
            setLoading(false);
        }
    };

    const refreshRecipes = async () => {
        if (selectedBoard) {
            await handleBoardSelect(selectedBoard);
            await refreshBoards();
        }
    };

    // --- FILTROVANIE ---
    useEffect(() => {
        let result = [...allRecipes];

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(r =>
                r.name.toLowerCase().includes(q) ||
                r.ingredients.some(i => i.toLowerCase().includes(q))
            );
        }

        if (activeTags.length > 0) {
            result = result.filter(r => {
                const rTags = getRecipeTags(r);
                return activeTags.every(tagLabel => rTags.includes(tagLabel));
            });
        }

        if (advancedFilters.ingredients) {
            result = result.filter(r =>
                advancedFilters.ingredients.every(ing =>
                    r.ingredients.some(rIng => rIng.toLowerCase().includes(ing.toLowerCase()))
                )
            );
        }
        if (advancedFilters.time) {
            if (advancedFilters.time === 'quick') result = result.filter(r => r.time <= 15);
            if (advancedFilters.time === 'medium') result = result.filter(r => r.time > 15 && r.time <= 45);
            if (advancedFilters.time === 'long') result = result.filter(r => r.time > 45);
        }
        if (advancedFilters.difficulty) {
            result = result.filter(r => advancedFilters.difficulty.includes(r.difficulty));
        }
        if (advancedFilters.servings) {
            if (advancedFilters.servings === '1-2') result = result.filter(r => r.servings <= 2);
            if (advancedFilters.servings === '3-4') result = result.filter(r => r.servings >= 3 && r.servings <= 4);
            if (advancedFilters.servings === '5+') result = result.filter(r => r.servings >= 5);
        }

        result.sort((a, b) => {
            if (sortOption === 'newest') return b.id - a.id;
            if (sortOption === 'oldest') return a.id - b.id;
            if (sortOption === 'timeAsc') return (a.time || 0) - (b.time || 0);
            if (sortOption === 'timeDesc') return (b.time || 0) - (a.time || 0);
            if (sortOption === 'az') return a.name.localeCompare(b.name);
            if (sortOption === 'za') return b.name.localeCompare(a.name);
            return 0;
        });

        setDisplayedRecipes(result);
    }, [allRecipes, searchQuery, activeTags, advancedFilters, sortOption]);

    // ✨ VÝPOČET ŠTATISTÍK
    const boardStats = useMemo(() => {
        if (!displayedRecipes.length) return null;

        const totalTime = displayedRecipes.reduce((sum, r) => sum + (parseInt(r.time) || 0), 0);

        const diffMap = { 'easy': 1, 'medium': 2, 'hard': 3 };
        const totalDiff = displayedRecipes.reduce((sum, r) => sum + (diffMap[r.difficulty] || 2), 0);
        const avgDiffVal = totalDiff / displayedRecipes.length;

        let avgDiffLabel = 'Stredná';
        if (avgDiffVal < 1.5) avgDiffLabel = 'Ľahká';
        if (avgDiffVal > 2.5) avgDiffLabel = 'Ťažká';

        return { totalTime, avgDiffLabel };
    }, [displayedRecipes]);


    // --- HROMADNÝ DRAG & DROP ---
    const handleDragStart = (event) => {
        const recipe = displayedRecipes.find(r => r.id === event.active.id);
        setActiveRecipe(recipe);
    };

    const handleDragEnd = async (event) => {
        const { active, over } = event;
        setActiveRecipe(null);
        if (!over) return;

        const targetBoardId = over.id;

        const itemsToMoveIds = selectedRecipeIds.includes(active.id)
            ? selectedRecipeIds
            : [active.id];

        try {
            await Promise.all(itemsToMoveIds.map(recipeId =>
                api.addRecipeToBoard(targetBoardId, recipeId)
            ));

            showToast(
                itemsToMoveIds.length > 1
                    ? `Presunutých ${itemsToMoveIds.length} receptov`
                    : 'Recept presunutý',
                'success'
            );

            setSelectedRecipeIds([]); // Reset
            await refreshBoards();
        } catch (error) {
            console.error(error);
            showToast('Chyba pri presune', 'error');
        }
    };

    const toggleTheme = () => {
        const newTheme = !darkMode;
        setDarkMode(newTheme);
        localStorage.setItem('theme', newTheme ? 'dark' : 'light');
        if (newTheme) document.body.classList.add('dark-mode');
        else document.body.classList.remove('dark-mode');
    };

    useEffect(() => {
        if (darkMode) document.body.classList.add('dark-mode');
    }, [darkMode]);

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className={`app-container ${loading ? 'loading' : ''}`}>
                <Header
                    filterMode={filterMode}
                    onToggleFilter={() => setFilterMode(!filterMode)}
                    onSearch={setSearchQuery} // Funkcia na nastavenie search query
                    searchQuery={searchQuery} // Aktuálna hodnota (pre Tip na dnes)
                    darkMode={darkMode}
                    onToggleTheme={toggleTheme}
                    activeTags={activeTags}
                    onTagToggle={(tag) => {
                        setActiveTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
                    }}
                    sortOption={sortOption}
                    onSortChange={setSortOption}
                    dailyTip={dailyTip} // ✨ Posielame Tip na dnes
                />

                <div className={`main-layout ${filterMode ? 'filter-active' : ''}`}>
                    <BoardList
                        boards={boards}
                        selectedBoard={selectedBoard}
                        onSelectBoard={handleBoardSelect}
                        onRefresh={refreshBoards}
                    />

                    <RecipeList
                        recipes={displayedRecipes}
                        selectedBoard={selectedBoard}
                        onRefresh={refreshRecipes}
                        stats={boardStats}
                        selectedIds={selectedRecipeIds}
                        onSelectionChange={setSelectedRecipeIds}
                    />

                    {filterMode && (
                        <FilterPanel
                            onFilterChange={setAdvancedFilters}
                            onClose={() => setFilterMode(false)}
                        />
                    )}
                </div>

                <DragOverlay>
                    {activeRecipe ? (
                        <div className="recipe-drag-overlay">
                            <span className="drag-icon">🍽️</span>
                            {selectedRecipeIds.includes(activeRecipe.id) && selectedRecipeIds.length > 1 ? (
                                <span className="drag-name" style={{fontWeight:'bold'}}>
                                    Presúvam {selectedRecipeIds.length} receptov...
                                </span>
                            ) : (
                                <span className="drag-name">{activeRecipe.name}</span>
                            )}
                        </div>
                    ) : null}
                </DragOverlay>
            </div>
        </DndContext>
    );
}

export default App;