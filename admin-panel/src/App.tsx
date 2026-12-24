import React, { lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { SuperAdminRoute } from './routes/SuperAdminRoute';
import { AdminLayout } from './layouts/AdminLayout';
import { LoginPage } from './pages/LoginPage';
import { DialogHost } from './components/Dialogs';

/** Each page is its own small file, so the panel opens without downloading all of them. */
const loaders: Array<() => Promise<unknown>> = [];
const page = (load: () => Promise<{ default: React.ComponentType }>) => {
  loaders.push(load);
  return lazy(load);
};
const DashboardPage = page(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const ApprovalsPage = page(() => import('./pages/ApprovalsPage').then((m) => ({ default: m.ApprovalsPage })));
const JobsPage = page(() => import('./pages/JobsPage').then((m) => ({ default: m.JobsPage })));
const JobEditorPage = page(() => import('./pages/JobEditorPage').then((m) => ({ default: m.JobEditorPage })));
const AiInboxPage = page(() => import('./pages/AiInboxPage').then((m) => ({ default: m.AiInboxPage })));
const MarketingPage = page(() => import('./pages/MarketingPage').then((m) => ({ default: m.MarketingPage })));
const IntegrationsPage = page(() => import('./pages/IntegrationsPage').then((m) => ({ default: m.IntegrationsPage })));
const StatesPage = page(() => import('./pages/StatesPage').then((m) => ({ default: m.StatesPage })));
const PagesSeoPage = page(() => import('./pages/PagesSeoPage').then((m) => ({ default: m.PagesSeoPage })));
const BrandingThemePage = page(() => import('./pages/BrandingThemePage').then((m) => ({ default: m.BrandingThemePage })));
const InquiriesPage = page(() => import('./pages/InquiriesPage').then((m) => ({ default: m.InquiriesPage })));
const FeedbackPage = page(() => import('./pages/FeedbackPage').then((m) => ({ default: m.FeedbackPage })));
const SubscribersPage = page(() => import('./pages/SubscribersPage').then((m) => ({ default: m.SubscribersPage })));
const UsersPage = page(() => import('./pages/UsersPage').then((m) => ({ default: m.UsersPage })));
const UpdatesPage = page(() => import('./pages/UpdatesPage').then((m) => ({ default: m.UpdatesPage })));
const ReportsPage = page(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));

export const App: React.FC = () => {
  // Fetch the other pages quietly once this one is showing, so the next click opens at once
  useEffect(() => {
    const timer = window.setTimeout(() => loaders.forEach((load) => load().catch(() => {})), 2500);
    return () => window.clearTimeout(timer);
  }, []);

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
