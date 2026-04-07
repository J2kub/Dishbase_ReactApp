/*
 * Autor: Jakub Glončák (xgloncj00)
 * Dátum: 14.12.2025
 */
// src/components/RecipeList.jsx

import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import './RecipeList.css';
import * as api from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { useDraggable } from '@dnd-kit/core';


const TAG_FAVORITE = 'Obľúbené ❤️';

// --- HELPERY ---
const generateTags = (recipe) => {
    const tags = [];
    const ings = (recipe.ingredients || []).map(i => i.toLowerCase()).join(' ');

    // Ak má recept tag Favorite v DB, zobrazíme ho
    if (recipe.tags && recipe.tags.some(t => t.label === TAG_FAVORITE)) {
        tags.push({ label: TAG_FAVORITE, class: 'tag-favorite' });
    }

    if (recipe.time && recipe.time <= 20) tags.push({ label: 'Rýchlovka ⚡', class: 'tag-rychlovka' });

    const meatKeywords = ['mäso', 'kuracie', 'hovädzie', 'bravčové', 'slanina', 'šunka', 'klobása', 'losos', 'ryba', 'tuniak'];
    const hasMeat = meatKeywords.some(keyword => ings.includes(keyword));
    if (!hasMeat) tags.push({ label: 'Vegetarián 🌱', class: 'tag-vege' });

    if (ings.includes('chilli') || ings.includes('feferónky') || ings.includes('pálivé')) tags.push({ label: 'Pikantné 🌶️', class: 'tag-pikantne' });
    if (ings.includes('cukor') || ings.includes('med') || ings.includes('čokoláda') || (recipe.name||'').toLowerCase().includes('koláč')) tags.push({ label: 'Sladké 🍰', class: 'tag-sweet' });
    if (recipe.difficulty === 'easy') tags.push({ label: 'Easy', class: 'tag-default' });

    return tags;
};

const scaleIngredient = (ingText, originalServings, newServings) => {
    if (!originalServings || !newServings || originalServings === newServings) return ingText;
    const ratio = newServings / originalServings;
    return ingText.replace(/(\d+([.,]\d+)?)/g, (match) => {
        const num = parseFloat(match.replace(',', '.'));
        if (isNaN(num)) return match;
        const result = num * ratio;
        return Number.isInteger(result) ? result : result.toFixed(1);
    });
};

