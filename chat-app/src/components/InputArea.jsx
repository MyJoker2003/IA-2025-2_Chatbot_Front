import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

const InputArea = ({ onSend, disabled }) => {
    const [inputValue, setInputValue] = useState('');
    const textareaRef = useRef(null);

    const handleInput = (e) => {
        setInputValue(e.target.value);
        adjustHeight();
    };

    const adjustHeight = () => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`; // Max height 180px
        }
    };

    const handleSend = (e) => {
        e.preventDefault();
        if (inputValue.trim()) {
            onSend(inputValue);
            setInputValue('');
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend(e);
        }
    };

    return (
        <div className="input-area">
            <textarea
                ref={textareaRef}
                className="message-input"
                placeholder="Type a message..."
                value={inputValue}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                rows={1}
            />
            <button
                className="send-button"
                onClick={handleSend}
                disabled={!inputValue.trim() || disabled}
            >
                <Send size={20} />
            </button>
        </div>
    );
};

export default InputArea;
