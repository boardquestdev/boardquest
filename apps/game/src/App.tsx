import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import 'driver.js/dist/driver.css';
import '@/styles/tour-theme.css';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/toaster';
import { LayoutContent } from '@/components/navigation/LayoutContent';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import DashboardPage from '@/pages/DashboardPage';
import QuestPage from '@/pages/QuestPage';
import StudyPage from '@/pages/StudyPage';
import PerformancePage from '@/pages/PerformancePage';
import ProfilePage from '@/pages/ProfilePage';
import RanksPage from '@/pages/RanksPage';
import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange={false}
      >
        <SidebarProvider>
          <LayoutContent isLoggedIn={true}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/quest" element={<QuestPage />} />
              <Route path="/study" element={<StudyPage />} />
              <Route path="/performance" element={<PerformancePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/ranks" element={<RanksPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </LayoutContent>
          <Toaster />
        </SidebarProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
