import React, { useState } from 'react';
import { UploadCloud, Link as LinkIcon, FileText, Trash2, CheckCircle2, AlertCircle, Loader2, Database } from 'lucide-react';

export function DocumentIngest({ onIngestSuccess, onClearSuccess, stats }) {
  const [urlInput, setUrlInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isIngestingUrl, setIsIngestingUrl] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  // File Upload Handler
  const handleFileUpload = async (file) => {
    if (!file) return;
    setIsUploading(true);
    setStatusMsg({ type: 'info', text: `Parsing & indexing ${file.name} into ChromaDB...` });

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${__API_BASE__}/api/documents/upload`, {
        method: 'POST',
        body: formData
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMsg({ type: 'success', text: `Successfully indexed ${file.name} (${data.chunksCount} vector chunks created)` });
        onIngestSuccess && onIngestSuccess();
      } else {
        throw new Error(data.error || 'Upload failed');
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setIsUploading(false);
    }
  };

  // URL Ingest Handler
  const handleUrlSubmit = async (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setIsIngestingUrl(true);
    setStatusMsg({ type: 'info', text: `Scraping and processing webpage ${urlInput}...` });

    try {
      const response = await fetch(`${__API_BASE__}/api/documents/ingest-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput })
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMsg({ type: 'success', text: `Indexed Web Link! (${data.chunksCount} vector chunks created)` });
        setUrlInput('');
        onIngestSuccess && onIngestSuccess();
      } else {
        throw new Error(data.error || 'Failed to ingest URL');
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setIsIngestingUrl(false);
    }
  };

  // Clear Database Handler
  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to clear all indexed inventory documents from ChromaDB?')) return;

    setIsClearing(true);
    try {
      const response = await fetch(`${__API_BASE__}/api/documents/clear`, { method: 'DELETE' });
      const data = await response.json();
      if (response.ok) {
        setStatusMsg({ type: 'success', text: 'ChromaDB knowledge base cleared.' });
        onClearSuccess && onClearSuccess();
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px', background: '#ffffff', minHeight: '650px' }}>
      <div>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#064e3b', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FileText size={24} color="#059669" />
          Dealership Knowledge Base & Document Hub
        </h2>
        <p style={{ fontSize: '0.88rem', color: '#475569', marginTop: '6px' }}>
          Upload car brochures, spec sheets (PDF, DOCX, TXT), car sticker images (OCR), or paste website spec links to train ABC Car Agent.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Drag & Drop File Upload */}
        <div 
          style={{
            border: '2px dashed #a7f3d0',
            borderRadius: '16px',
            padding: '36px 24px',
            textAlign: 'center',
            background: '#f0fdf4',
            cursor: isUploading ? 'not-allowed' : 'pointer',
            transition: 'all 0.25s ease',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}
          onClick={() => !isUploading && document.getElementById('file-input-id').click()}
          onMouseOver={(e) => {
            if (!isUploading) {
              e.currentTarget.style.borderColor = '#059669';
              e.currentTarget.style.background = '#d1fae5';
            }
          }}
          onMouseOut={(e) => {
            if (!isUploading) {
              e.currentTarget.style.borderColor = '#a7f3d0';
              e.currentTarget.style.background = '#f0fdf4';
            }
          }}
        >
          <input 
            id="file-input-id" 
            type="file" 
            accept=".pdf,.docx,.doc,.txt,.png,.jpg,.jpeg,.webp" 
            style={{ display: 'none' }}
            onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])} 
            disabled={isUploading}
          />
          {isUploading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <Loader2 size={40} color="#059669" className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
              <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#047857' }}>Parsing Document & Generating Embeddings...</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <UploadCloud size={44} color="#059669" />
              <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#064e3b' }}>Click or Drag Document File to Ingest</span>
              <div style={{ display: 'flex', gap: '8px', fontSize: '0.78rem', color: '#475569', flexWrap: 'wrap', justifyContent: 'center', marginTop: '4px' }}>
                <span style={{ background: '#ffffff', border: '1px solid #cbd5e1', padding: '3px 10px', borderRadius: '6px', fontWeight: 600 }}>PDF</span>
                <span style={{ background: '#ffffff', border: '1px solid #cbd5e1', padding: '3px 10px', borderRadius: '6px', fontWeight: 600 }}>DOCX</span>
                <span style={{ background: '#ffffff', border: '1px solid #cbd5e1', padding: '3px 10px', borderRadius: '6px', fontWeight: 600 }}>TXT</span>
                <span style={{ background: '#ffffff', border: '1px solid #cbd5e1', padding: '3px 10px', borderRadius: '6px', fontWeight: 600 }}>Image (OCR)</span>
              </div>
            </div>
          )}
        </div>

        {/* Web Link Ingestion Section */}
        <div style={{ background: '#f8faf8', border: '1px solid #e2ece5', borderRadius: '16px', padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#064e3b', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <LinkIcon size={18} color="#0284c7" /> Scrape Web Page Link
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#475569', marginBottom: '16px' }}>
              Directly scrape and extract specs from any public dealership or car review URL.
            </p>
            
            <form onSubmit={handleUrlSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input 
                type="url" 
                placeholder="https://dealership.com/car-specifications" 
                className="input-field" 
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                disabled={isIngestingUrl}
              />
              <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start' }} disabled={isIngestingUrl || !urlInput.trim()}>
                {isIngestingUrl ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <LinkIcon size={16} />}
                <span>Scrape & Index Web Page</span>
              </button>
            </form>
          </div>

          {/* Collection Status Card */}
          <div style={{ marginTop: '20px', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '12px', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Database size={20} color="#059669" />
              <div>
                <div style={{ fontSize: '0.76rem', color: '#047857', fontWeight: 600, textTransform: 'uppercase' }}>ChromaDB Vector Store</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#064e3b' }}>{stats?.totalDocuments || 0} Indexed Chunks</div>
              </div>
            </div>

            <button onClick={handleClear} className="btn-danger" disabled={isClearing || !stats?.totalDocuments}>
              <Trash2 size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              Clear Inventory
            </button>
          </div>
        </div>
      </div>

      {/* Status Feedback Notification */}
      {statusMsg && (
        <div style={{
          padding: '14px 18px',
          borderRadius: '10px',
          fontSize: '0.88rem',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: statusMsg.type === 'error' ? '#ffe4e6' : statusMsg.type === 'success' ? '#d1fae5' : '#e0f2fe',
          color: statusMsg.type === 'error' ? '#9f1239' : statusMsg.type === 'success' ? '#065f46' : '#0369a1',
          border: `1px solid ${statusMsg.type === 'error' ? '#fecdd3' : statusMsg.type === 'success' ? '#6ee7b7' : '#bae6fd'}`
        }}>
          {statusMsg.type === 'error' ? <AlertCircle size={18} /> : statusMsg.type === 'success' ? <CheckCircle2 size={18} /> : <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />}
          <span>{statusMsg.text}</span>
        </div>
      )}
    </div>
  );
}
