import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { LogOut, Zap, User, LayoutDashboard, Settings, X, CheckCircle } from 'lucide-react';

const Navbar = () => {
  const { user, logout, updateProfile, deleteAccount } = useContext(AuthContext);
  const { connected } = useContext(SocketContext);
  const navigate = useNavigate();

  const [showSettings, setShowSettings] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newWallet, setNewWallet] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const openSettings = () => {
    setNewUsername(user?.username || '');
    setNewWallet(user?.walletAddress || '');
    setSaveMsg('');
    setConfirmDelete(false);
    setShowSettings(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');
    try {
      await updateProfile(newUsername, newWallet);
      setSaveMsg('Profile updated successfully!');
      setTimeout(() => setShowSettings(false), 1200);
    } catch (err) {
      setSaveMsg(err.response?.data?.error || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteAccount();
      navigate('/login');
    } catch (err) {
      setSaveMsg(err.response?.data?.error || 'Deletion failed.');
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <nav className="glass border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-6">
              <Link to="/" className="flex items-center space-x-2">
                <Zap className="h-8 w-8 text-blue-400" />
                <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-400">
                  ENERCHAIN
                </span>
              </Link>

              {user && (
                <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1 rounded-full text-xs font-medium border border-white/10">
                  <div className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`}></div>
                  <span className={connected ? 'text-emerald-400' : 'text-red-400'}>
                    {connected ? 'Live' : 'Offline'}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {user ? (
                <>
                  {user.role === 'Admin' && (
                    <Link
                      to="/admin"
                      className="hidden md:flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-white bg-white/5 px-3 py-1.5 rounded-lg border border-white/10 transition-all hover:bg-white/10"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Admin Panel
                    </Link>
                  )}
                  <div className="hidden md:flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-300">{user.username}</span>
                    <span className="text-xs text-gray-500">({user.role})</span>
                  </div>
                  <button
                    onClick={openSettings}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                    title="Profile Settings"
                  >
                    <Settings className="h-5 w-5" />
                  </button>
                  <button
                    onClick={handleLogout}
                    className="hidden md:block p-2 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </>
              ) : (
                <Link to="/login" className="flex items-center space-x-1 text-sm font-medium hover:text-primary transition-colors">
                  <User className="h-5 w-5" />
                  <span>Login</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Profile Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass border border-white/10 rounded-2xl p-8 max-w-md w-full relative">
            <button
              onClick={() => setShowSettings(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="h-12 w-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <User className="h-6 w-6 text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Profile Settings</h3>
                <p className="text-xs text-gray-400">Update your account details</p>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 block mb-1 font-medium uppercase tracking-wider">Username</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={e => setNewUsername(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="New username"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1 font-medium uppercase tracking-wider">Wallet Address</label>
                <input
                  type="text"
                  value={newWallet}
                  onChange={e => setNewWallet(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl py-3 px-4 text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="0x..."
                />
                <p className="text-xs text-gray-500 mt-1">Leave blank to keep current wallet address</p>
              </div>

              {/* Danger Zone */}
              <div className="mt-2 pt-4 border-t border-white/10">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-medium py-2.5 rounded-xl transition-all text-sm"
                  >
                    🗑 Delete My Account
                  </button>
                ) : (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 space-y-3">
                    <p className="text-sm text-red-300 font-medium text-center">⚠️ This cannot be undone. Are you sure?</p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="flex-1 bg-white/10 hover:bg-white/20 text-gray-300 font-medium py-2 rounded-lg transition-all text-sm"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleDelete}
                        disabled={deleting}
                        className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-2 rounded-lg transition-all text-sm"
                      >
                        {deleting ? 'Deleting...' : 'Yes, Delete'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {saveMsg && (
                <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
                  saveMsg.includes('success') 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>
                  {saveMsg.includes('success') && <CheckCircle className="h-4 w-4" />}
                  {saveMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all flex justify-center items-center"
              >
                {saving ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
