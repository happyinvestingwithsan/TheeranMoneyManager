import React, { useState } from 'react';
import { DEFAULT_GOOGLE_CLIENT_ID } from '../utils/driveSync';

export function SettingsModal({
  onClose,
  driveConnected,
  driveStatus,
  lastSyncedAt,
  clientId,
  onSaveClientId,
  onConnectDrive,
  onSyncNow,
  onExportJson,
  onImportJson,
  onResetAll,
}) {
  const [draftId, setDraftId] = useState(clientId || DEFAULT_GOOGLE_CLIENT_ID);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        onImportJson(parsed);
      } catch {
        alert('Oops! That file does not look like a valid Money Garden backup.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">
          <span>⚙️ Garden Settings & Sync</span>
          <button className="close-x" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div style={{ background: '#f0fdf4', border: '2px solid #bbf7d0', borderRadius: 18, padding: 14, marginBottom: 14 }}>
          <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem' }}>☁️ Google Drive Sync</h3>
          <p style={{ margin: '0 0 10px', fontSize: '0.86rem', color: '#334155', fontWeight: 700 }}>
            Sign in with Google to save <code>KidsMoneyManager/theeran-money-garden.json</code> in Google Drive so laptop &amp; mobile stay in sync!
          </p>

          {lastSyncedAt && (
            <p style={{ margin: '0 0 10px', fontSize: '0.82rem', fontWeight: 800, color: '#0369a1' }}>
              🕒 Last synced: {new Date(lastSyncedAt).toLocaleString()}
            </p>
          )}

          <div style={{ display: 'flex', gap: 8 }}>
            {!driveConnected ? (
              <button
                type="button"
                className="primary-cta"
                style={{ marginTop: 0, padding: 11, fontSize: '0.98rem' }}
                onClick={onConnectDrive}
              >
                🔗 Connect Google Drive
              </button>
            ) : (
              <button
                type="button"
                className="primary-cta"
                style={{ marginTop: 0, padding: 11, fontSize: '0.98rem', background: 'linear-gradient(180deg, #34d399, #10b981)', boxShadow: '0 4px 0 #047857' }}
                onClick={onSyncNow}
              >
                🔄 Sync Now
              </button>
            )}
          </div>
          {driveStatus && (
            <p style={{ margin: '8px 0 0', fontSize: '0.82rem', fontWeight: 800, color: '#065f46' }}>
              {driveStatus}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <button
            type="button"
            className="small-btn"
            style={{ flex: 1, padding: 10 }}
            onClick={onExportJson}
          >
            ⬇️ Export Backup
          </button>
          <label
            className="small-btn"
            style={{ flex: 1, padding: 10, textAlign: 'center', cursor: 'pointer', background: '#fef3c7', color: '#92400e' }}
          >
            ⬆️ Import Backup
            <input type="file" accept="application/json" onChange={handleFileImport} style={{ display: 'none' }} />
          </label>
        </div>

        <div style={{ borderTop: '2px dashed #e2e8f0', paddingTop: 10 }}>
          <button
            type="button"
            className="small-btn"
            style={{
              width: '100%',
              padding: '8px 12px',
              background: '#f1f5f9',
              color: '#475569',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
            onClick={() => setShowAdvanced((prev) => !prev)}
            aria-expanded={showAdvanced}
          >
            <span>🔒 Advanced (Parent)</span>
            <span>{showAdvanced ? '▲' : '▼'}</span>
          </button>

          {showAdvanced && (
            <div style={{ marginTop: 10, padding: 12, background: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: 14 }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, marginBottom: 4, color: '#475569' }}>
                Google OAuth Client ID
              </label>
              <input
                type="text"
                className="text-input"
                style={{ fontSize: '0.82rem', marginBottom: 10 }}
                value={draftId}
                onChange={(e) => {
                  setDraftId(e.target.value);
                  onSaveClientId(e.target.value);
                }}
              />

              <button
                type="button"
                className="small-btn"
                style={{ width: '100%', padding: 10, background: '#ffe4e6', color: '#be123c' }}
                onClick={onResetAll}
              >
                🗑️ Reset Garden Data (Start Fresh)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
