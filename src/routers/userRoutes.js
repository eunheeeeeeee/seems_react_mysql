// src/routers/userRoutes.js
import React from 'react';
import { Route } from 'react-router-dom';

import SignupPage from '../pages/user/SignupPage';
import PwFindPhonePage from '../pages/user/PwFindPhonePage';
import UserProfilePage from '../pages/user/UserProfilePage';
import UserDashboard from '../pages/user/UserDashboard';
import UserFormPage from '../pages/user/UserFormPage';
import UserDeletePage from '../pages/user/UserDeletePage';
import IdFindPhonePage from '../pages/user/IdFindPhonePage';
import FaceLoginPage from '../pages/user/FaceLoginPage';
import FaceSignupPage from '../pages/user/FaceSignupPage';
import NoticeListPage from '../pages/notice/NoticeListPage';
import NoticeDetailPage from '../pages/notice/NoticeDetailPage';

const userRoutes = [
  {
    path: '/signup',
    element: <SignupPage />
  },
  {
    path: '/pwfindphone',  
    element: <PwFindPhonePage />
  },
  {
    path: '/userprofile',
    element: <UserProfilePage />
  },
  {
    path: '/userdashboard',
    element: <UserDashboard />
  },
  {
    path: '/idfindphone',
    element: <IdFindPhonePage />
  },
  {
    path: '/userform',
    element: <UserFormPage />,
  },
  {
    path: '/user/delete',
    element: <UserDeletePage />,
  },
  {
    path: '/facelogin',
    element: <FaceLoginPage />,
  },
  {
    path: '/facesignup',
    element: <FaceSignupPage />,
  },
  {
    path: '/notice',
    element: <NoticeListPage />,
  },
  {
    path: '/notice/detail/:noticeNo',
    element: <NoticeDetailPage />,
  },
];

export default userRoutes;