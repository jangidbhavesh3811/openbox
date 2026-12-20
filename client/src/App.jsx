import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import GuestRoute from './components/GuestRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Home from './pages/Home.jsx';
import Dashboard from './pages/Dashboard.jsx';
import SharedWithMe from './pages/SharedWithMe.jsx';
import Settings from './pages/Settings.jsx';

export default function App() {
  const { user } = useAuth();
  return (
    // key: a different person logging in starts every page fresh, so one user's data is never left on screen
    <Routes key={user ? user.user_id : 'guest'}>
      {/* Only for people who are NOT logged in */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* The home address: landing page for visitors, file browser for logged-in people */}
      <Route path="/" element={<Home />} />

      {/* Only for logged-in people */}
      <Route element={<ProtectedRoute />}>
        <Route path="/folder/:folderId" element={<Dashboard />} />
        <Route path="/shared" element={<SharedWithMe />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
