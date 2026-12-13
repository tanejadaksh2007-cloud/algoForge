import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProgressProvider } from './context/ProgressContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import PublicOnlyRoute from './components/PublicOnlyRoute';

// Code-split route pages with React.lazy for smaller initial bundle size
const HomePage = lazy(() => import('./pages/HomePage'));
const TopicPage = lazy(() => import('./pages/TopicPage'));
const NotesPage = lazy(() => import('./pages/NotesPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignUpPage = lazy(() => import('./pages/SignUpPage'));
const PersonalProblemsPage = lazy(() => import('./pages/PersonalProblemsPage'));
const ProblemExplorerPage = lazy(() => import('./pages/ProblemExplorerPage'));
const FaangPage = lazy(() => import('./pages/FaangPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite" style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ProgressProvider>
          <ToastProvider>
            <BrowserRouter
            basename={import.meta.env.BASE_URL}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Public-only authentication routes (redirect authenticated users away) */}
                  <Route element={<PublicOnlyRoute />}>
                    <Route path="login" element={<LoginPage />} />
                    <Route path="signup" element={<SignUpPage />} />
                  </Route>

                  {/* Protected dashboard routes (redirect unauthenticated users to /login) */}
                  <Route element={<ProtectedRoute />}>
                    <Route element={<Layout />}>
                      <Route index element={<HomePage />} />
                      <Route path="problems" element={<ProblemExplorerPage />} />
                      <Route path="faang" element={<FaangPage />} />
                      <Route path="topic/:topicId" element={<TopicPage />} />
                      <Route path="custom-problems" element={<PersonalProblemsPage />} />
                      <Route path="notes" element={<NotesPage />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Route>
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </ToastProvider>
        </ProgressProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
