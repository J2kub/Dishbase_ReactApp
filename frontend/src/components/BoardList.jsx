/**
 * Autor: Jakub Gloncak (xgloncj00)
 * Dátum: 14.12.2025
 */
// src/components/BoardList.jsx

import { useState, useEffect } from 'react';
import './BoardList.css';
import * as api from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { useDroppable } from '@dnd-kit/core';

function DroppableBoardItem({ board, children }) {
    const { setNodeRef, isOver } = useDroppable({ id: board.id });
    return <div ref={setNodeRef} className={isOver ? 'board-drop-active' : ''}>{children}</div>;
}

function BoardList({ boards, selectedBoard, onSelectBoard, onRefresh }) {
    // Odstránili sme state "isAdding" a "newBoardName", lebo už vytvárame hned
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [boardImages, setBoardImages] = useState({});

    const { showToast } = useToast();

    // Nacitanie obrazkov
    useEffect(() => {
        const fetchImages = async () => {
            const images = {};
            for (const board of boards) {
                if (board.name === 'Všetky recepty') {
                    images[board.id] = 'https://images.unsplash.com/photo-1543353071-873f17a7a088?w=150';
                    continue;
                }
                try {
                    const recipes = await api.getRecipesForBoard(board.id);
                    if (recipes && recipes.length > 0 && recipes[0].photoUrl) {
                        images[board.id] = recipes[0].photoUrl;
                    }
                } catch (e) {
                    console.error("Failed to fetch image for board", board.name);
                }
            }
            setBoardImages(images);
        };
        if (boards.length > 0) fetchImages();
    }, [boards]);

    // --- 1. okamzite vytvorenie ---
    const handleCreateImmediate = async () => {
        try {
            // vytvorime nastenkus  defaultynm nazvom
            const defaultName = "Nová nástenka";
            const newBoard = await api.createBoard({ name: defaultName, description: '' });

            // Refreshneme dáta
            await onRefresh();

            // Okamzite ju prepneme do rerimu editacie, aby si ju mohol premenovat
            setEditingId(newBoard.id);
            setEditName(defaultName);

            // Scrollneme na spodok
            const list = document.querySelector('.boards-list');
            if(list) list.scrollTop = list.scrollHeight;

        } catch { showToast('Chyba pri vytváraní', 'error'); }
    };

    const handleSaveEdit = async (boardId) => {
        if (!editName.trim()) {
            // Ak vymaze nazov uplne tak vratime default nazov
            setEditName('Nová nástenka');
            return;
        }
        try {
            await api.updateBoard(boardId, { name: editName });
            setEditingId(null);
            onRefresh();
        } catch { showToast('Chyba pri ukladaní', 'error'); }
    };

    // --- 2. MAZANIE S UNDO ---
    const handleDelete = async (board) => {
        if (board.name === 'Všetky recepty') return;

        // Ulozime si dáta pre Undo
        const backupBoard = { ...board };

        try {
            // 1. Zmazať hned
            await api.deleteBoard(board.id);
            onRefresh();

            // 2. ak bola vybrata tato nsatenka tak sa prepne na vsetky
            if (selectedBoard?.id === board.id) {
                // Najdi ID pre Vsetky recepty
                const allBoard = boards.find(b => b.name === 'Všetky recepty');
                if (allBoard) onSelectBoard(allBoard);
            }

            // 3. Toast s Undo tlačidlom
            showToast('Nástenka zmazaná', 'success', {
                label: 'Vrátiť späť ↩',
                onClick: async () => {
                    try {
                        // Vytvoríme nástenku znova
                        await api.createBoard({ name: backupBoard.name, description: backupBoard.description });
                        onRefresh();
                        showToast('Nástenka obnovená', 'info');
                    } catch {
                        showToast('Chyba pri obnove', 'error');
                    }
                }
            });

        } catch { showToast('Chyba pri mazaní', 'error'); }
    };

    return (
        <aside className="boards-sidebar">
            <div className="boards-header">
                <h2>KNIŽNICA</h2>
            </div>

            <div className="boards-list">
                {boards.map(board => {
                    const isActive = selectedBoard?.id === board.id;
                    const imageUrl = boardImages[board.id];
                    const isEditing = editingId === board.id;

                    return (
                        <DroppableBoardItem key={board.id} board={board}>
                            <div
                                className={`board-item ${isActive ? 'active' : ''}`}
                                onClick={() => !isEditing && onSelectBoard(board)}
                                onDoubleClick={() => { if(board.name !== 'Všetky recepty') { setEditingId(board.id); setEditName(board.name); } }}
                            >
                                {/* IMAGE BUBBLE */}
                                <div className="board-icon-bubble">
                                    {imageUrl ? (
                                        <img src={imageUrl} alt="" className="board-icon-img" />
                                    ) : (
                                        <span>{board.name.charAt(0)}</span>
                                    )}
                                </div>

                                {isEditing ? (
                                    <input
                                        className="board-edit-input"
                                        value={editName}
                                        onChange={e => setEditName(e.target.value)}
                                        onBlur={() => handleSaveEdit(board.id)}
                                        onKeyDown={e => e.key === 'Enter' && handleSaveEdit(board.id)}
                                        autoFocus
                                        onClick={e => e.stopPropagation()}
                                        onFocus={e => e.target.select()} // Vyberie cely text pre rychle prepisanie
                                    />
                                ) : (
                                    <>
                                        <span className="board-name">{board.name}</span>
                                        <span className="board-count">{board.recipeCount || 0}</span>
                                    </>
                                )}

                                {board.name !== 'Všetky recepty' && !isEditing && (
                                    <button className="board-delete-btn" onClick={e => { e.stopPropagation(); handleDelete(board); }}>×</button>
                                )}
                            </div>
                        </DroppableBoardItem>
                    );
                })}

                {/* Tlacidlo teraz vola priamo vytvorenie, ziadny input field */}
                <button className="board-add-btn" onClick={handleCreateImmediate}>+ Nová nástenka</button>
            </div>
        </aside>
    );
}

export default BoardList;