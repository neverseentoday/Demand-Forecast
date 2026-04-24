import React, { useState } from 'react';
import './Chatbot.css';

const Chatbot = ({ 
    isOpen, 
    onClose, 
    selectedItem, 
    selectedDate,
    selectedSKU, 
    selectedCity, 
    selectedChannel, 
    selectedDistributor 
}) => {

    // Store chat history per Item_ID
    const [chatHistory, setChatHistory] = useState({});

    // User input message
    const [message, setMessage] = useState('');

    // Messages for the currently selected item
    const currentMessages = chatHistory[selectedItem] || [];

    const sendToBackend = async (userMessage) => {
        try {
            const response = await fetch("https://unescaped-tiresomely-doreatha.ngrok-free.dev/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true"
                },
                body: JSON.stringify({
                    prompt: userMessage,
                    item_id: selectedItem,
                    city: selectedCity,
                    SKU: selectedSKU,
                    channel: selectedChannel,
                    distributor: selectedDistributor
                })
            });

            const data = await response.json();  // You said this is already JSON
            console.log(data);
            return data;

        } catch (error) {
            console.error("Error talking to backend:", error);
            return {
                change: "0%",
                forecast: "N/A",
                reason: "Backend not reachable",
                confidence: 0
            };
        }
    };

    const handleSend = async () => {
        if (!message.trim()) return;

        const userMsg = message;
        setMessage('');

        // Add USER message for this item_id
        setChatHistory(prev => ({
            ...prev,
            [selectedItem]: [
                ...(prev[selectedItem] || []),
                { type: 'user', text: userMsg }
            ]
        }));

        // Send to backend
        const botReply = await sendToBackend(userMsg);

        // Add BOT message for this item_id
        setChatHistory(prev => ({
            ...prev,
            [selectedItem]: [
                ...(prev[selectedItem] || []),
                { type: "bot", data: botReply }
            ]
        }));
    };

    const renderBotMessage = (data) => {
        const confidenceColor = 
            data.confidence >= 80 ? '#10b981' : 
            data.confidence >= 60 ? '#f59e0b' : '#ef4444';
        
        return (
            <div className="bot-response">
                <div className="response-item">
                    <span className="response-icon">📊</span>
                    <div className="response-content">
                        <span className="response-label">Estimated Change</span>
                        <span 
                            className="response-value change-value"
                            style={{ color: data.change.startsWith('-') ? 'red' : 'green' }}
                        >
                            {data.change}
                        </span>
                    </div>
                </div>
                
                <div className="response-item">
                    <span className="response-icon">🎯</span>
                    <div className="response-content">
                        <span className="response-label">Final Forecast</span>
                        <span className="response-value">{data.forecast} units</span>
                    </div>
                </div>
                
                <div className="response-item reason-item">
                    <span className="response-icon">💡</span>
                    <div className="response-content">
                        <span className="response-label">Reason</span>
                        <span className="response-text">{data.reason}</span>
                    </div>
                </div>
                
                <div className="response-item">
                    <span className="response-icon">✅</span>
                    <div className="response-content">
                        <span className="response-label">Confidence</span>
                        <div className="confidence-bar-container">
                            <div 
                                className="confidence-bar1" 
                                style={{ 
                                    width: `${data.confidence}%`,
                                    backgroundColor: confidenceColor
                                }}
                            ></div>
                        </div>
                        <span className="response-value" style={{ color: confidenceColor }}>
                            {data.confidence}%
                        </span>
                    </div>
                </div>
            </div>
        );
    };

    if (!isOpen) return null;

    return (
        <div className="chatbot-overlay">
            <div className="chatbot-container">
                <div className="chatbot-header">
                    <div className="header-content">
                        <div className="header-icon">💬</div>
                        <div>
                            <h3>Forecast Assistant</h3>
                            <p className="header-subtitle">Item: {selectedItem} | {selectedDate}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="close-btn">×</button>
                </div>
                
                <div className="chatbot-messages">
                    {currentMessages.map((msg, index) => (
                        <div key={index} className={`message-wrapper ${msg.type}`}>
                            {msg.type === 'user' ? (
                                <div className="message user">
                                    <div className="message-content">{msg.text}</div>
                                    <div className="message-avatar user-avatar">👤</div>
                                </div>
                            ) : (
                                <div className="message bot">
                                    <div className="message-avatar bot-avatar">🤖</div>
                                    <div className="message-content">
                                        {renderBotMessage(msg.data)}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                
                <div className="chatbot-input">
                    <div className="chatbot-input-wrapper">
                        <input 
                            type="text" 
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Message Forecast Assistant..."
                        />
                        <button 
                            onClick={handleSend}
                            disabled={!message.trim()}
                        >
                            <span className="send-icon">↑</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Chatbot;
