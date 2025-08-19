import React, { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styles from "./FaceSignupPage.module.css";
import axios from "axios";
import { useContext } from "react";
import { AuthContext } from "../../AuthProvider";

const FaceSignupPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const signupInfo = location.state || {}; // 전달받은 회원정보
  const { userid } = useContext(AuthContext);
  const loggedInUserId = localStorage.getItem('loggedInUserId') || userid || signupInfo.userId;
  
  console.log('FaceSignupPage 마운트 - location.state:', location.state);
  console.log('FaceSignupPage 마운트 - signupInfo:', signupInfo);
  console.log('FaceSignupPage 마운트 - AuthContext userid:', userid);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [step, setStep] = useState("idle"); // idle, camera, loading
  const [capturedImage, setCapturedImage] = useState(null);
  const [registerResult, setRegisterResult] = useState(null);

  // 버튼 클릭 핸들러
  const handleButtonClick = async () => {
    if (step === "idle") {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        videoRef.current.srcObject = stream;
        setStep("camera");
      } catch (err) {
        alert("웹캠 접근이 불가합니다.");
      }
    } else if (step === "camera") {
      setStep("loading");
      setRegisterResult(null);
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const faceImageData = canvas.toDataURL("image/jpeg");
      setCapturedImage(faceImageData);

      // Spring Boot 서버에 페이스 회원가입 요청
      try {
        // 값 확인용 콘솔 출력
        console.log('signupInfo:', signupInfo);
        console.log('AuthContext userid:', userid);
        console.log('전달받은 userId:', signupInfo.userId);
        console.log('최종 사용할 userId:', loggedInUserId);
        console.log('userName:', signupInfo.userName);
        console.log('userPwd:', signupInfo.userPwd);
        console.log('phone:', signupInfo.phone);
        
        console.log("페이스 회원가입 요청 시작...");
        console.log("회원정보:", signupInfo);
        
        // 기존 사용자 페이스 연동인지 신규 회원가입인지 확인
        const isExistingUser = signupInfo.userId && !signupInfo.userPwd;
        
        let requestData;
        let apiEndpoint;
        
        if (isExistingUser) {
          // 기존 사용자 페이스 연동
          requestData = {
            userId: loggedInUserId,
            faceImageData: faceImageData,
          };
          apiEndpoint = "http://localhost:8888/seems/api/face/link";
          console.log("기존 사용자 페이스 연동 요청");
        } else {
          // 신규 회원가입 + 페이스 등록: 1단계(폼/멀티파트)
          const form = new FormData();
          form.append('userId', loggedInUserId);
          form.append('userName', signupInfo.userName || '');
          form.append('userPwd', signupInfo.userPwd || '');
          form.append('phone', signupInfo.phone || '');
          // 프로필 이미지는 회원가입 시 사용자가 선택한 값만 사용하고, 얼굴 캡처 이미지는 사용하지 않음
          const profileBase64 = signupInfo.profileImageBase64 || signupInfo.profileImage || '';
          if (profileBase64) {
            // 1) 백엔드 Base64 분기용 문자열
            form.append('profileImageBase64', profileBase64);
            // 2) MultipartFile 분기용 파일(신뢰도 향상)
            try {
              const toBlob = (dataUrl) => {
                const arr = dataUrl.split(',');
                const mime = (arr[0].match(/:(.*?);/) || [,'image/jpeg'])[1];
                const bstr = atob(arr[1]);
                let n = bstr.length;
                const u8arr = new Uint8Array(n);
                while (n--) u8arr[n] = bstr.charCodeAt(n);
                return new Blob([u8arr], { type: mime });
              };
              if (profileBase64.startsWith('data:')) {
                const blob = toBlob(profileBase64);
                form.append('profileImage', blob, `${loggedInUserId}_profile.jpg`);
              }
            } catch (e) {
              // 파일 변환 실패는 무시하고 Base64만 전달
            }
          }
          // 페이스 이미지는 별도 2단계에서 DeepFace 등록에 사용
          requestData = form;
          apiEndpoint = "http://localhost:8888/seems/api/face-signup";
          console.log("신규 회원가입 + 페이스 등록 1단계(회원가입/프로필 저장)");
        }
        
        console.log("요청 데이터:", requestData);
        console.log("API 엔드포인트:", apiEndpoint);
        
        const response = await axios.post(apiEndpoint, requestData);
        
        console.log("페이스 회원가입 응답:", response.data);
        setRegisterResult(response.data);
        
        if (!isExistingUser) {
          // 2단계: DeepFace 등록(JSON) - 얼굴 캡처 이미지를 사용
          await axios.post('http://localhost:8888/seems/api/face/register', {
            userId: loggedInUserId,
            faceName: 'default',
            faceImageData
          });
          alert("페이스 등록 성공! 이제 페이스로그인을 사용할 수 있습니다.");
          setTimeout(() => { navigate('/'); }, 1200);
        } else if (response.data.success) {
          alert("페이스 연동이 완료되었습니다.");
          setTimeout(() => { navigate('/userprofile'); }, 1200);
        } else {
          alert("페이스 등록 실패: " + (response.data.message || "다시 시도하세요."));
        }
      } catch (error) {
        console.error("페이스 회원가입 오류:", error);
        if (error.response) {
          // 서버에서 응답이 왔지만 오류인 경우
          console.error("서버 응답 오류:", error.response.data);
          alert("서버 오류: " + (error.response.data?.message || error.response.statusText));
        } else if (error.request) {
          // 요청은 보냈지만 응답이 없는 경우
          console.error("서버 연결 실패:", error.request);
          alert("서버 연결 실패: Spring Boot 서버가 실행 중인지 확인해주세요.");
        } else {
          // 요청 자체에 문제가 있는 경우
          console.error("요청 오류:", error.message);
          alert("요청 오류: " + error.message);
        }
      }
      setStep("idle");
    }
  };

  // 기존 사용자 페이스 연동인지 신규 회원가입인지 확인
  const isExistingUser = signupInfo.userId && !signupInfo.userPwd;
  
  return (
    <div className={styles.faceSignupContainer}>
      <h2>{isExistingUser ? '페이스 연동' : '페이스 회원가입'}</h2>
      <p>{isExistingUser ? '얼굴을 등록하여 페이스 로그인을 사용할 수 있습니다.' : '회원가입과 함께 얼굴을 등록하여 페이스 로그인을 사용할 수 있습니다.'}</p>
      
      <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#f5f5f5' }}>
        <h4>회원정보 확인</h4>
        <p>사용자 ID: {signupInfo.userId}</p>
        <p>사용자명: {signupInfo.userName}</p>
        <p>전화번호: {signupInfo.phone}</p>
      </div>
      
      <video
        ref={videoRef}
        width={320}
        height={240}
        autoPlay
        style={{ border: "1px solid #ccc", display: step !== "idle" ? "block" : "none" }}
      />
      <canvas
        ref={canvasRef}
        width={320}
        height={240}
        style={{ display: "none" }}
      />
      {capturedImage && (
        <div>
          <h4>캡처된 이미지 미리보기</h4>
          <img src={capturedImage} alt="캡처" width={160} />
        </div>
      )}
              <button
          onClick={handleButtonClick}
          disabled={step === "loading"}
          className={styles.signupButton}
        >
          {step === "idle" && (isExistingUser ? "페이스 연동 시작" : "페이스 회원가입 시작")}
          {step === "camera" && (isExistingUser ? "캡처 및 연동" : "캡처 및 회원가입")}
        {step === "loading" && "처리 중..."}
      </button>
      {registerResult && (
        <div className={registerResult.success ? styles.successMessage : styles.errorMessage}>
          {registerResult.success ? (
            <p>✅ {registerResult.message}</p>
          ) : (
            <p>❌ {registerResult.message}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default FaceSignupPage;