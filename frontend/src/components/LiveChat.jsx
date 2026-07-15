import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { FiMessageSquare, FiSend } from 'react-icons/fi';
import api from '../api';

const LiveChat = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [socket, setSocket] = useState(null);
    const scrollContainerRef = useRef(null);

    const scrollToBottom = () => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({
                top: scrollContainerRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    };

    useEffect(() => {
        const newSocket = io(api.defaults.baseURL.replace('/api', ''));
        setSocket(newSocket);

        newSocket.on('chat message', (msg) => {
            setMessages((prev) => [...prev, msg]);
        });

        return () => newSocket.close();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = (e) => {
        e.preventDefault();
        if (input.trim() && socket) {
            const userEmail = localStorage.getItem('email') || 'Anonim';
            socket.emit('chat message', {
                text: input,
                sender: userEmail.split('@')[0], // Use username part of email
                timestamp: new Date().toISOString()
            });
            setInput('');
        }
    };

    const myUsername = (localStorage.getItem('email') || '').split('@')[0];

    return (
        <div className="glass-panel chat-window" style={{ padding: '1.5rem', minHeight: '400px', maxHeight: '500px' }}>
            <h3 style={{ marginBottom: '1.25rem', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FiMessageSquare style={{ color: 'var(--accent)' }} /> Obrolan Langsung Global
            </h3>
            
            <div ref={scrollContainerRef} className="chat-messages-container" style={{ marginBottom: '1.25rem' }}>
                {messages.length === 0 ? (
                    <p className="text-gray text-center text-sm" style={{ marginTop: 'auto', marginBottom: 'auto' }}>Belum ada pesan. Sapa yang lain!</p>
                ) : (
                    messages.map((msg, idx) => {
                        const isSelf = msg.sender === myUsername;
                        return (
                            <div key={idx} className={`chat-bubble ${isSelf ? 'self' : 'other'}`}>
                                <div className="chat-sender-name">
                                    {msg.sender}
                                    <span className="chat-time">
                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <div style={{ fontSize: '0.875rem', wordBreak: 'break-word', color: 'var(--text-primary)' }}>
                                    {msg.text}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <form onSubmit={sendMessage} style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ketik pesan..."
                    style={{ flex: 1, marginBottom: 0 }}
                />
                <button type="submit" className="btn-primary" style={{ padding: '0 1.25rem' }} disabled={!input.trim()}>
                    <FiSend size={16} />
                </button>
            </form>
        </div>
    );
};

export default LiveChat;
