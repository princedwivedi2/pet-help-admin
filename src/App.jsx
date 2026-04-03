import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Login from './pages/Login/Login';
import Loader from './components/common/Loader/Loader';
import Dashboard from './pages/Dashboard/Dashboard';
import Users from './pages/Users/Users';
import Vets from './pages/Vets/Vets';
import Pets from './pages/Pets/Pets';
import SosRequests from './pages/SOS/SosRequests';
import Appointments from './pages/Appointments/Appointments';
import Payments from './pages/Payments/Payments';
import AuditLogs from './pages/AuditLogs/AuditLogs';
import AdBanners from './pages/AdBanners/AdBanners';
import Subscriptions from './pages/Subscriptions/Subscriptions';
import FlaggedReviews from './pages/FlaggedReviews/FlaggedReviews';
import Blog from './pages/Blog/Blog';
import Community from './pages/Community/Community';
import Guides from './pages/Guides/Guides';
import Reports from './pages/Reports/Reports';
import Settings from './pages/Settings/Settings';
import { useAuth } from './hooks/useAuth';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Loader fullPage />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="vets" element={<Vets />} />
        <Route path="pets" element={<Pets />} />
        <Route path="sos" element={<SosRequests />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="payments" element={<Payments />} />
        <Route path="audit-logs" element={<AuditLogs />} />
        <Route path="ad-banners" element={<AdBanners />} />
        <Route path="subscriptions" element={<Subscriptions />} />
        <Route path="reviews-flagged" element={<FlaggedReviews />} />
        <Route path="blog" element={<Blog />} />
        <Route path="community" element={<Community />} />
        <Route path="guides" element={<Guides />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
