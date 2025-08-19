import React, { useEffect, useState } from 'react';
import apiClient from '../../utils/axios';

const overlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  background: 'rgba(0,0,0,0.45)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000
};

const modalStyle = {
  background: '#fff',
  borderRadius: 12,
  width: '92%',
  maxWidth: 520,
  padding: 20,
  boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
};

const headerStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: 12
};

const listStyle = {
  maxHeight: 320,
  overflowY: 'auto',
  border: '1px solid #eee',
  borderRadius: 8,
  padding: 8,
  marginTop: 8
};

const actionsStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 8,
  marginTop: 16
};

const buttonBase = {
  padding: '8px 12px',
  fontWeight: 700,
  borderRadius: 6,
  border: 0,
  cursor: 'pointer'
};

export default function SocialUnlinkModal({ open, onClose }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const fetchLinks = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await apiClient.get('/api/user/social-links');
        setLinks(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        setError('연동된 소셜 계정을 불러오지 못했습니다.');
        setLinks([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLinks();
  }, [open]);

  const handleUnlink = async () => {
    if (!selectedProvider) return;
    try {
      setLoading(true);
      const res = await apiClient.delete(`/api/user/social-links/${selectedProvider}`);
      if (res.status === 200) {
        alert('연동 해제 완료');
        onClose && onClose(true);
      } else {
        alert('연동 해제에 실패했습니다.');
      }
    } catch (e) {
      alert(e?.response?.data || '연동 해제 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={headerStyle}>
          <h3 style={{ margin: 0 }}>소셜 연동 해제</h3>
          <button onClick={() => onClose && onClose(false)} aria-label="close" style={{ ...buttonBase, background: 'transparent', color: '#333' }}>×</button>
        </div>

        {loading && <div>불러오는 중...</div>}
        {!loading && (
          <>
            {error && <div style={{ color: '#d00', marginBottom: 8 }}>{error}</div>}
            {links.length === 0 ? (
              <div>연동된 소셜 계정이 없습니다.</div>
            ) : (
              <div>
                <div>해제할 소셜 계정을 선택하세요.</div>
                <div style={listStyle}>
                  {links.map(link => (
                    <label key={`${link.provider}-${link.socialId}`} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderBottom: '1px solid #f3f3f3' }}>
                      <input
                        type="radio"
                        name="provider"
                        value={link.provider}
                        onChange={(e) => setSelectedProvider(e.target.value)}
                      />
                      <span style={{ fontWeight: 600 }}>{link.provider}</span>
                      <span style={{ color: '#888', fontSize: 12 }}>({link.socialId})</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
            <div style={actionsStyle}>
              <button onClick={() => onClose && onClose(false)} style={{ ...buttonBase, background: '#f1f3f4', color: '#333' }}>닫기</button>
              <button onClick={handleUnlink} disabled={!selectedProvider || links.length === 0 || loading} style={{ ...buttonBase, background: '#ff6b6b', color: '#fff', opacity: (!selectedProvider || links.length === 0 || loading) ? 0.7 : 1 }}>연동 해제</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}


