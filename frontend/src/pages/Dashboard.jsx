import React, { useContext, useState, useEffect } from 'react';
import { SocketContext } from '../context/SocketContext';
import { BlockchainContext } from '../context/BlockchainContext';
import { AuthContext } from '../context/AuthContext';
import LiveGridMonitor from '../components/LiveGridMonitor';
import { Cpu, Wallet, ExternalLink, ShieldAlert } from 'lucide-react';

const Dashboard = () => {
  const { iotData } = useContext(SocketContext);
  const { 
    account, 
    error: bcError, 
    contract: bcContract
  } = useContext(BlockchainContext);
  const { user } = useContext(AuthContext);

  const [gridRegistryInfo, setGridRegistryInfo] = useState({ energy: 0, tokens: 0, isRegistered: false });

  useEffect(() => {
    const fetchGridInfo = async () => {
      if (bcContract && account) {
        try {
           const info = await bcContract.users(account);
           setGridRegistryInfo({
             energy: Number(info.energyBalance),
             tokens: Number(info.tokenBalance),
             isRegistered: info.isRegistered
           });
        } catch (err) {
           console.error("Failed to fetch grid info:", err);
        }
      }
    };
    fetchGridInfo();
  }, [bcContract, account]);

  const latestData = iotData.length > 0 ? iotData[iotData.length - 1] : { voltage: 0, current: 0, power: 0 };
  const chartData = iotData.length > 0 ? iotData : [{ timestamp: Date.now(), power: 0, voltage: 0, current: 0 }];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <p className="text-[10px] text-primary font-bold uppercase tracking-[0.2em] mb-1">Live Smart Grid</p>
          <h1 className="text-3xl font-bold text-white tracking-tight">System Node</h1>
        </div>
        
        <div className="flex items-center gap-3 bg-white/5 p-1 rounded-xl border border-white/10">
           <div className="px-3 py-1 bg-primary/10 rounded-lg text-primary text-[10px] font-bold">NODE:ACTIVE</div>
           <div className="h-4 w-[1px] bg-white/10"></div>
           <div className="pr-3 text-[10px] text-gray-500 font-mono">{account ? `${account.substring(0,6)}...` : 'DISCONNECTED'}</div>
        </div>
      </div>

      {bcError && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-3 rounded-xl text-sm flex items-center gap-2">
          <ShieldAlert className="h-4 w-4" /> {bcError}
        </div>
      )}

      {!gridRegistryInfo.isRegistered && account && (
        <div className="bg-orange-500/10 border border-orange-500/30 text-orange-200 p-4 rounded-2xl text-xs flex items-center gap-3">
           <ShieldAlert className="h-5 w-5 text-orange-400" />
           <p>Your hardware node is <strong>unauthorized</strong>. Please request admin activation to participate in P2P trading.</p>
        </div>
      )}

      <LiveGridMonitor latestData={latestData} chartData={chartData} gridEnergy={gridRegistryInfo.energy} />

      {/* Hardware Details (Secondary) */}
      <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Cpu className="h-4 w-4 text-primary" /> Technical Node Specifications
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="space-y-1">
              <p className="text-[10px] text-gray-500 uppercase font-bold">Frequency</p>
              <p className="text-lg font-mono text-white">50.02 <span className="text-xs opacity-40">Hz</span></p>
           </div>
           <div className="space-y-1">
              <p className="text-[10px] text-gray-500 uppercase font-bold">Power Factor</p>
              <p className="text-lg font-mono text-white">0.98 <span className="text-xs opacity-40">PF</span></p>
           </div>
           <div className="space-y-1">
              <p className="text-[10px] text-gray-500 uppercase font-bold">IP Address</p>
              <p className="text-lg font-mono text-white">192.168.1.144</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
