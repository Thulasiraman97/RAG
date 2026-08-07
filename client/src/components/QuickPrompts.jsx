import React from 'react';
import { Sparkles } from 'lucide-react';

const SUGGESTED_PROMPTS = [
  "What car models and trim levels are available in our inventory?",
  "What are the engine specs, horsepower, and fuel efficiency?",
  "Compare the pricing and warranty terms of our available vehicles.",
  "Tell me about the safety features and technology package."
];

export function QuickPrompts({ onSelectPrompt }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
      <div style={{ fontSize: '0.78rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
        <Sparkles size={14} color="#059669" /> Quick Customer Inquiries
      </div>
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
        {SUGGESTED_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(prompt)}
            style={{
              background: '#f0fdf4',
              border: '1px solid #a7f3d0',
              borderRadius: '20px',
              padding: '6px 14px',
              color: '#064e3b',
              fontSize: '0.78rem',
              fontWeight: 500,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = '#059669';
              e.currentTarget.style.background = '#d1fae5';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = '#a7f3d0';
              e.currentTarget.style.background = '#f0fdf4';
            }}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
