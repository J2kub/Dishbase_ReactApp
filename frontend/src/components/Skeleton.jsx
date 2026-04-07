/*
 * Autor: Jakub Glončák (xgloncj00)
 * Dátum: 14.12.2025
 */
// src/components/Skeleton.jsx

import './Skeleton.css';

export function SkeletonCard() {
    return (
        <div className="skeleton-card">
            <div className="skeleton-header">
                <div className="skeleton-title"></div>
            </div>
            <div className="skeleton-meta">
                <div className="skeleton-text short"></div>
                <div className="skeleton-text short"></div>
            </div>
        </div>
    );
}

export function SkeletonBoard() {
    return (
        <div className="skeleton-board">
            <div className="skeleton-text"></div>
        </div>
    );
}
