import HomePage from './pages/HomePage';
import StudyPage from './pages/StudyPage';
import LoginPage from './pages/LoginPage';
import type { ReactNode } from 'react';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  /** Accessible without login. Routes without this flag require authentication. Has no effect when RouteGuard is not in use. */
  public?: boolean;
}

export const routes: RouteConfig[] = [
  {
    name: '登录',
    path: '/login',
    element: <LoginPage />,
    public: true,
  },
  {
    name: '首页',
    path: '/',
    element: <HomePage />,
    public: false,
  },
  {
    name: '学习',
    path: '/study',
    element: <StudyPage />,
    public: false,
  }
];
