import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { SuperAdminRoute } from './routes/SuperAdminRoute';
import { AdminLayout } from './layouts/AdminLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ApprovalsPage } from './pages/ApprovalsPage';
import { JobsPage } from './pages/JobsPage';
import { JobEditorPage } from './pages/JobEditorPage';
import { AiInboxPage } from './pages/AiInboxPage';
import { MarketingPage } from './pages/MarketingPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { StatesPage } from './pages/StatesPage';
import { PagesSeoPage } from './pages/PagesSeoPage';
import { BrandingThemePage } from './pages/BrandingThemePage';
import { InquiriesPage } from './pages/InquiriesPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { SubscribersPage } from './pages/SubscribersPage';
import { UsersPage } from './pages/UsersPage';
import { UpdatesPage } from './pages/UpdatesPage';
import { ReportsPage } from './pages/ReportsPage';
import { DialogHost } from './components/Dialogs';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DialogHost />
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="approvals" element={<ApprovalsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="jobs" element={<JobsPage />} />
            <Route path="jobs/new" element={<JobEditorPage />} />
            <Route path="jobs/:id/edit" element={<JobEditorPage />} />
            <Route path="ai-inbox" element={<AiInboxPage />} />
            <Route path="updates" element={<UpdatesPage />} />
            <Route path="marketing" element={<SuperAdminRoute><MarketingPage /></SuperAdminRoute>} />
            <Route path="integrations" element={<SuperAdminRoute><IntegrationsPage /></SuperAdminRoute>} />
            <Route path="states" element={<StatesPage />} />
            <Route path="pages" element={<PagesSeoPage />} />
            <Route path="branding" element={<SuperAdminRoute><BrandingThemePage /></SuperAdminRoute>} />
            <Route path="inquiries" element={<InquiriesPage />} />
            <Route path="feedback" element={<FeedbackPage />} />
            <Route path="subscribers" element={<SuperAdminRoute><SubscribersPage /></SuperAdminRoute>} />
            <Route path="users" element={<SuperAdminRoute><UsersPage /></SuperAdminRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
