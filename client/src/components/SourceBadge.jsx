import React, { useState } from 'react';
import { BookOpen, FileText, ChevronDown, ChevronUp } from 'lucide-react';

export function SourceBadge({ sources }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!sources || sources.length === 0) return null;

  return (
    <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed #cbd5e1' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          background: 'none',
          border: 'none',
          color: '#059669',
          fontSize: '0.8rem',
          fontWeight: 600,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          cursor: 'pointer',
          padding: '0'
        }}
      >
        <BookOpen size={14} />
        <span>Grounded in {sources.length} document source{sources.length > 1 ? 's' : ''}</span>
        {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {isOpen && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
          {sources.map((src, idx) => (
            <div
              key={idx}
              style={{
                background: '#ffffff',
                border: '1px solid #e2ece5',
                borderRadius: '8px',
                padding: '8px 12px',
                fontSize: '0.78rem'
              }}
            >
              <div style={{ fontWeight: 600, color: '#0369a1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileText size={13} /> Source {idx + 1}: {src.source} ({src.type})
              </div>
              <div style={{ color: '#475569', marginTop: '4px', fontStyle: 'italic', lineHeight: '1.4' }}>
                "{src.snippet}"
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
