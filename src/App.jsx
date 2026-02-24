import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Users from './pages/Users/Users';
import Vets from './pages/Vets/Vets';
import Pets from './pages/Pets/Pets';
import SosRequests from './pages/SOS/SosRequests';
import Appointments from './pages/Appointments/Appointments';
import Blog from './pages/Blog/Blog';
import Community from './pages/Community/Community';
import Reports from './pages/Reports/Reports';
import Settings from './pages/Settings/Settings';
import { useAuth } from './hooks/useAuth';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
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
        <Route path="blog" element={<Blog />} />
        <Route path="community" element={<Community />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
