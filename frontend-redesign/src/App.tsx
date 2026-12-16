import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { FindHelpPage } from './pages/FindHelpPage';
import { OrganizationDetailPage } from './pages/OrganizationDetailPage';
import { NeedHelpPage } from './pages/NeedHelpPage';
import { FollowUpPage } from './pages/FollowUpPage';
import { AskQuestionPage } from './pages/AskQuestionPage';
import { ShareStoryPage } from './pages/ShareStoryPage';
import { StoriesPage } from './pages/StoriesPage';
import { AboutPage } from './pages/AboutPage';
import { PrivacySafetyPage } from './pages/PrivacySafetyPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { FaqPage } from './pages/FaqPage';
import { EmergencyPage } from './pages/EmergencyPage';
import { LoginPage } from './pages/LoginPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const ProtectedFollowUpRoute: React.FC = () => {
  const { isAuthenticated, authLoading } = useAppState();
  if (authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#30243C] dark:text-[#C2B8CB]">
        Checking secure session...
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: '/follow-up' }} replace />;
  }
  return <FollowUpPage />;
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppStateProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route
              path="/"
              element={
                <Layout>
                  <HomePage />
                </Layout>
              }
            />
            <Route
              path="/login"
              element={
                <Layout>
                  <LoginPage />
                </Layout>
              }
            />
            <Route
              path="/find-help"
              element={
                <Layout>
                  <FindHelpPage />
                </Layout>
              }
            />
            <Route
              path="/find-help/:id"
              element={
                <Layout>
                  <OrganizationDetailPage />
                </Layout>
              }
            />
            <Route
              path="/need-help"
              element={
                <Layout>
                  <NeedHelpPage />
                </Layout>
              }
            />
            <Route
              path="/follow-up"
              element={
                <Layout>
                  <ProtectedFollowUpRoute />
                </Layout>
              }
            />
            <Route
              path="/ask-question"
              element={
                <Layout>
                  <AskQuestionPage />
                </Layout>
              }
            />
            <Route
              path="/share-story"
              element={
                <Layout>
                  <ShareStoryPage />
                </Layout>
              }
            />
            <Route
              path="/stories"
              element={
                <Layout>
                  <StoriesPage />
                </Layout>
              }
            />
            <Route
              path="/about"
              element={
                <Layout>
                  <AboutPage />
                </Layout>
              }
            />
            <Route
              path="/privacy-safety"
              element={
                <Layout>
                  <PrivacySafetyPage />
                </Layout>
              }
            />
            <Route
              path="/how-it-works"
              element={
                <Layout>
                  <HowItWorksPage />
                </Layout>
              }
            />
            <Route
              path="/faq"
              element={
                <Layout>
                  <FaqPage />
                </Layout>
              }
            />
            <Route
              path="/emergency"
              element={
                <Layout>
                  <EmergencyPage />
                </Layout>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppStateProvider>
    </MotionConfig>
  );
}
