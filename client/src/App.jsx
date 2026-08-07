import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DocumentIngest } from './components/DocumentIngest';
import { ChatWindow } from './components/ChatWindow';
import { MessageSquare, FolderUp } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'documents'
  const [stats, setStats] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  const fetchStats = async () => {
    try {
      const response = await fetch(`${__API_BASE__}/api/documents/stats`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
        setIsConnected(true);
      } else {
        setIsConnected(false);
      }
    } catch (err) {
      setIsConnected(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px 20px' }}>
      {/* Header */}
      <Header stats={stats} isConnected={isConnected} />

      {/* Navigation Tabs */}
      <nav style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid #cbd5e1', paddingBottom: '0', flexWrap: 'wrap' }}>
        <button
          className={`tab-button ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          <MessageSquare size={18} />
          <span>ABC Car Agent Chat</span>
        </button>

        <button
          className={`tab-button ${activeTab === 'documents' ? 'active' : ''}`}
          onClick={() => setActiveTab('documents')}
        >
          <FolderUp size={18} />
          <span>Document Hub & Upload</span>
          {stats && stats.totalDocuments > 0 && (
            <span style={{ background: '#10b981', color: '#ffffff', fontSize: '0.72rem', padding: '2px 8px', borderRadius: '12px', marginLeft: '4px' }}>
              {stats.totalDocuments}
            </span>
          )}
        </button>
      </nav>

      {/* Tab Content Display */}
      <main>
        {activeTab === 'chat' && (
          <section style={{ width: '100%' }}>
            <ChatWindow />
          </section>
        )}

        {activeTab === 'documents' && (
          <section style={{ width: '100%' }}>
            <DocumentIngest 
              onIngestSuccess={fetchStats} 
              onClearSuccess={fetchStats}
              stats={stats}
            />
          </section>
        )}
      </main>

      <footer style={{ textAlign: 'center', marginTop: '36px', fontSize: '0.8rem', color: '#64748b' }}>
        ABC Car Agent • Powered by LangChain JS, Xenova Embeddings, ChromaDB & OpenRouter
      </footer>
    </div>
  );
}

export default App;
