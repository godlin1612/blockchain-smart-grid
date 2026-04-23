import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { BlockchainContext } from '../context/BlockchainContext';
import { User, Wallet, LogOut, Shield, DollarSign, ExternalLink, Link as LinkIcon, AlertCircle, Bell, BellRing } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import InstallPWA from '../components/InstallPWA';

const ProfilePage = () => {
  const { user, logout, updateProfile } = useContext(AuthContext);
  const { 
    account, 
    connectWallet, 
    disconnectWallet, 
    depositTokens,
    error: bcError 
  } = useContext(BlockchainContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState(Notification?.permission || 'default');

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      alert("This browser does not support desktop notification");
      return;
    }
    const permission = await Notification.requestPermission();
    setNotificationStatus(permission);
    if (permission === "granted") {
      new Notification("Notifications Enabled", {
        body: "You will now receive alerts for energy trades.",
        icon: "/logo.png"
      });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleLink = async () => {
    if (!account) return;
    setLoading(true);
    try {
       await updateProfile(user.username, account);
    } catch (err) {
       console.error(err);
    } finally {
       setLoading(false);
    }
  };

  const handleDeposit = async () => {
    const val = prompt("Enter amount of ENER-Tokens to deposit:");
    if (!val) return;
    setLoading(true);
    try {
      await depositTokens(val);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isWalletUnlinked = account && !user?.walletAddress;
  const isWalletMismatch = account && user?.walletAddress && account.toLowerCase() !== user.walletAddress.toLowerCase();

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="h-16 w-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
          <User className="h-8 w-8 text-indigo-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">{user?.username}</h1>
          <p className="text-sm text-gray-500 flex items-center gap-1.5 uppercase tracking-widest font-bold">
            <Shield className="h-3 w-3" /> {user?.role} Account
          </p>
        </div>
      </div>

      {/* Wallet Management Card */}
      <div className="glass p-8 rounded-2xl border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10">
          <Wallet className="h-24 w-24" />
        </div>
        
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <Wallet className="h-5 w-5 text-blue-400" /> Blockchain Wallet
        </h3>

        {account ? (
          <div className="space-y-6 relative z-10">
            <div className="bg-black/30 rounded-2xl p-6 border border-white/5">
              <p className="text-[10px] text-gray-500 uppercase font-bold mb-2">Connected Address</p>
              <div className="flex items-center justify-between">
                <p className="text-sm font-mono text-emerald-400 break-all">{account}</p>
                <a 
                  href={`https://amoy.polygonscan.com/address/${account}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-2 hover:bg-white/5 rounded-lg text-gray-500 hover:text-white transition-all"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            {(isWalletUnlinked || isWalletMismatch) && (
              <div className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-center gap-4 ${isWalletMismatch ? 'bg-orange-500/10 border-orange-500/30' : 'bg-blue-500/10 border-blue-500/30'}`}>
                <div className="flex items-center gap-3">
                  <AlertCircle className={`h-5 w-5 ${isWalletMismatch ? 'text-orange-400' : 'text-blue-400'}`} />
                  <p className="text-xs text-gray-300">
                    {isWalletMismatch ? "This wallet doesn't match your profile." : "Link this wallet to your prosumer profile."}
                  </p>
                </div>
                <button 
                  onClick={handleLink}
                  disabled={loading}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-[10px] font-bold uppercase tracking-wider text-white transition-all"
                >
                  {isWalletMismatch ? 'Update Profile' : 'Link Wallet'}
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 pt-4">
              <button 
                onClick={handleDeposit}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <DollarSign className="h-4 w-4" /> Deposit Tokens
              </button>
              <button 
                onClick={disconnectWallet}
                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 border border-red-500/20"
              >
                <LogOut className="h-4 w-4" /> Disconnect
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-10 space-y-4">
            <div className="h-16 w-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Wallet className="h-8 w-8 text-blue-400" />
            </div>
            <p className="text-gray-400 text-sm">No wallet connected. Connect to interact with the grid.</p>
            <button 
              onClick={connectWallet}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/20"
            >
              Connect MetaMask
            </button>
          </div>
        )}
      </div>

      {/* App Stats / Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Shield className="h-4 w-4 text-purple-400" /> Account Security
          </h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            Your energy data is signed by your local node and verified by your private key. 
          </p>
          <button 
            onClick={handleLogout}
            className="w-full py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-gray-400 hover:text-white transition-all text-xs font-bold"
          >
            Logout session
          </button>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
             <Bell className="h-4 w-4 text-pink-400" /> Notifications
          </h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            Get alerts for successful trades and grid events when the app is in the background.
          </p>
          <button 
            onClick={requestNotificationPermission}
            disabled={notificationStatus === 'granted'}
            className={`w-full py-2.5 rounded-xl border transition-all text-xs font-bold flex justify-center items-center gap-2 ${
              notificationStatus === 'granted' 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 opacity-50 cursor-not-allowed' 
                : 'border-pink-500/30 hover:bg-pink-500/10 text-pink-400'
            }`}
          >
            {notificationStatus === 'granted' ? <><BellRing className="h-4 w-4" /> Enabled</> : 'Enable Notifications'}
          </button>
        </div>

        <div className="glass p-6 md:col-span-2 rounded-2xl border border-white/5 flex flex-col justify-center items-center text-center space-y-3">
          <div className="h-12 w-12 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400">
             <LinkIcon className="h-6 w-6" />
          </div>
          <p className="text-xs text-indigo-200/60 font-medium">Native App Integrated</p>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">ENERCHAIN v1.0.4-PRO</p>
        </div>
      </div>

      {/* PWA Install Banner */}
      <InstallPWA />
    </div>
  );
};

export default ProfilePage;
