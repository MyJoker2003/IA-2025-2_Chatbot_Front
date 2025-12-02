import React, { useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import InputArea from './InputArea';
import '../styles/Chat.css';

const ChatArea = ({ messages, onSend, isTyping }) => {
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    return (
        <div className="chat-area">
            <div className="message-list">
                {messages.map((msg, i) => (
                    <MessageBubble
                        key={i}
                        message={msg.message}
                        direction={msg.direction}
                        sentTime={msg.sentTime}
                        type={msg.type}
                        audioText={msg.audioText}
                    />
                ))}
                {isTyping && (
                    <div className="typing-indicator">
                        Bot is typing...
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <InputArea onSend={onSend} />
        </div>
    );
};

export default ChatArea;
