import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import './App.css';
import axios from 'axios';

function App() {
  // State for conversations
  const [conversations, setConversations] = useState(() => {
    const saved = localStorage.getItem('chat_conversations');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentId, setCurrentId] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [draftMessages, setDraftMessages] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const initialLoadDone = useRef(false);

  // Effect to save to localStorage
  useEffect(() => {
    localStorage.setItem('chat_conversations', JSON.stringify(conversations));
  }, [conversations]);

  // Initial load logic: Always start with a new chat (greeting)
  useEffect(() => {
    if (!initialLoadDone.current) {
      setCurrentId(null);
      setDraftMessages([{
        message: "¡Hola! Soy tu Locutor personal. ¿En qué puedo ayudarte hoy?",
        sentTime: "just now",
        sender: "Bot",
        direction: "incoming"
      }]);
      initialLoadDone.current = true;
    }
  }, []); // Run once on mount

  const handleNewChat = () => {
    setCurrentId(null);
    setDraftMessages([{
      message: "¡Hola! Soy tu Locutor personal. ¿En qué puedo ayudarte hoy?",
      sentTime: "just now",
      sender: "Bot",
      direction: "incoming"
    }]);
  };

  const handleDeleteConversation = (id) => {
    const updatedConversations = conversations.filter(c => c.id !== id);
    setConversations(updatedConversations);

    if (currentId === id) {
      handleNewChat();
    }
  };

  const handleToggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };


  // Bot State: 'IDLE' or 'WAITING_FOR_ANSWER'
  // We need to track this per conversation, or globally if we assume one active chat.
  // For simplicity, let's track it in the conversation object or a separate map.
  // But given the requirements, let's keep it simple: The current active conversation has a state.
  // Actually, 'conversations' state is complex. Let's add 'metadata' to conversation object.

  // Helper to analyze intent
  const analyzeIntent = (text) => {
    const lower = text.toLowerCase();
    if (lower.match(/^(hola|buenos d|buenas|qué tal)/)) return 'GREETING';
    if (lower.match(/(generar|crear|nuevo|dictado|ejercicio|otra vez|otro intento)/)) return 'REQUEST_EXERCISE';
    if (lower.match(/(rendirse|me rindo|soluci|ver respuesta)/)) return 'GIVE_UP';
    if (lower.match(/(salir|cancelar|terminar)/)) return 'CANCEL';
    return 'ANSWER';
  };

  const fetchBotResponse = async (chatId, userText) => {
    setIsTyping(true);
    try {
      // 1. Get current conversation to check state
      let currentConv = conversations.find(c => c.id === chatId);
      let botState = currentConv?.metadata?.botState || 'IDLE';
      let currentExercise = currentConv?.metadata?.currentExercise || null;

      const intent = analyzeIntent(userText);
      let responseMessages = [];
      let newMetadata = { ...currentConv?.metadata };

      // 2. State Machine Logic
      if (intent === 'CANCEL') {
        responseMessages.push({
          message: "Ejercicio cancelado. ¿En qué más puedo ayudarte?",
          sentTime: "just now",
          sender: "Bot",
          direction: "incoming",
          type: "text"
        });
        newMetadata = { botState: 'IDLE', currentExercise: null };
      }
      else if (intent === 'GIVE_UP' && botState === 'WAITING_FOR_ANSWER') {
        responseMessages.push({
          message: `La respuesta correcta era: "${currentExercise}"`,
          sentTime: "just now",
          sender: "Bot",
          direction: "incoming",
          type: "text"
        });
        responseMessages.push({
          message: "¿Quieres intentar otro ejercicio?",
          sentTime: "just now",
          sender: "Bot",
          direction: "incoming",
          type: "text"
        });
        newMetadata = { botState: 'IDLE', currentExercise: null };
      }
      else if (intent === 'GREETING') {
        responseMessages.push({
          message: "¡Hola! Estoy listo para ayudarte con tu ortografía. Di 'Nuevo ejercicio' para comenzar un dictado.",
          sentTime: "just now",
          sender: "Bot",
          direction: "incoming",
          type: "text"
        });
      }
      else if (intent === 'REQUEST_EXERCISE') {
        // Fetch new exercise
        const [response] = await Promise.all([
          axios.get('/mockExercises.json'),
          new Promise(resolve => setTimeout(resolve, 1000)) // Typing delay
        ]);
        const exercises = response.data;
        const randomExercise = exercises[Math.floor(Math.random() * exercises.length)];

        responseMessages.push({
          message: "Escucha el siguiente audio y escribe lo que oyes:",
          sentTime: "just now",
          sender: "Bot",
          direction: "incoming",
          type: "text"
        });
        responseMessages.push({
          message: "Reproducir Dictado", // Label for the bubble
          audioText: randomExercise,
          sentTime: "just now",
          sender: "Bot",
          direction: "incoming",
          type: "audio"
        });

        newMetadata = { botState: 'WAITING_FOR_ANSWER', currentExercise: randomExercise };
      }
      else if (botState === 'WAITING_FOR_ANSWER') {
        // Evaluate Answer
        const isCorrect = userText.trim().toLowerCase() === currentExercise.trim().toLowerCase();

        if (isCorrect) {
          responseMessages.push({
            message: "¡Excelente! Has escrito la frase correctamente. 🎉",
            sentTime: "just now",
            sender: "Bot",
            direction: "incoming",
            type: "text"
          });
          responseMessages.push({
            message: "¿Quieres otro ejercicio?",
            sentTime: "just now",
            sender: "Bot",
            direction: "incoming",
            type: "text"
          });
          newMetadata = { botState: 'IDLE', currentExercise: null };
        } else {
          // Simple error feedback (could be more sophisticated)
          responseMessages.push({
            message: "No es exacto. Inténtalo de nuevo o di 'Rendirse' para ver la solución.",
            sentTime: "just now",
            sender: "Bot",
            direction: "incoming",
            type: "text"
          });
          // Keep state as WAITING_FOR_ANSWER
        }
      }
      else {
        // Default IDLE response
        responseMessages.push({
          message: "No entendí. Di 'Nuevo ejercicio' para practicar dictado.",
          sentTime: "just now",
          sender: "Bot",
          direction: "incoming",
          type: "text"
        });
      }

      // 3. Update State
      setConversations(prevConvs => {
        return prevConvs.map(conv => {
          if (conv.id === chatId) {
            return {
              ...conv,
              metadata: newMetadata,
              messages: [...conv.messages, ...responseMessages]
            };
          }
          return conv;
        });
      });

    } catch (error) {
      console.error("Error processing bot response:", error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = (messageText) => {
    if (!currentId) {
      // Draft mode
      // Check if we have enough messages to save (user message + potential greeting)
      // Actually, we want to save ONLY if there are > 1 messages (meaning user sent one, and bot replied, or user sent multiple)
      // But for the FIRST user message, we might not want to save yet until bot replies?
      // Requirement: "Se guarda la conversacion si y solo si contiene mas de 1 MessageBubble."

      // We'll create the conversation object but maybe NOT add it to the main state yet if it's just 1 message?
      // But we need to show it in the chat area.

      // Let's create a temporary ID for the new chat
      const newId = Date.now().toString();

      // Current draft messages (greeting) + new user message
      const newMessages = [
        ...draftMessages,
        {
          message: messageText,
          sentTime: "just now",
          sender: "User",
          direction: "outgoing"
        }
      ];

      // If we have > 1 message (which we do: greeting + user msg = 2), we save?
      // Or does "more than 1" mean user sent > 1? 
      // Assuming "total messages > 1".

      const newConv = {
        id: newId,
        name: messageText.substring(0, 20) + (messageText.length > 20 ? '...' : ''),
        messages: newMessages
      };

      if (newMessages.length > 1) {
        setConversations([newConv, ...conversations]);
        setCurrentId(newId);
        setDraftMessages([]); // Clear draft
      } else {
        // This case shouldn't happen if we have a greeting, but if we didn't:
        // We would stay in draft mode.
      }

      fetchBotResponse(newId, messageText);
    } else {
      // Existing conversation
      const updatedConversations = conversations.map(conv => {
        if (conv.id === currentId) {
          return {
            ...conv,
            messages: [...conv.messages, {
              message: messageText,
              sentTime: "just now",
              sender: "User",
              direction: "outgoing"
            }]
          };
        }
        return conv;
      });
      setConversations(updatedConversations);
      fetchBotResponse(currentId, messageText);
    }
  };

  const currentConversation = conversations.find(c => c.id === currentId);
  const messagesToShow = currentId ? (currentConversation?.messages || []) : draftMessages;

  return (
    <div className="app-layout">
      <Header />
      <div className="app-container">
        <div className={`sidebar-container ${!isSidebarOpen ? 'collapsed' : ''}`}>
          <Sidebar
            conversations={conversations}
            currentId={currentId}
            onSelect={setCurrentId}
            onNewChat={handleNewChat}
            onDeleteConversation={handleDeleteConversation}
            isOpen={isSidebarOpen}
            onToggle={handleToggleSidebar}
          />
        </div>
        <div className="chat-container">
          <ChatArea
            messages={messagesToShow}
            onSend={handleSendMessage}
            isTyping={isTyping}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
