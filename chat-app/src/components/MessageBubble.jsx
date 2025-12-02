import React, { useState, useEffect } from 'react';
import { Play, Square } from 'lucide-react';

const MessageBubble = ({
    message,
    direction,
    sentTime,
    type,
    audioText,
    // TTS Defaults
    rate = 1,
    pitch = 1,
    volume = 1,
    voice = null
}) => {
    const [isPlaying, setIsPlaying] = useState(false);

    const handlePlay = () => {
        if ('speechSynthesis' in window && audioText) {
            // Cancel any current speaking
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(audioText);

            // Apply TTS parameters
            utterance.rate = rate;
            utterance.pitch = pitch;
            utterance.volume = volume;
            if (voice) utterance.voice = voice;

            utterance.onend = () => setIsPlaying(false);
            utterance.onerror = () => setIsPlaying(false);

            window.speechSynthesis.speak(utterance);
            setIsPlaying(true);
        }
    };

    const handleStop = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (isPlaying) {
                window.speechSynthesis.cancel();
            }
        };
    }, [isPlaying]);

    return (
        <div className={`message-bubble-container ${direction}`}>
            <div className={`message-bubble ${direction} ${type === 'audio' ? 'audio-message' : ''}`}>
                <div className="message-content">
                    <div className="message-text">{message}</div>
                    {type === 'audio' && (
                        <button
                            className="audio-control-btn"
                            onClick={isPlaying ? handleStop : handlePlay}
                            title={isPlaying ? "Stop" : "Play"}
                        >
                            {isPlaying ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                        </button>
                    )}
                </div>
                {sentTime && <span className="message-time">{sentTime}</span>}
            </div>
        </div>
    );
};

export default MessageBubble;
