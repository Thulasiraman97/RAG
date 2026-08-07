import React from 'react';
import { Car, Database, Cpu, Zap, Activity } from 'lucide-react';

export function Header({ stats, isConnected }) {
  return (
    <header className="glass-panel" style={{ padding: '18px 28px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
        }}>
          <Car size={26} color="#ffffff" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#064e3b' }}>
            ABC Car Agent
          </h1>
          <p style={{ fontSize: '0.82rem', color: '#475569' }}>
            Automobile Sales Executive RAG • Document-Grounded Intelligence
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* ChromaDB Badge */}
        <div style={{ padding: '6px 14px', borderRadius: '20px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#047857', fontWeight: 500 }}>
          <Database size={14} color="#059669" />
          <span>ChromaDB (Docker): <strong>{stats ? `${stats.totalDocuments} Chunks` : 'Connecting...'}</strong></span>
        </div>

        {/* Embedding Badge */}
        <div style={{ padding: '6px 14px', borderRadius: '20px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px', background: '#f0f9ff', border: '1px solid #bae6fd', color: '#0369a1', fontWeight: 500 }}>
          <Cpu size={14} color="#0284c7" />
          <span>Embeddings: <strong>Xenova / HuggingFace</strong></span>
        </div>

        {/* OpenRouter Model Badge */}
        <div style={{ padding: '6px 14px', borderRadius: '20px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px', background: '#fffbebe', border: '1px solid #fef3c7', color: '#b45309', fontWeight: 500 }}>
          <Zap size={14} color="#d97706" />
          <span>Model: <strong>ling-3.0-flash:free</strong></span>
        </div>

        {/* Connection Status */}
        <div style={{
          padding: '6px 14px',
          borderRadius: '20px',
          fontSize: '0.78rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: isConnected ? '#d1fae5' : '#ffe4e6',
          color: isConnected ? '#065f46' : '#9f1239',
          border: `1px solid ${isConnected ? '#6ee7b7' : '#fecdd3'}`
        }}>
          <Activity size={14} />
          <span>{isConnected ? 'Server Online' : 'Offline'}</span>
        </div>
      </div>
    </header>
  );
}
