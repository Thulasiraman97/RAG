import React, { useState, useEffect } from 'react';
import { Database, Search, RefreshCw, FileText, Layers, Eye, ChevronDown, ChevronUp, AlertCircle, Loader2, Binary, Hash, Table, Grid } from 'lucide-react';

export function ChromaExplorer() {
  const [chunksData, setChunksData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'card'
  const [expandedId, setExpandedId] = useState(null);
  const [showVectorsForId, setShowVectorsForId] = useState(null);

  const fetchChunks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${__API_BASE__}/api/documents/chunks`);
      const data = await response.json();
      if (response.ok && data.success) {
        setChunksData(data.chunks || []);
      } else {
        throw new Error(data.error || 'Failed to fetch ChromaDB records.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChunks();
  }, []);

  const filteredChunks = chunksData.filter(item => {
    const text = (item.document || '').toLowerCase();
    const source = (item.metadata?.source || '').toLowerCase();
    const type = (item.metadata?.type || '').toLowerCase();
    const query = searchTerm.toLowerCase();
    return text.includes(query) || source.includes(query) || type.includes(query);
  });

  return (
    <div className="glass-panel" style={{ padding: '32px', background: '#ffffff', minHeight: '650px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#064e3b', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Database size={24} color="#059669" />
            ChromaDB Vector Database GUI Explorer
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#475569', marginTop: '4px' }}>
            Direct structured window into document chunks, vector numbers, and metadata stored in ChromaDB (Port 8000).
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* View Mode Toggle Buttons */}
          <div style={{ background: '#f1f5f2', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '3px', display: 'flex', gap: '2px' }}>
            <button
              onClick={() => setViewMode('table')}
              style={{
                background: viewMode === 'table' ? '#10b981' : 'transparent',
                color: viewMode === 'table' ? '#ffffff' : '#475569',
                border: 'none',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease'
              }}
            >
              <Table size={14} /> Table View
            </button>

            <button
              onClick={() => setViewMode('card')}
              style={{
                background: viewMode === 'card' ? '#10b981' : 'transparent',
                color: viewMode === 'card' ? '#ffffff' : '#475569',
                border: 'none',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease'
              }}
            >
              <Grid size={14} /> Card View
            </button>
          </div>

          <button 
            onClick={fetchChunks} 
            className="btn-primary" 
            disabled={loading}
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
            <span>Refresh Database</span>
          </button>
        </div>
      </div>

      {/* Info Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '14px', padding: '18px' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#047857', textTransform: 'uppercase' }}>Target Collection</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#064e3b', marginTop: '4px' }}>automobile_sales_inventory</div>
        </div>

        <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '14px', padding: '18px' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#0369a1', textTransform: 'uppercase' }}>Total Vector Records</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0c4a6e', marginTop: '4px' }}>{chunksData.length} Chunks Stored</div>
        </div>

        <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '14px', padding: '18px' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#6b21a8', textTransform: 'uppercase' }}>Embedding Vector Numbers</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#581c87', marginTop: '4px' }}>384 Float32 Values Per Chunk</div>
        </div>
      </div>

      {/* Search Filter */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={18} color="#64748b" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search stored vectors by document text, source name, or file type..."
            className="input-field"
            style={{ paddingLeft: '42px' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#059669', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <Loader2 size={36} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
          <span style={{ fontWeight: 600 }}>Fetching vector collection records & table data from ChromaDB...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div style={{ padding: '16px', borderRadius: '12px', background: '#ffe4e6', border: '1px solid #fecdd3', color: '#9f1239', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <AlertCircle size={20} />
          <span>Error loading ChromaDB records: {error}</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredChunks.length === 0 && (
        <div style={{ padding: '48px 24px', textAlign: 'center', background: '#f8faf8', border: '1px dashed #cbd5e1', borderRadius: '16px', color: '#64748b' }}>
          <Layers size={40} color="#cbd5e1" style={{ marginBottom: '12px' }} />
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>No Vector Chunks Found</h4>
          <p style={{ fontSize: '0.85rem', marginTop: '4px' }}>
            {searchTerm ? 'No stored vectors matched your search filter.' : 'Upload car documents in the Document Hub to index vectors into ChromaDB.'}
          </p>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 📊 STRUCTURED HTML DATA TABLE VIEW                                        */}
      {/* ========================================================================= */}
      {!loading && !error && filteredChunks.length > 0 && viewMode === 'table' && (
        <div style={{ border: '1px solid #e2ece5', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <div style={{ overflowX: 'auto', maxHeight: '520px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ background: '#ecfdf5', borderBottom: '2px solid #a7f3d0', color: '#064e3b', position: 'sticky', top: 0, zIndex: 10 }}>
                  <th style={{ padding: '14px 16px', width: '70px' }}>Chunk #</th>
                  <th style={{ padding: '14px 16px', width: '220px' }}>Source Document</th>
                  <th style={{ padding: '14px 16px', width: '100px' }}>File Type</th>
                  <th style={{ padding: '14px 16px' }}>Extracted Text Chunk Content</th>
                  <th style={{ padding: '14px 16px', width: '150px' }}>Vector Values</th>
                  <th style={{ padding: '14px 16px', width: '110px', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredChunks.map((item, idx) => {
                  const isExpanded = expandedId === item.id;
                  const isVectorsVisible = showVectorsForId === item.id;
                  const vectorArray = item.embedding || [];

                  return (
                    <React.Fragment key={item.id || idx}>
                      <tr 
                        style={{ 
                          borderBottom: '1px solid #e2ece5', 
                          background: idx % 2 === 0 ? '#ffffff' : '#f8faf8',
                          transition: 'background 0.15s ease'
                        }}
                      >
                        {/* Chunk # */}
                        <td style={{ padding: '14px 16px', fontWeight: 700, color: '#047857' }}>
                          #{idx + 1}
                        </td>

                        {/* Source Document */}
                        <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0369a1' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <FileText size={14} color="#0284c7" />
                            <span style={{ wordBreak: 'break-word' }}>{item.metadata?.source || 'Document'}</span>
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'monospace', marginTop: '2px' }}>
                            ID: {item.id.substring(0, 12)}...
                          </div>
                        </td>

                        {/* File Type */}
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ background: '#f3e8ff', color: '#6b21a8', fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: '6px', textTransform: 'uppercase' }}>
                            {item.metadata?.type || 'TXT'}
                          </span>
                        </td>

                        {/* Chunk Content */}
                        <td style={{ padding: '14px 16px', color: '#0f291e', lineHeight: '1.5', fontFamily: 'monospace' }}>
                          {isExpanded ? item.document : (item.document.substring(0, 180) + (item.document.length > 180 ? '...' : ''))}
                        </td>

                        {/* Vector Values Button */}
                        <td style={{ padding: '14px 16px' }}>
                          <button
                            onClick={() => setShowVectorsForId(isVectorsVisible ? null : item.id)}
                            style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#047857', borderRadius: '6px', padding: '4px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Hash size={12} />
                            {isVectorsVisible ? 'Hide Floats' : `${vectorArray.length} Floats`}
                          </button>
                        </td>

                        {/* Expand Action */}
                        <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                          <button
                            onClick={() => setExpandedId(isExpanded ? null : item.id)}
                            style={{ background: 'none', border: 'none', color: '#059669', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Eye size={14} />
                            {isExpanded ? 'Collapse' : 'Expand'}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Vector Values / Metadata Row */}
                      {(isVectorsVisible || isExpanded) && (
                        <tr style={{ background: '#091e15', borderBottom: '1px solid #e2ece5' }}>
                          <td colSpan={6} style={{ padding: '16px' }}>
                            {isVectorsVisible && (
                              <div style={{ marginBottom: isExpanded ? '16px' : '0' }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#34d399', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <Binary size={14} /> 384-Dimensional Floating-Point Vector Values Array:
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', maxHeight: '160px', overflowY: 'auto', paddingRight: '4px' }}>
                                  {vectorArray.map((val, vIdx) => (
                                    <span 
                                      key={vIdx}
                                      style={{ 
                                        background: 'rgba(16, 185, 129, 0.12)', 
                                        border: '1px solid rgba(16, 185, 129, 0.3)', 
                                        color: '#6ee7b7', 
                                        fontSize: '0.72rem', 
                                        fontFamily: 'monospace',
                                        padding: '2px 6px', 
                                        borderRadius: '4px' 
                                      }}
                                    >
                                      <span style={{ color: '#059669', opacity: 0.8 }}>[{vIdx}]</span> {typeof val === 'number' ? val.toFixed(6) : val}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {isExpanded && (
                              <div style={{ background: '#0f172a', color: '#38bdf8', padding: '12px', borderRadius: '8px', fontSize: '0.78rem', fontFamily: 'monospace', overflowX: 'auto' }}>
                                <div style={{ color: '#94a3b8', marginBottom: '4px', fontWeight: 'bold' }}>// Full Document Chunk & ChromaDB Metadata:</div>
                                <div style={{ color: '#f8fafc', whiteSpace: 'pre-wrap', marginBottom: '8px' }}>{item.document}</div>
                                <pre style={{ margin: 0 }}>{JSON.stringify(item.metadata, null, 2)}</pre>
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 🎴 CARD VIEW BACKUP                                                      */}
      {/* ========================================================================= */}
      {!loading && !error && filteredChunks.length > 0 && viewMode === 'card' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '550px', overflowY: 'auto', paddingRight: '6px' }}>
          {filteredChunks.map((item, idx) => {
            const isExpanded = expandedId === item.id;
            const isVectorsVisible = showVectorsForId === item.id;
            const vectorArray = item.embedding || [];

            return (
              <div 
                key={item.id || idx}
                style={{ 
                  background: '#f8faf8', 
                  border: '1px solid #e2ece5', 
                  borderRadius: '12px', 
                  padding: '18px',
                  transition: 'all 0.2s ease' 
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ background: '#d1fae5', color: '#065f46', fontSize: '0.74rem', fontWeight: 700, padding: '4px 10px', borderRadius: '6px' }}>
                      Chunk #{idx + 1}
                    </span>

                    <span style={{ background: '#e0f2fe', color: '#0369a1', fontSize: '0.76rem', fontWeight: 600, padding: '4px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <FileText size={13} /> {item.metadata?.source || 'Document'}
                    </span>

                    {item.metadata?.type && (
                      <span style={{ background: '#f3e8ff', color: '#6b21a8', fontSize: '0.72rem', fontWeight: 600, padding: '4px 8px', borderRadius: '6px', textTransform: 'uppercase' }}>
                        {item.metadata.type}
                      </span>
                    )}

                    <span style={{ background: '#fef3c7', color: '#92400e', fontSize: '0.72rem', fontWeight: 700, padding: '4px 8px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Binary size={13} /> {vectorArray.length} Float Values
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                      onClick={() => setShowVectorsForId(isVectorsVisible ? null : item.id)}
                      style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#047857', borderRadius: '6px', padding: '4px 10px', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Hash size={13} />
                      {isVectorsVisible ? 'Hide Vector Numbers' : 'View Vector Numbers'}
                    </button>

                    <button
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      style={{ background: 'none', border: 'none', color: '#059669', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Eye size={14} />
                      {isExpanded ? 'Hide Full Chunk' : 'View Text'}
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                </div>

                <div style={{ marginTop: '12px', color: '#0f291e', fontSize: '0.88rem', lineHeight: '1.5', fontFamily: 'monospace', background: '#ffffff', border: '1px solid #cbd5e1', padding: '12px', borderRadius: '8px', whiteSpace: 'pre-wrap' }}>
                  {isExpanded ? item.document : (item.document.substring(0, 220) + (item.document.length > 220 ? '...' : ''))}
                </div>

                {isVectorsVisible && (
                  <div style={{ marginTop: '14px', background: '#091e15', border: '1px solid #10b981', borderRadius: '10px', padding: '14px' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#34d399', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Binary size={14} /> Raw Numerical Embedding Vector ({vectorArray.length} Float32 Values):
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', maxHeight: '180px', overflowY: 'auto', paddingRight: '4px' }}>
                      {vectorArray.map((val, vIdx) => (
                        <span 
                          key={vIdx}
                          style={{ 
                            background: 'rgba(16, 185, 129, 0.12)', 
                            border: '1px solid rgba(16, 185, 129, 0.3)', 
                            color: '#6ee7b7', 
                            fontSize: '0.72rem', 
                            fontFamily: 'monospace',
                            padding: '2px 6px', 
                            borderRadius: '4px' 
                          }}
                        >
                          <span style={{ color: '#059669', opacity: 0.8 }}>[{vIdx}]</span> {typeof val === 'number' ? val.toFixed(6) : val}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
