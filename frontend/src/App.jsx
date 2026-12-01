import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import AppShell from './components/shell/AppShell';
import { LogoMark } from './components/meridian';

// Route-level code splitting: each page ships as its own chunk.
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const RecommendationsFeed = lazy(() => import('./pages/RecommendationsFeed'));
const BrowseScholarshipsPage = lazy(() => import('./pages/BrowseScholarshipsPage'));
const ScholarshipDetailPage = lazy(() => import('./pages/ScholarshipDetailPage'));
const MentorMarketplacePage = lazy(() => import('./pages/MentorMarketplacePage'));
const MentorProfilePage = lazy(() => import('./pages/MentorProfilePage'));
const LiveSessionsPage = lazy(() => import('./pages/LiveSessionsPage'));
const MyBookingsPage = lazy(() => import('./pages/MyBookingsPage'));
const SavedScholarshipsPage = lazy(() => import('./pages/SavedScholarshipsPage'));
const StudentProfilePage = lazy(() => import('./pages/StudentProfilePage'));
const MentorDashboardPage = lazy(() => import('./pages/MentorDashboardPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const ConnectionsPage = lazy(() => import('./pages/ConnectionsPage'));
const PostRequestPage = lazy(() => import('./pages/PostRequestPage'));
const BrowseRequestsPage = lazy(() => import('./pages/BrowseRequestsPage'));
const MyRequestsPage = lazy(() => import('./pages/MyRequestsPage'));
const MyApplicationsPage = lazy(() => import('./pages/MyApplicationsPage'));
const CommunityPage = lazy(() => import('./pages/CommunityPage'));
const QueriesPage = lazy(() => import('./pages/QueriesPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const AssistantPage = lazy(() => import('./pages/AssistantPage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));
const PublicStudentProfilePage = lazy(() => import('./pages/PublicStudentProfilePage'));

const homeFor = (user) =>
  user.role === 'admin' ? '/admin' : user.role === 'mentor' ? '/mentor-dashboard' : '/dashboard';

function FullScreenLoader({ label = 'Loading ScholarSphere…' }) {
  return (
    <div className="meridian flex min-h-screen items-center justify-center" role="status">
      <div className="text-center">
        <LogoMark className="mx-auto h-9 w-9 animate-live-pulse motion-reduce:animate-none" />
        <p className="mt-3 text-xs text-m-muted">{label}</p>
      </div>
    </div>
  );
}

// Protected Route Wrapper (unchanged rules)
const ProtectedRoute = ({ children, allowedRole = null }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRole && user.role !== allowedRole) return <Navigate to={homeFor(user)} replace />;
  return children;
};

// Route that redirects authenticated users to their dashboard
const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={homeFor(user)} replace />;
  return children;
};

const P = (el, role = null) => <ProtectedRoute allowedRole={role}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<FullScreenLoader />}>
              <Routes>
                {/* Public landing & auth (full-screen atlas) */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
                <Route path="/signup" element={<PublicOnlyRoute><SignupPage /></PublicOnlyRoute>} />

                {/* Everything else lives in the Meridian app shell */}
                <Route element={<AppShell />}>
                  {/* Student home: scholarship radar */}
                  <Route path="/dashboard" element={P(<RecommendationsFeed />, 'student')} />
                  <Route path="/recommendations" element={P(<RecommendationsFeed />, 'student')} />

                  {/* Scholarships */}
                  <Route path="/scholarships" element={<BrowseScholarshipsPage />} />
                  <Route path="/scholarships/:id" element={<ScholarshipDetailPage />} />
                  <Route path="/saved" element={P(<SavedScholarshipsPage />, 'student')} />

                  {/* Mentors */}
                  <Route path="/mentors" element={<MentorMarketplacePage />} />
                  <Route path="/mentors/:id" element={<MentorProfilePage />} />

                  {/* Calls, bookings, messages, notifications */}
                  <Route path="/live-sessions" element={P(<LiveSessionsPage />)} />
                  <Route path="/bookings" element={P(<MyBookingsPage />)} />
                  <Route path="/messages" element={P(<MessagesPage />)} />
                  <Route path="/notifications" element={P(<NotificationsPage />)} />

                  {/* Profiles & network */}
                  <Route path="/profile" element={P(<StudentProfilePage />, 'student')} />
                  <Route path="/connections" element={P(<ConnectionsPage />, 'student')} />
                  <Route path="/students/:id" element={<PublicStudentProfilePage />} />

                  {/* Services marketplace */}
                  <Route path="/post-request" element={P(<PostRequestPage />, 'student')} />
                  <Route path="/my-requests" element={P(<MyRequestsPage />, 'student')} />
                  <Route path="/browse-requests" element={P(<BrowseRequestsPage />, 'mentor')} />
                  <Route path="/my-applications" element={P(<MyApplicationsPage />, 'mentor')} />

                  {/* Mentor portal, community, advisor, queries, admin */}
                  <Route path="/mentor-dashboard" element={P(<MentorDashboardPage />, 'mentor')} />
                  <Route path="/community" element={<CommunityPage />} />
                  <Route path="/assistant" element={<AssistantPage />} />
                  <Route path="/queries" element={P(<QueriesPage />)} />
                  <Route path="/admin" element={P(<AdminDashboardPage />, 'admin')} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
