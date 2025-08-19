import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function AccountDisabledPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const prefillUserId = params.get('userId') || '';

  // 뒤로가기 시 로그인 페이지로 이동
  useEffect(() => {
    // 현재 페이지 상태를 한 번 더 쌓아, 첫 번째 뒤로가기가 이 페이지에서 발생하도록 처리
    try {
      window.history.pushState(null, document.title, window.location.href);
    } catch (e) {}
    const onPop = () => {
      navigate('/login', { replace: true });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [navigate]);

  return (
    <div style={{ maxWidth: 520, margin: '80px auto', textAlign: 'center', padding: '0 16px' }}>
      <h2 style={{ marginBottom: 12 }}>계정이 비활성화되었습니다</h2>
      <p style={{ color: '#666', lineHeight: 1.6 }}>
        보안 또는 운영 정책에 의해 사용이 제한된 계정입니다.<br/>
        아래 연락처로 관리자에게 이메일을 보내주세요. 접수 후 답변까지 기다려주세요.
      </p>
      <div style={{
        marginTop: 24, textAlign: 'left', background: '#f7f9fc', padding: '16px',
        borderRadius: 8, border: '1px solid #e3e8f0'
      }}>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>관리자 이메일</div>
        <div style={{ marginBottom: 16 }}>
          <code>support@seems.com</code>
        </div>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>문의 작성 양식</div>
        <div style={{ fontSize: 14, color: '#444', lineHeight: 1.8 }}>
          - 사용자 ID: <code>{prefillUserId || ''}</code><br/>
          - 성함/닉네임: <br/>
          - 연락 가능한 이메일: <br/>
          - 발생 일시: <br/>
          - 상세 내용: (어떤 페이지/기능에서 문제가 발생했는지 구체적으로 적어주세요)
        </div>
      </div>
    </div>
  );
}


