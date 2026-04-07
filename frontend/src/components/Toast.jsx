/*
 * Autor: Jakub Glončák (xgloncj00)
 * Dátum: 14.12.2025
 */
// src/components/Toast.jsx

import { useEffect } from 'react';
import './Toast.css';

function Toast({ message, type = 'info', duration = 4000, onClose, action }) {
    useEffect(() => {
        const time = action ? 6000 : duration;
        const timer = setTimeout(() => {
            onClose();
        }, time);
        return () => clearTimeout(timer);
    }, [duration, onClose, action]);

    const icons = {
        success: '✓',
        error: '✗',
        info: 'ℹ',
        warning: '⚠'
    };

    return (
        <div className={`toast toast-${type}`}>
            <span className="toast-icon">{icons[type]}</span>
            <span className="toast-message">{message}</span>

            {/* ✨ Tlačidlo pre akciu (Undo) */}
            {action && (
                <button
                    className="toast-action-btn"
                    onClick={() => {
                        action.onClick();
                        onClose();
                    }}
                >
                    {action.label}
                </button>
            )}

            <button className="toast-close" onClick={onClose}>×</button>
        </div>
    );
}

export default Toast;