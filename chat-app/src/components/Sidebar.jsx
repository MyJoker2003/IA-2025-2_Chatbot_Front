import React from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import ConversationItem from './ConversationItem';
import '../styles/Sidebar.css';

const Sidebar = ({ conversations, currentId, onSelect, onNewChat, onDeleteConversation, isOpen, onToggle }) => {
    if (!isOpen) {
        return (
            <div className="sidebar-collapsed">
                <button onClick={onToggle} className="sidebar-toggle-btn collapsed" title="Show Sidebar">
                    <PanelLeftOpen size={24} />
                </button>
            </div>
        );
    }

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <button onClick={onToggle} className="sidebar-toggle-btn" title="Hide Sidebar">
                    <PanelLeftClose size={24} />
                </button>
                <h2 className="sidebar-title">Lecciones</h2>
            </div>

            <div className="new-lesson-container">
                <button
                    onClick={onNewChat}
                    className="new-lesson-button"
                >
                    Nueva Lección
                </button>
            </div>

            <div className="conversation-list">
                {conversations.length === 0 ? (
                    <div className="empty-state">
                        No hay lecciones aún.
                    </div>
                ) : (
                    conversations.map((conv) => (
                        <ConversationItem
                            key={conv.id}
                            conversation={conv}
                            isActive={currentId === conv.id}
                            onSelect={onSelect}
                            onDelete={onDeleteConversation}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default Sidebar;
