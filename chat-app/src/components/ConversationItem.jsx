import React from 'react';
import { MessageCircle, Trash2 } from 'lucide-react';

const ConversationItem = ({ conversation, isActive, onSelect, onDelete }) => {
    const handleDelete = (e) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this conversation?')) {
            onDelete(conversation.id);
        }
    };

    return (
        <div
            onClick={() => onSelect(conversation.id)}
            className={`conversation-item ${isActive ? 'active' : ''}`}
        >
            <MessageCircle size={20} className="conversation-icon" />
            <div className="conversation-info">
                <h3 className="conversation-name">
                    {conversation.name || `Conversation ${conversation.id.substr(0, 4)}`}
                </h3>
                <p className="conversation-preview">
                    {conversation.messages.length > 0
                        ? conversation.messages[conversation.messages.length - 1].message
                        : 'No messages'}
                </p>
            </div>
            <button
                className="delete-button"
                onClick={handleDelete}
                title="Delete conversation"
            >
                <Trash2 size={16} />
            </button>
        </div>
    );
};

export default ConversationItem;
