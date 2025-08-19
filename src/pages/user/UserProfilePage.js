import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styles from './UserProfilePage.module.css';
import UserHeader from '../../components/common/UserHeader';
import KeywordSettings from '../../components/user/KeywordSettings';
import { AuthContext } from '../../AuthProvider';
import apiClient from '../../utils/axios';
import { getRecentActivities, getActivityIcon, getActivityName } from '../../services/activityService';
import profileStyles from './UserProfilePage.module.css'; // 헤더와 동일한 스타일 사용을 위해
import SocialUnlinkModal from '../../components/modal/SocialUnlinkModal';

const UserProfilePage = () => {
  const { username, userid } = useContext(AuthContext); // 전역에서 이름과 userid 받아오기
  const [userDetail, setUserDetail] = useState(null);
  const [equippedBadge, setEquippedBadge] = useState(null); // 장착 뱃지 상태 추가
  const [error, setError] = useState(null);
  const [isFaceLinked, setIsFaceLinked] = useState(false); // 페이스 연동 상태
  const [recentActivities, setRecentActivities] = useState([]); // 최근 활동 상태
  const [activitiesLoading, setActivitiesLoading] = useState(false); // 활동 로딩 상태
  const [unlinkOpen, setUnlinkOpen] = useState(false); // 소셜 해제 모달
  const navigate = useNavigate();

  const buildProfileSrc = (value) => {
    if (!value) return null;
    const lower = String(value).toLowerCase();
    if (lower.startsWith('http://') || lower.startsWith('https://') || lower.startsWith('data:')) {
      return value;
    }
    // 파일명인 경우 백엔드 스트리밍 엔드포인트 사용
    return `/seems/images/user-profile?file=${encodeURIComponent(value)}`;
  };

  // 뱃지 REWARD_ID별 클래스 (헤더와 동일한 로직)
  const badgeClass =
    equippedBadge && equippedBadge.rewardId
      ? `${profileStyles.profileBadge} ${profileStyles["badge" + equippedBadge.rewardId]}`
      : profileStyles.profileBadge;

  useEffect(() => {
    // 인증 상태 확인
    const checkAuth = () => {
      const accessToken = localStorage.getItem('accessToken');
      const currentUserId = userid || localStorage.getItem('userId') || localStorage.getItem('loggedInUserId');
      if (!accessToken || !currentUserId) {
        navigate('/');
        return false;
      }
      return true;
    };

    if (!checkAuth()) {
      return;
    }

    const fetchUserDetail = async () => {
      try {
        const res = await apiClient.get('/user/info');
        setUserDetail(res.data);
        const faceStatus = res.data.faceLinked || res.data.faceEnabled || res.data.faceActive || res.data.faceLoginEnabled || res.data.faceLogin || false;
        setIsFaceLinked(faceStatus);
        setError(null);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('userId');
          localStorage.removeItem('userName');
          navigate('/');
          return;
        }
        setError('사용자 정보를 불러오지 못했습니다.');
      }
    };

    const fetchEquippedBadge = async () => {
      try {
        if (!userid) return;
        const res = await apiClient.get(
          `/api/user/equipped-badge?userId=${userid}`
        );
        setEquippedBadge(res.data);
      } catch {
        setEquippedBadge(null);
      }
    };

    const fetchRecentActivities = async () => {
      if (!userid) return;
      try {
        setActivitiesLoading(true);
        const response = await getRecentActivities(userid, 10);
        setRecentActivities(response.list || []);
      } catch (error) {
        setRecentActivities([]);
      } finally {
        setActivitiesLoading(false);
      }
    };

    fetchUserDetail();
    if (userid) {
      fetchEquippedBadge();
      fetchRecentActivities();
    }
  }, [userid]);

  if (error) return <div>{error}</div>;
  if (!userDetail) return <div>로딩 중...</div>;

  const handleUserFormClick = () => {
    navigate('/userform');
  };

  const formatActivityDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now - date;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) {
      return `오늘 ${date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return `어제 ${date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays < 7) {
      return `${diffDays}일 전`;
    } else {
      return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
    }
  };

  const handleFaceLinkClick = () => {
    const currentUserId = userid || localStorage.getItem('userId') || localStorage.getItem('loggedInUserId');
    const stateData = { userId: currentUserId, userName: userDetail.userName, phone: userDetail.phone };
    navigate('/facesignup', { state: stateData });
  };

  const handleFaceUnlinkClick = async () => {
    if (window.confirm('페이스 로그인 연동을 해제하시겠습니까?')) {
      try {
        const currentUserId = userid || localStorage.getItem('userId') || localStorage.getItem('loggedInUserId');
        const faceName = userDetail?.userName || 'default';
        const response = await apiClient.delete(`/api/face/user/unlink?userId=${currentUserId}&faceName=${faceName}`);
        if (response.status === 200) {
          alert('페이스 로그인 연동이 해제되었습니다.');
          setIsFaceLinked(false);
        } else {
          alert('페이스 연동 해제에 실패했습니다.');
        }
      } catch (error) {
        alert('페이스 연동 해제 중 오류가 발생했습니다.');
      }
    }
  };

  const profileSrc = buildProfileSrc(userDetail.profileImage);

  return (
    <>
      <UserHeader />
      <main className={styles.main}>
        <h1 className={styles.pageTitle}>마이페이지</h1>
        <div className={styles.profileSection}>
          <div className={styles.profileAvatar}>
            {profileSrc ? (
              <img 
                src={profileSrc}
                alt="프로필"
                style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover' }}
                onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'inline'; }}
              />
            ) : null}
            <span role="img" aria-label="avatar" style={{ display: profileSrc ? 'none' : 'inline' }}>🧑</span>
          </div>
          <div className={styles.profileInfo}>
            <div className={styles.profileHeader}>
              <h2 className={styles.profileName}>{userDetail.userName || username || '이름 없음'}</h2>
              {equippedBadge && (
                <div
                  className={badgeClass}
                  style={{ display: "flex", alignItems: "center", gap: 6 }}
                >
                  <img
                    src={equippedBadge.imagePath}
                    alt="장착 뱃지"
                    style={{ width: 24, height: 24, marginRight: 4, verticalAlign: "middle" }}
                  />
                  <span style={{ fontSize: "0.98rem" }}>
                    {equippedBadge.titleReward || equippedBadge.questName}
                  </span>
                </div>
              )}
            </div>
            
            <p className={styles.joinDate}>계정 생성일: {userDetail.joinDate}</p>
            <p className={styles.profileStatus}>
              계정 상태: {userDetail.status === 1 ? '활성화' : '비활성화'}
            </p>
          </div>
        </div>
        <div className={styles.settingsGrid} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className={styles.settingsCard}>
            <h3>계정 설정</h3>
            <div className={styles.settingsList}>
              <div className={styles.buttonGroup}>
                <button className={styles.editButton} onClick={handleUserFormClick}>프로필 수정</button>
                {isFaceLinked ? (
                  <button className={styles.faceUnlinkButton} onClick={handleFaceUnlinkClick}>페이스 연동 해제</button>
                ) : (
                  <button className={styles.faceLinkButton} onClick={handleFaceLinkClick}>페이스 연동</button>
                )}
                <button className={styles.editButton} onClick={() => setUnlinkOpen(true)}>소셜 연동 해제</button>
                <button className={styles.deleteButton} onClick={() => navigate('/user/delete')}>회원 탈퇴</button>
              </div>
            </div>
          </div>
          
          <div className={styles.settingsCard}>
            <KeywordSettings />
          </div>
        </div>
        
        <div className={styles.activityHistory}>
          <h3>최근 활동</h3>
          <div className={styles.historyList}>
            {activitiesLoading ? (
              <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                활동 내역을 불러오는 중...
              </div>
            ) : recentActivities.length > 0 ? (
              recentActivities.map((activity, index) => (
                <div key={index} className={styles.historyItem}>
                  <div className={styles.historyLeft}>
                    <div className={styles.historyIcon}>{getActivityIcon(activity.activityType)}</div>
                    <div className={styles.historyContent}>
                      <div className={styles.historyTitle}>
                        {activity.title || getActivityName(activity.activityType)}
                      </div>
                      {activity.activityDescription && (
                        <div className={styles.historyDescription}>
                          {activity.activityDescription}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className={styles.historyTime}>
                    {formatActivityDate(activity.createdAt || activity.activityDate)}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                아직 활동 내역이 없습니다
              </div>
            )}
          </div>
        </div>
      </main>
      <SocialUnlinkModal open={unlinkOpen} onClose={(changed) => {
        setUnlinkOpen(false);
        if (changed) {
          (async () => {
            try {
              const res = await apiClient.get('/user/info');
              setUserDetail(res.data);
            } catch {}
          })();
        }
      }} />
    </>
  );
};

export default UserProfilePage; 