import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProductionProvider } from './context/ProductionContext';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import ProtectedRoute from './components/shared/ProtectedRoute';
import { PageLoader } from './components/ui/Loader';
import './styles/global.css';
import styles from './App.module.css';

// Lazy-loaded pages (React.lazy + Suspense)
const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ShotList = lazy(() => import('./pages/ShotList'));
const GearTracker = lazy(() => import('./pages/GearTracker'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Layout for authenticated pages (with sidebar)
const AppLayout = () => (
  <div className={styles.appLayout}>
    <Sidebar />
    <main className={styles.appMain}>
      <Outlet />
    </main>
  </div>
);

// Layout for public pages (no sidebar)
const PublicLayout = () => (
  <main>
    <Outlet />
  </main>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <ProductionProvider>
          <Navbar />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
              </Route>

              {/* Protected Routes with Sidebar */}
              <Route element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/production/:id/shots" element={<ShotList />} />
                <Route path="/production/:id/gear" element={<GearTracker />} />
              </Route>

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ProductionProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
