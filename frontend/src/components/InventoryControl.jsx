import React, { useState } from 'react';
import { Activity, PlusCircle, Cpu, RefreshCw, Zap } from 'lucide-react';

const InventoryControl = ({ 
  user, 
  loading, 
  isRegistered, 
  handleCreateOrder, 
  handleAddEnergy, 
  gridBalance 
}) => {
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    handleCreateOrder(amount, price);
    setAmount('');
    setPrice('');
  };

  const simulateSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
  };

  if (user?.role !== 'Prosumer') return null;

  return (
    <div className="space-y-6">
      {/* Hardware Sync Panel */}
      <div className="glass p-6 rounded-xl border border-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-40 transition-opacity">
          <Cpu className="h-12 w-12 text-purple-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-200 mb-4 flex items-center gap-2">
          <Cpu className="h-5 w-5 text-purple-400" /> Hardware Gateway
        </h3>
        <p className="text-xs text-gray-400 mb-4 leading-relaxed">
          Sync your local energy meter to provably record production on the blockchain. 
        </p>
        
        <div className="flex gap-3">
          <button 
            onClick={handleAddEnergy}
            disabled={loading || !isRegistered}
            className="flex-1 glass bg-purple-500/10 hover:bg-purple-500/20 text-purple-200 font-bold py-2.5 rounded-lg text-xs border border-purple-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-30"
          >
            <PlusCircle className="h-4 w-4" /> Add Produced Energy
          </button>
          <button 
            onClick={simulateSync}
            disabled={isSyncing}
            className="p-2.5 rounded-lg border border-white/10 hover:bg-white/5 transition-all"
            title="Sync with IoT Device"
          >
            <RefreshCw className={`h-4 w-4 text-gray-400 ${isSyncing ? 'animate-spin text-purple-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Selling Form */}
      <div className="glass p-6 rounded-xl border border-white/5 bg-gradient-to-br from-emerald-500/5 to-transparent">
        <h3 className="text-lg font-medium text-gray-200 mb-4 flex items-center gap-2">
          <Zap className="h-5 w-5 text-emerald-400" /> List Energy for Sale
        </h3>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block mb-1">Available to List</label>
            <p className="text-xl font-mono text-emerald-400">{gridBalance} <span className="text-xs">kWh</span></p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block mb-1">Amount (kWh)</label>
              <input 
                type="number" 
                value={amount} 
                onChange={e => setAmount(e.target.value)} 
                className="w-full bg-black/40 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-emerald-500/50 outline-none transition-all font-mono" 
                placeholder="0" 
                required 
              />
            </div>
            <div>
              <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block mb-1">Price (Tkn/kWh)</label>
              <input 
                type="number" 
                value={price} 
                onChange={e => setPrice(e.target.value)} 
                className="w-full bg-black/40 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-emerald-500/50 outline-none transition-all font-mono" 
                placeholder="0" 
                required 
              />
            </div>
          </div>
          <button 
            type="submit" 
            disabled={loading || !isRegistered || !gridBalance} 
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-30 disabled:grayscale text-white font-bold py-2.5 rounded-lg text-sm transition-all shadow-lg shadow-emerald-500/10"
          >
            Create Sell Order
          </button>
        </form>
      </div>
    </div>
  );
};

export default InventoryControl;
