import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { LoginPage } from '../pages/LoginPage';
import { ChangePasswordPage } from '../pages/ChangePasswordPage';
import { DashboardPage } from '../pages/DashboardPage';
import { OrganizationsPage } from '../pages/OrganizationsPage';
import { OrganizationDetailPage } from '../pages/OrganizationDetailPage';
import { StoriesPage } from '../pages/StoriesPage';
import { StoryDetailPage } from '../pages/StoryDetailPage';
import { QuestionsPage } from '../pages/QuestionsPage';
import { MaterialsPage } from '../pages/MaterialsPage';
import { MaterialDetailPage } from '../pages/MaterialDetailPage';
import { SafetyReportsPage } from '../pages/SafetyReportsPage';
import { SafetyReportDetailPage } from '../pages/SafetyReportDetailPage';
import { UsersPage } from '../pages/UsersPage';
import { AuditLogsPage } from '../pages/AuditLogsPage';
import { MetricsPage } from '../pages/MetricsPage';
import { ApplicationsPage } from '../pages/ApplicationsPage';
import { ApplicationDetailPage } from '../pages/ApplicationDetailPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'organizations', element: <OrganizationsPage /> },
      { path: 'organizations/:id', element: <OrganizationDetailPage /> },
      { path: 'applications', element: <ApplicationsPage /> },
      { path: 'applications/:id', element: <ApplicationDetailPage /> },
      { path: 'stories', element: <StoriesPage /> },
      { path: 'stories/:id', element: <StoryDetailPage /> },
      { path: 'questions', element: <QuestionsPage /> },
      { path: 'materials', element: <MaterialsPage /> },
      { path: 'materials/:id', element: <MaterialDetailPage /> },
      { path: 'materials/new', element: <MaterialDetailPage /> },
      { path: 'safety-reports', element: <SafetyReportsPage /> },
      { path: 'safety-reports/:id', element: <SafetyReportDetailPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'audit-logs', element: <AuditLogsPage /> },
      { path: 'metrics', element: <MetricsPage /> },
    ],
  },
  {
    path: '/change-password',
    element: <ChangePasswordPage />,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
