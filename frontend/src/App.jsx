import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { SocketProvider, SocketContext } from './context/SocketContext';
import { BlockchainProvider } from './context/BlockchainContext';
import { ToastProvider } from './components/ToastNotification';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Market from './pages/Market';
import Activity from './pages/Activity';
import Profile from './pages/Profile';
import { CloudOff } from 'lucide-react';

function PrivateRoute({ children, role }) {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="flex items-center justify-center h-full text-gray-400">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  // Case-insensitive role comparison
  if (role && user.role?.toLowerCase() !== role.toLowerCase()) return <Navigate to="/" />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BlockchainProvider>
          <SocketProvider>
            <div className="min-h-screen bg-background text-white flex flex-col relative">
              <Navbar />
              
              {/* Offline Indicator */}
              <OfflineBanner />

              <main className="flex-1 p-4 md:p-6 lg:p-8 pb-24 md:pb-8">
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/" element={
                    <PrivateRoute>
                      <AdminRedirect />
                    </PrivateRoute>
                  } />
                  <Route path="/market" element={
                    <PrivateRoute>
                      <Market />
                    </PrivateRoute>
                  } />
                  <Route path="/activity" element={
                    <PrivateRoute>
                      <Activity />
                    </PrivateRoute>
                  } />
                  <Route path="/profile" element={
                    <PrivateRoute>
                      <Profile />
                    </PrivateRoute>
                  } />
                  <Route path="/admin" element={
                    <PrivateRoute role="admin">
                      <AdminDashboard />
                    </PrivateRoute>
                  } />
                </Routes>
              </main>

              {/* Persistent Bottom Nav for Mobile */}
              <BottomNavWrapper />
            </div>
          </SocketProvider>
        </BlockchainProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

function BottomNavWrapper() {
  const { user } = useContext(AuthContext);
  if (!user) return null;
  return <BottomNav />;
}

function OfflineBanner() {
  const { connected } = useContext(SocketContext);
  if (connected) return null;
  return (
    <div className="bg-orange-500/20 border-b border-orange-500/30 py-1.5 px-4 flex items-center justify-center gap-2 text-[10px] font-bold text-orange-400 uppercase tracking-widest">
      <CloudOff className="h-3 w-3" />
      Offline Mode - Showing Cached Data
    </div>
  );
}

function AdminRedirect() {
  const { user } = useContext(AuthContext);
  if (user?.role?.toLowerCase() === 'admin') return <Navigate to="/admin" replace />;
  return <Dashboard />;
}

export default App;