const formatTime = (minutes) => {
    if (!minutes) return '0 min';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m} min`;
};

const AVAILABLE_TAGS = [
    { label: TAG_FAVORITE, class: 'tag-favorite' },
    { label: 'Rýchlovka ⚡', class: 'tag-rychlovka' },
    { label: 'Vegetarián 🌱', class: 'tag-vege' },
    { label: 'Pikantné 🌶️', class: 'tag-pikantne' },
    { label: 'Sladké 🍰', class: 'tag-sweet' },
    { label: 'Bez lepku 🚫', class: 'tag-default' },
    { label: 'Zdravé 🥗', class: 'tag-vege' },
    { label: 'Tradičné 🇸🇰', class: 'tag-default' }
];

const convertBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.readAsDataURL(file);
        fileReader.onload = () => resolve(fileReader.result);
        fileReader.onerror = (error) => reject(error);
    });
};

const validateRecipeData = (data) => {
    if (!data.name || data.name.trim().length < 2) return "Názov musí mať aspoň 2 znaky.";
    return null;
};

function DraggableRecipeCard({ recipe, children, isExpanded }) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: recipe.id, disabled: isExpanded });
    const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, opacity: isDragging ? 0.5 : 1, cursor: isDragging ? 'grabbing' : 'grab', zIndex: isDragging ? 9999 : 1 } : undefined;
    return <div ref={setNodeRef} style={style} className={`recipe-grid-item ${isExpanded ? 'expanded' : ''}`} {...listeners} {...attributes}>{children}</div>;
}

function RecipeList({ recipes, selectedBoard, onRefresh, stats, selectedIds = [], onSelectionChange }) {
    const [expandedId, setExpandedId] = useState(null);

    const [cookingRecipe, setCookingRecipe] = useState(null);
    const [currentServings, setCurrentServings] = useState(4);
    const [checkedItems, setCheckedItems] = useState(new Set());
    const [tagMenuOpenId, setTagMenuOpenId] = useState(null);

    const [editingField, setEditingField] = useState(null);
    const [editValue, setEditValue] = useState('');

    const { showToast } = useToast();

    // WAKE LOCK
    useEffect(() => {
        let wakeLock = null;
        const requestWakeLock = async () => {
            if (cookingRecipe && 'wakeLock' in navigator) {
                try { wakeLock = await navigator.wakeLock.request('screen'); } catch (err) {}
            }
        };
        if (cookingRecipe) requestWakeLock();
        return () => { if (wakeLock) wakeLock.release(); };
    }, [cookingRecipe]);

    // KEYBOARD
    const handleBulkDeleteCallback = useCallback(async () => {
        if (selectedIds.length === 0) return;
        if (!window.confirm(`Naozaj chceš zmazať ${selectedIds.length} receptov?`)) return;
        const isAll = selectedBoard?.name === 'Všetky recepty';
        try {
            await Promise.all(selectedIds.map(id => {
                return isAll ? api.deleteRecipe(id) : api.removeRecipeFromBoard(selectedBoard.id, id);
            }));
            onSelectionChange([]); onRefresh();
            showToast(`${selectedIds.length} receptov zmazaných`, 'success');
        } catch (e) { showToast('Chyba pri hromadnom mazaní', 'error'); }
    }, [selectedIds, selectedBoard, onRefresh, onSelectionChange, showToast]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                if (cookingRecipe) setCookingRecipe(null);
                else if (expandedId) setExpandedId(null);
                else if (selectedIds.length > 0) onSelectionChange([]);
            }
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
                if (selectedIds.length > 0) handleBulkDeleteCallback();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [cookingRecipe, expandedId, selectedIds, handleBulkDeleteCallback, onSelectionChange]);

    // HANDLERS
    const toggleExpand = (recipe) => {
        if (expandedId === recipe.id) {
            setExpandedId(null);
            setTagMenuOpenId(null);
        } else {
            setExpandedId(recipe.id);
            setCurrentServings(recipe.servings || 4);
            setCheckedItems(new Set());
            setTimeout(() => {
                const el = document.getElementById(`recipe-${recipe.id}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
        }
    };

    const handleBulkDelete = () => handleBulkDeleteCallback();

    const toggleSelection = (id) => {
        if (selectedIds.includes(id)) onSelectionChange(selectedIds.filter(itemId => itemId !== id));
        else onSelectionChange([...selectedIds, id]);
    };

    const toggleCheck = (itemKey) => {
        const newSet = new Set(checkedItems);
        if (newSet.has(itemKey)) newSet.delete(itemKey); else newSet.add(itemKey);
        setCheckedItems(newSet);
    };

    const openCookingMode = (recipe) => {
        setCookingRecipe(recipe);
        setCurrentServings(recipe.servings || 4);
        setCheckedItems(new Set());
    };

    // FAVORITE LOGIC
    const toggleFavorite = async (recipe) => {
        const currentTags = recipe.tags || [];
        const isFav = currentTags.some(t => t.label === TAG_FAVORITE);
        let newTags;
        if (isFav) {
            newTags = currentTags.filter(t => t.label !== TAG_FAVORITE);
        } else {
            newTags = [...currentTags, { label: TAG_FAVORITE, class: 'tag-favorite' }];
        }
        try {
            await api.updateRecipe(recipe.id, { tags: newTags });
            onRefresh();
            showToast(isFav ? 'Odstránené z obľúbených' : 'Pridané do obľúbených ❤️', 'success');
        } catch (e) { showToast('Chyba pri ukladaní', 'error'); }
    };

    const addTag = async (recipe, tagObj) => {
        const currentTags = recipe.tags || [];
        if (currentTags.length >= 4) { showToast('Maximálne 4 tagy!', 'warning'); return; }
        if (currentTags.some(t => t.label === tagObj.label)) return;
        try { await api.updateRecipe(recipe.id, { tags: [...currentTags, tagObj] }); onRefresh(); setTagMenuOpenId(null); } catch {}
    };

    const removeTag = async (recipe, tagLabel) => {
        try { await api.updateRecipe(recipe.id, { tags: (recipe.tags || []).filter(t => t.label !== tagLabel) }); onRefresh(); } catch {}
    };

    const startEdit = (recipe, field) => {
        setEditingField({ recipeId: recipe.id, field });
        if (field === 'ingredients') setEditValue(recipe.ingredients.join('\n'));
        else setEditValue(recipe[field] || '');
    };

    const updateServings = async (recipe, newServings) => {
        if (newServings < 1) return;
        try {
            await api.updateRecipe(recipe.id, { servings: newServings });
            onRefresh();
        } catch { showToast('Chyba pri zmene porcií', 'error'); }
    };

    const saveEdit = async (recipeId) => {
        if (!editingField) return;
        const { field } = editingField;
        let finalValue = editValue;
        if (field === 'name') { if (!editValue || editValue.trim() === '') finalValue = 'Bez názvu'; }
        if (field === 'time' && (isNaN(editValue) || Number(editValue) < 0)) { showToast("Čas musí byť kladné číslo!", 'warning'); return; }
        if (field === 'servings' && (isNaN(editValue) || Number(editValue) < 1)) { showToast("Počet porcií musí byť aspoň 1!", 'warning'); return; }

        let updateData = {};
        if (field === 'ingredients') {
            updateData.ingredients = finalValue.split(/[,\n]+/).map(i => i.trim()).filter(i => i);
        } else {
            updateData[field] = finalValue;
        }

        try {
            await api.updateRecipe(recipeId, updateData);
            setEditingField(null); onRefresh(); showToast('Uložené', 'success');
        } catch { showToast('Chyba pri ukladaní', 'error'); }
    };

    const handleImageUploadEdit = async (e, recipeId) => {
        const file = e.target.files[0];
        if (file) {
            const base64 = await convertBase64(file);
            try {
                await api.updateRecipe(recipeId, { photoUrl: base64 });
                setEditingField(null); onRefresh(); showToast('Fotka zmenená', 'success');
            } catch { showToast('Chyba pri nahrávaní', 'error'); }
        }
    };

    const handleDelete = async (recipe) => {
        const isAll = selectedBoard?.name === 'Všetky recepty';
        const backup = { ...recipe }; const backupBoard = selectedBoard?.id;
        try {
            if (isAll) await api.deleteRecipe(recipe.id); else await api.removeRecipeFromBoard(selectedBoard.id, recipe.id);
            onRefresh();
            showToast('Zmazané', 'success', { label: 'Späť ↩', onClick: async () => {
                    try { if (isAll) await api.createRecipe(backup); else await api.addRecipeToBoard(backupBoard, recipe.id); onRefresh(); } catch{}
                }});
        } catch { showToast('Chyba', 'error'); }
    };

    const handleCreateImmediate = async () => {
        try {
            const newRecipeData = { name: 'Nový recept', ingredients: [], instructions: '', time: 0, difficulty: 'medium', servings: 4, tags: [], photoUrl: '' };
            const r = await api.createRecipe(newRecipeData);
            if (selectedBoard && selectedBoard.name !== 'Všetky recepty') await api.addRecipeToBoard(selectedBoard.id, r.id);
            await api.addRecipeToBoard(1, r.id);
            onRefresh();
            showToast('Recept vytvorený', 'success');
            setTimeout(() => toggleExpand(r), 300);
        } catch (err) { console.error(err); showToast('Chyba pri vytváraní', 'error'); }
    };

    return (
        <main className={`recipes-main ${selectedIds.length > 0 ? 'selection-mode' : ''}`}>

            <div className="recipes-header">
                <div>
                    <h2>{selectedBoard?.name || 'Recepty'}</h2>
                    {stats && (
                        <div className="board-stats">
                            <span className="stat-item">⏱️ Spolu: <b>{formatTime(stats.totalTime)}</b></span>
                            <span className="stat-item">🔥 Priemer: <b>{stats.avgDiffLabel}</b></span>
                        </div>
                    )}
                </div>
                <span className="recipe-count">{recipes.length} receptov</span>
            </div>

            <div className="recipes-grid">
                {recipes.length === 0 && (
                    <div className="empty-state" style={{border: '3px dashed var(--border-light)', background: 'rgba(0,0,0,0.02)'}}>
                        <span className="empty-icon" style={{filter: 'grayscale(1)', opacity: 0.3}}>📥</span>
                        <h3 style={{color: 'var(--text-secondary)'}}>Táto nástenka je prázdna</h3>
                        <p>Presuň sem recept myšou alebo klikni na + pre vytvorenie.</p>
                    </div>
                )}

                {recipes.map(recipe => {
                    const isExp = expandedId === recipe.id;
                    const tags = recipe.tags && recipe.tags.length > 0 ? recipe.tags : generateTags(recipe);
                    const isSelected = selectedIds.includes(recipe.id);
                    const isFav = recipe.tags && recipe.tags.some(t => t.label === TAG_FAVORITE);

                    return (
                        <DraggableRecipeCard key={recipe.id} recipe={recipe} isExpanded={isExp}>
                            <div
                                id={`recipe-${recipe.id}`}
                                className={`recipe-card ${isExp ? 'expanded' : ''} ${isSelected ? 'selected' : ''}`}
                                onClick={() => { if (selectedIds.length > 0) toggleSelection(recipe.id); }}
                            >
                                {!isExp && (
                                    <div
                                        className={`recipe-card-bg ${!recipe.photoUrl ? 'no-photo' : ''}`}
                                        style={recipe.photoUrl ? { backgroundImage: `url(${recipe.photoUrl})` } : {}}
                                    ></div>
                                )}

                                <div
                                    className={`selection-checkbox ${isSelected || selectedIds.length > 0 ? 'active' : ''}`}
                                    onClick={(e) => { e.stopPropagation(); toggleSelection(recipe.id); }}
                                >
                                    {isSelected && <span className="checkmark">✓</span>}
                                </div>

                                <div className="recipe-card-header" onClick={(e) => {
                                    if (selectedIds.length > 0) { e.stopPropagation(); toggleSelection(recipe.id); }
                                    else { toggleExpand(recipe); }
                                }}>
                                    {editingField?.recipeId === recipe.id && editingField.field === 'name' ?
                                        <input
                                            className="recipe-edit-input"
                                            value={editValue}
                                            onChange={e=>setEditValue(e.target.value)}
                                            onBlur={()=>saveEdit(recipe.id)}
                                            onKeyDown={e => e.key === 'Enter' && saveEdit(recipe.id)}
                                            autoFocus
                                            onClick={e=>e.stopPropagation()}
                                        />
                                        : <h3 className="recipe-name" onDoubleClick={e=>{e.stopPropagation(); startEdit(recipe,'name')}}>{recipe.name}</h3>}

                                    <div className="header-actions-row" onClick={e => e.stopPropagation()}>
                                        <button className="recipe-icon-btn" title="Zdieľať" onClick={(e) => {
                                            e.stopPropagation();
                                            const text = `🍽️ *${recipe.name}*\n\n⏱️ ${recipe.time} min | 🔥 ${recipe.difficulty}\n\n🛒 *Ingrediencie:*\n${recipe.ingredients.join('\n')}\n\nPostup nájdeš v appke DishBase!`;
                                            navigator.clipboard.writeText(text); showToast('Skopírované!', 'success');
                                        }}>📤</button>

                                        <button
                                            className={`recipe-icon-btn btn-fav ${isFav ? 'active' : ''}`}
                                            title={isFav ? "Odobrať z obľúbených" : "Pridať do obľúbených"}
                                            onClick={(e) => { e.stopPropagation(); toggleFavorite(recipe); }}
                                        >
                                            {isFav ? '❤️' : '🤍'}
                                        </button>

                                        <button className="recipe-icon-btn" title="Zmazať" onClick={e=>{e.stopPropagation(); handleDelete(recipe)}}>🗑️</button>
                                    </div>
                                </div>

                                <div className="recipe-tags-container">
                                    {tags.map((t, i) => (
                                        <div key={i} className={`recipe-tag ${t.class}`}>
                                            {t.label}
                                            <button className="tag-remove-btn" onClick={(e) => { e.stopPropagation(); removeTag(recipe, t.label); }}>×</button>
                                        </div>
                                    ))}
                                    {isExp && tags.length < 4 && (
                                        <div className="add-tag-wrapper">
                                            <button className="add-tag-btn" onClick={(e) => { e.stopPropagation(); setTagMenuOpenId(tagMenuOpenId === recipe.id ? null : recipe.id); }}>+ Tag</button>
                                            {tagMenuOpenId === recipe.id && (
                                                <div className="tag-dropdown">
                                                    {AVAILABLE_TAGS.map((tagOpt, idx) => (
                                                        <div key={idx} className="tag-option" onClick={(e) => { e.stopPropagation(); addTag(recipe, tagOpt); }}>
                                                            <span className={`recipe-tag ${tagOpt.class}`}>{tagOpt.label}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="recipe-meta">
                                    <div className="meta-group">
                                        {editingField?.recipeId === recipe.id && editingField.field === 'time' ? (
                                            <input type="number" className="recipe-edit-input" style={{width: '60px', padding: '2px'}} value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={() => saveEdit(recipe.id)} autoFocus onClick={e => e.stopPropagation()} />
                                        ) : <span title="Dvojklik pre zmenu" onDoubleClick={(e) => {e.stopPropagation(); startEdit(recipe, 'time')}} style={{cursor: 'pointer'}}>⏱️ {recipe.time || '?'} min</span>}
                                    </div>

                                    <div className="meta-group">
                                        {editingField?.recipeId === recipe.id && editingField.field === 'difficulty' ? (
                                            <select className="recipe-edit-input" style={{width: 'auto', padding: '2px'}} value={editValue} onChange={e => setEditValue(e.target.value)} onBlur={() => saveEdit(recipe.id)} autoFocus onClick={e => e.stopPropagation()}>
                                                <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                                            </select>
                                        ) : <span title="Dvojklik pre zmenu" onDoubleClick={(e) => {e.stopPropagation(); startEdit(recipe, 'difficulty')}} style={{cursor: 'pointer'}}>🔥 {recipe.difficulty}</span>}
                                    </div>

                                    <div className="meta-group" onClick={e => e.stopPropagation()}>
                                        <button className="meta-servings-btn" onClick={() => updateServings(recipe, recipe.servings - 1)}>-</button>
                                        <span title="Počet porcií" style={{cursor: 'default', minWidth:'30px', textAlign:'center'}}>👥 {recipe.servings}</span>
                                        <button className="meta-servings-btn" onClick={() => updateServings(recipe, recipe.servings + 1)}>+</button>
                                    </div>
                                </div>

                                {isExp && (
                                    <div className="recipe-expanded">
                                        <div className="recipe-left-column">
                                            {editingField?.recipeId === recipe.id && editingField.field === 'photoUrl' ? (
                                                <div style={{display:'flex', flexDirection:'column', gap:'8px', padding:'10px', border:'1px solid var(--primary-orange)', borderRadius:'8px', background:'rgba(255,255,255,0.8)'}}>
                                                    <strong style={{fontSize:'12px'}}>Nahrať súbor:</strong>
                                                    <input type="file" accept="image/*" onChange={(e) => handleImageUploadEdit(e, recipe.id)} className="recipe-edit-input" />
                                                    <strong style={{fontSize:'12px'}}>Alebo URL:</strong>
                                                    <input className="recipe-edit-input" placeholder="https://..." value={editValue} onChange={e=>setEditValue(e.target.value)} onKeyDown={(e) => { if(e.key === 'Enter') saveEdit(recipe.id); }} autoFocus />
                                                    <div style={{display:'flex', gap:'4px'}}>
                                                        <button onClick={() => saveEdit(recipe.id)} style={{flex:1, border:'none', background:'var(--success)', color:'white', borderRadius:'4px', cursor:'pointer', padding:'4px'}}>✓ Uložiť URL</button>
                                                        <button onClick={() => setEditingField(null)} style={{flex:1, border:'none', background:'var(--text-secondary)', color:'white', borderRadius:'4px', cursor:'pointer', padding:'4px'}}>✕ Zrušiť</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <img
                                                    src={recipe.photoUrl || 'https://placehold.co/600x400/FF6B35/FFFFFF?text=Dvojklik+pre+fotku'}
                                                    onError={e=>{e.target.onerror=null;e.target.src='https://placehold.co/600x400/E0E0E0/999999?text=Bez+fotky'}}
                                                    className="recipe-photo"
                                                    title="Dvojklik pre nahranie fotky"
                                                    onDoubleClick={(e)=>{e.stopPropagation(); startEdit(recipe, 'photoUrl')}}
                                                    alt=""
                                                />
                                            )}

                                            <div className="recipe-ingredients-scroll" onDoubleClick={(e) => {e.stopPropagation(); startEdit(recipe, 'ingredients')}} title="Dvojklik pre úpravu">
                                                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center', marginBottom:'10px'}}>
                                                    <h4>Ingrediencie</h4>
                                                    <button style={{background:'none',border:'none',cursor:'pointer'}} title="Skopírovať" onClick={(e)=>{ e.stopPropagation();
                                                        const text = recipe.ingredients.map(ing => scaleIngredient(ing, recipe.servings, currentServings)).join('\n');
                                                        navigator.clipboard.writeText(`🛒 Nákup na ${recipe.name}:\n${text}`);
                                                        showToast('Skopírované!', 'success');
                                                    }}>📋</button>
                                                </div>
                                                {editingField?.recipeId === recipe.id && editingField.field === 'ingredients' ? (
                                                    <textarea
                                                        className="recipe-edit-input"
                                                        value={editValue}
                                                        onChange={e=>setEditValue(e.target.value)}
                                                        onBlur={()=>saveEdit(recipe.id)}
                                                        autoFocus
                                                        style={{height:'200px'}}
                                                        onClick={e=>e.stopPropagation()}
                                                    />
                                                ) : (
                                                    <>
                                                        <div className="servings-control" style={{marginBottom:'10px'}}>
                                                            <span>Porcie: </span>
                                                            <button className="servings-btn" onClick={(e)=>{e.stopPropagation(); setCurrentServings(Math.max(1, currentServings-1))}}>-</button>
                                                            <span style={{fontWeight:'bold', minWidth:'20px', textAlign:'center'}}>{currentServings}</span>
                                                            <button className="servings-btn" onClick={(e)=>{e.stopPropagation(); setCurrentServings(currentServings+1)}}>+</button>
                                                        </div>
                                                        <ul>
                                                            {recipe.ingredients.map((ing, i) => (
                                                                <li key={i} style={{textDecoration: checkedItems.has(`preview-ing-${i}`) ? 'line-through' : 'none', cursor:'pointer', opacity: checkedItems.has(`preview-ing-${i}`) ? 0.5 : 1}} onClick={(e)=>{e.stopPropagation(); toggleCheck(`preview-ing-${i}`)}}>
                                                                    {scaleIngredient(ing, recipe.servings, currentServings)}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        <div className="recipe-right-column">
                                            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                                                <h4>Postup</h4>
                                                <button onClick={(e) => { e.stopPropagation(); openCookingMode(recipe); }} style={{background:'var(--primary-orange)',color:'white',border:'none',padding:'6px 12px',borderRadius:'6px',cursor:'pointer',fontWeight:'bold'}}>🔪 Varenie</button>
                                            </div>
                                            <div className="recipe-instructions-scroll" onDoubleClick={(e)=>{e.stopPropagation(); startEdit(recipe,'instructions')}} title="Dvojklik pre úpravu">
                                                {editingField?.recipeId === recipe.id && editingField.field === 'instructions' ? (
                                                    <textarea
                                                        className="recipe-edit-input"
                                                        value={editValue}
                                                        onChange={e=>setEditValue(e.target.value)}
                                                        onBlur={()=>saveEdit(recipe.id)}
                                                        autoFocus
                                                        style={{height:'100%'}}
                                                        onClick={e=>e.stopPropagation()}
                                                    />
                                                ) : (
                                                    <p>{recipe.instructions || "Žiadny postup (dvojklik pre úpravu)"}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </DraggableRecipeCard>
                    );
                })}

                <button className="recipe-add-card" onClick={handleCreateImmediate}>
                    <span className="add-icon">+</span>
                </button>
            </div>

            {selectedIds.length > 0 && (
                <div className="bulk-action-bar">
                    <span className="bulk-count">{selectedIds.length} vybrané</span>
                    <div style={{display:'flex', gap:'8px', alignItems:'center'}}>
                        <button className="bulk-btn delete" onClick={handleBulkDelete}>Zmazať vybrané</button>
                        <button className="bulk-btn cancel" onClick={() => onSelectionChange([])}>Zrušiť</button>
                    </div>
                </div>
            )}

            {cookingRecipe && createPortal(
                <div className="cooking-mode-overlay">
                    <div className="cooking-header">
                        <div className="cooking-title">👨‍🍳 Varíme: {cookingRecipe.name}</div>
                        <button className="cooking-close-btn" onClick={() => setCookingRecipe(null)}>Ukončiť ✕</button>
                    </div>
                    <div className="cooking-content">
                        <div className="cooking-ingreds">
                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                <h3>Ingrediencie ({currentServings} porcií)</h3>
                                <div className="servings-control">
                                    <button className="servings-btn" onClick={()=>setCurrentServings(Math.max(1, currentServings-1))}>-</button>
                                    <span style={{fontWeight:'bold', padding:'0 8px'}}>{currentServings}</span>
                                    <button className="servings-btn" onClick={()=>setCurrentServings(currentServings+1)}>+</button>
                                </div>
                            </div>
                            {(cookingRecipe.ingredients || []).map((ing, i) => (
                                <div key={i} className={`checklist-item ${checkedItems.has(`ing-${i}`) ? 'checked' : ''}`} onClick={() => toggleCheck(`ing-${i}`)}>
                                    <div className="checkbox-circle"></div>
                                    <span>{scaleIngredient(ing, cookingRecipe.servings || 4, currentServings)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="cooking-steps">
                            <h3>Postup</h3>
                            {(cookingRecipe.instructions || '').split('\n').map((step, i) => step.trim() && (
                                <div key={i} className={`checklist-item ${checkedItems.has(`step-${i}`) ? 'checked' : ''}`} onClick={() => toggleCheck(`step-${i}`)}>
                                    <div className="checkbox-circle"></div>
                                    <span>{step}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </main>
    );
}

export default RecipeList;