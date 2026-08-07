import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, ShieldCheck, RefreshCw } from 'lucide-react';
import { SourceBadge } from './SourceBadge';
import { QuickPrompts } from './QuickPrompts';

export function ChatWindow() {
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'agent',
      text: "Hello! Welcome to ABC Car Agent, how can I assist you with our documented vehicle inventory today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: []
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (queryText) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    if (!queryText) setInputQuery('');
    setIsLoading(true);

    try {
      const response = await fetch(`${__API_BASE__}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: textToSend })
      });
      const data = await response.json();

      const agentMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'agent',
        text: data.answer || "I apologize, I could not process your query.",
        sources: data.sources || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, agentMessage]);
    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'agent',
          text: "System Error: Unable to communicate with ABC Car Agent backend. Please verify server and ChromaDB status.",
          sources: [],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '650px', background: '#ffffff' }}>
      {/* Chat Title Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '16px', borderBottom: '1px solid #e2ece5', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '10px', borderRadius: '12px', background: '#d1fae5' }}>
            <Bot size={24} color="#059669" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#064e3b' }}>ABC Car Agent</h3>
            <p style={{ fontSize: '0.78rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={14} color="#10b981" /> Grounded Automobile Sales Specialist
            </p>
          </div>
        </div>

        <button 
          onClick={() => setMessages([messages[0]])}
          style={{ background: '#f8faf8', border: '1px solid #cbd5e1', color: '#475569', borderRadius: '8px', padding: '6px 12px', fontSize: '0.78rem', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <RefreshCw size={14} /> Clear Chat
        </button>
      </div>

      {/* Messages Area */}
      <div style={{ flex: 1, overflowY: 'auto', paddingRight: '8px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              gap: '12px',
              alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '82%'
            }}
          >
            {msg.sender === 'agent' && (
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px', boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)' }}>
                <Bot size={20} color="#ffffff" />
              </div>
            )}

            <div
              style={{
                background: msg.sender === 'user' ? '#ecfdf5' : '#f8faf8',
                border: msg.sender === 'user' ? '1px solid #a7f3d0' : '1px solid #e2ece5',
                borderRadius: msg.sender === 'user' ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                padding: '14px 18px',
                color: '#0f291e',
                fontSize: '0.94rem',
                lineHeight: '1.55',
                whiteSpace: 'pre-wrap',
                boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
              }}
            >
              <div>{msg.text}</div>
              <SourceBadge sources={msg.sources} />
              <div style={{ fontSize: '0.7rem', color: '#64748b', textAlign: 'right', marginTop: '6px' }}>
                {msg.timestamp}
              </div>
            </div>

            {msg.sender === 'user' && (
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px', color: '#ffffff', fontWeight: 'bold' }}>
                <User size={20} color="#ffffff" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div style={{ display: 'flex', gap: '12px', alignSelf: 'flex-start' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={20} color="#ffffff" />
            </div>
            <div style={{ padding: '12px 18px', borderRadius: '16px', background: '#ecfdf5', border: '1px solid #a7f3d0', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Loader2 size={18} color="#059669" style={{ animation: 'spin 1s linear infinite' }} />
              <span style={{ fontSize: '0.88rem', color: '#047857', fontWeight: 500 }}>ABC Car Agent is searching vehicle inventory...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <QuickPrompts onSelectPrompt={(prompt) => handleSendMessage(prompt)} />

      {/* Input Form */}
      <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
        <input
          type="text"
          placeholder="Ask ABC Car Agent about specs, prices, mileage, features, or inventory..."
          className="input-field"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          disabled={isLoading}
        />
        <button type="submit" className="btn-primary" disabled={isLoading || !inputQuery.trim()}>
          <Send size={18} />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}
