/*
 * Autor: Jakub Gloncak (xgloncj00)
 * Dátum: 14.12.2025
 */
// src/components/Header.jsx

import { useState, useEffect } from 'react';
import './Header.css';

const QUICK_FILTERS = [
    { id: 'oblubene', label: 'Obľúbené ❤️' },
    { id: 'tradicne', label: 'Tradičné 🇸🇰' },
    { id: 'vege', label: 'Vegetarián 🌱' },
    { id: 'rychlovka', label: 'Rýchlovka ⚡' },
    { id: 'pikantne', label: 'Pikantné 🌶️' },
    { id: 'sladke', label: 'Sladké 🍰' },
    { id: 'bezlepku', label: 'Bez lepku 🚫' },
    { id: 'zdrave', label: 'Zdravé 🥗' }
];

function Header({
                    filterMode,
                    onToggleFilter,
                    onSearch,
                    searchQuery: propSearchQuery, // Prijímame query z props (ak existuje)
                    darkMode,
                    onToggleTheme,
                    activeTags,
                    onTagToggle,
                    dailyTip
                }) {
    const [searchQuery, setSearchQuery] = useState('');

    // Synchronizácia lokálneho search s tým z props (ak ho nastaví Tip na dnes)
    useEffect(() => {
        if (propSearchQuery !== undefined && propSearchQuery !== searchQuery) {
            setSearchQuery(propSearchQuery);
        }
    }, [propSearchQuery]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (onSearch) onSearch(searchQuery);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery, onSearch]);

    return (
        <header className="header">
            <div className="header-content">
                {/* Horný riadok (Logo, Search, Tip, Actions) */}
                <div className="header-top-row">
                    <div className="logo">
                        <span className="logo-icon">🍽️</span>
                        <span className="logo-text">DishBase</span>
                    </div>

                    <div className="search-container">
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Hľadaj recept..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <span className="search-icon">🔍</span>
                    </div>

                    {/* ✨ TIP NA DNES */}
                    {dailyTip && (
                        <div
                            className="daily-tip-container"
                            onClick={() => setSearchQuery(dailyTip.name)}
                            title="Klikni pre zobrazenie receptu"
                        >
                            <span className="tip-badge">💡 Tip na dnes</span>
                            <span className="tip-text">{dailyTip.name}</span>
                        </div>
                    )}

                    <div className="header-actions">
                        <button className="theme-toggle-btn" onClick={onToggleTheme} title="Prepnúť tému">
                            {darkMode ? '☀️' : '🌙'}
                        </button>
                        <button className={`filter-toggle ${filterMode ? 'active' : ''}`} onClick={onToggleFilter}>
                            <span className="filter-icon">🎛️</span>
                        </button>
                    </div>
                </div>

                {/* Spodný riadok (Rýchle filtre) */}
                <div className="quick-filters">
                    {QUICK_FILTERS.map(tag => (
                        <div
                            key={tag.id}
                            className={`filter-chip ${activeTags.includes(tag.label) ? 'active' : ''}`}
                            onClick={() => onTagToggle(tag.label)}
                        >
                            {tag.label}
                        </div>
                    ))}
                </div>
            </div>
        </header>
    );
}

export default Header;