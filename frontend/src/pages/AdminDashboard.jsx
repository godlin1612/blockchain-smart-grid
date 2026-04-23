import React, { useContext, useEffect, useState } from 'react';
import { SocketContext } from '../context/SocketContext';
import { Users, Activity, BarChart2, ShieldAlert, Cpu, Wallet } from 'lucide-react';
import axios from 'axios';
import { BlockchainContext } from '../context/BlockchainContext';
import { useToast } from '../components/ToastNotification';

const AdminDashboard = () => {
  const { gridStats } = useContext(SocketContext);
  const [data, setData] = useState({ activeUsers: [], totalLoad: 0, totalRegistered: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { registerUserOnGrid, account, connectWallet, contract: bcContract } = useContext(BlockchainContext);
  const [onChainUsers, setOnChainUsers] = useState({});

  const [syncing, setSyncing] = useState(null);
  const { showToast } = useToast();

  const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_URL}/api/admin/system-stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data);
      } catch (err) {
        console.error("Failed to fetch stats:", err);
        setError("Unauthorized or server error.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [API_URL]);

  useEffect(() => {
    const checkOnChain = async () => {
      if (bcContract && data.activeUsers.length > 0) {
        const status = {};
        for (const u of data.activeUsers) {
          if (u.walletAddress) {
            try {
              const userInfo = await bcContract.users(u.walletAddress);
              status[u.walletAddress] = userInfo.isRegistered;
            } catch (err) {
              console.error(err);
            }
          }
        }
        setOnChainUsers(status);
      }
    };
    checkOnChain();
  }, [bcContract, data.activeUsers]);

  const handleRegisterOnGrid = async (userAddress, role) => {
    if (!account) return alert('Please connect your Admin wallet first!');
    if (!userAddress || userAddress === 'No Wallet') return alert('This user has not linked a wallet yet.');
    if (onChainUsers[userAddress]) {
       showToast("This node is already active on the grid.", "info");
       return;
    }
    
    setSyncing(userAddress);
    try {
       await registerUserOnGrid(userAddress, role);
       // Update local state after success
       setOnChainUsers(prev => ({ ...prev, [userAddress]: true }));
    } catch (err) {
       console.error(err);
    } finally {
       syncing !== userAddress && setSyncing(null);
    }
  };

  if (error) return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center">
      <ShieldAlert className="h-16 w-16 text-red-500 mb-4" />
      <h2 className="text-2xl font-bold text-white mb-2 underline underline-offset-8 decoration-red-500">Access Denied</h2>
      <p className="text-gray-400">{error}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">System Administration</h1>
          <p className="text-gray-400 mt-1">Global grid oversight and user management.</p>
        </div>
        {!account ? (
           <button
             onClick={connectWallet}
             className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20"
           >
             <Wallet className="h-5 w-5" /> Connect Admin Wallet
           </button>
        ) : (
           <div className="glass px-4 py-2.5 rounded-xl border border-emerald-500/30 flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-xs font-mono text-emerald-400">{account.substring(0,6)}...{account.slice(-4)}</span>
           </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-xl border border-white/5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 font-medium mb-1">Total Grid Load</p>
            <h3 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400">
              {(gridStats?.totalLoad || data.totalLoad).toFixed(2)} <span className="text-sm text-gray-500">kW</span>
            </h3>
          </div>
          <div className="h-14 w-14 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400">
            <Activity className="h-7 w-7" />
          </div>
        </div>

        <div className="glass p-6 rounded-xl border border-white/5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 font-medium mb-1">Registered Users</p>
            <h3 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
              {data.totalRegistered}
            </h3>
          </div>
          <div className="h-14 w-14 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400">
            <Users className="h-7 w-7" />
          </div>
        </div>

        <div className="glass p-6 rounded-xl border border-white/5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 font-medium mb-1">Daily Transactions</p>
            <h3 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
              {Math.floor(Math.random() * 50) + 10} {/* Placeholder for tx count */}
            </h3>
          </div>
          <div className="h-14 w-14 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <BarChart2 className="h-7 w-7" />
          </div>
        </div>
      </div>

      <div className="glass rounded-xl shadow-lg border border-white/5 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 bg-white/5 flex items-center gap-2">
          <Users className="h-5 w-5 text-gray-400" />
          <h3 className="text-lg font-medium text-gray-200">Registered Components</h3>
        </div>
        
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading user registry...</div>
        ) : data.activeUsers.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No registered users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs font-semibold text-gray-400 uppercase tracking-widest bg-black/20">
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Wallet</th>
                  <th className="px-6 py-4 text-center">Role</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.activeUsers.map((u, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-200">{u.username}</span>
                        <span className="text-[10px] text-gray-500">{u._id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-gray-400">
                      {u.walletAddress || 'No Wallet'}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${u.role === 'Admin' ? 'bg-red-500/20 text-red-500' : 'bg-blue-500/20 text-blue-400'}`}>
                        {u.role}
                      </span>
                    </td>
                     <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleRegisterOnGrid(u.walletAddress, u.role)}
                          disabled={syncing === u.walletAddress || !u.walletAddress || u.walletAddress === 'No Wallet' || onChainUsers[u.walletAddress]}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all text-[10px] font-bold disabled:opacity-30 uppercase tracking-tighter ${
                            onChainUsers[u.walletAddress] 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                              : 'bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white'
                          }`}
                        >
                          {onChainUsers[u.walletAddress] ? (
                            <>
                              <ShieldAlert className="h-3 w-3" /> Already Active
                            </>
                          ) : (
                            <>
                              <Cpu className="h-3 w-3" /> 
                              {syncing === u.walletAddress ? 'Syncing...' : 'Activate on Grid'}
                            </>
                          )}
                        </button>
                     </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
