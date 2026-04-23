import React, { useContext } from 'react';
import { BlockchainContext } from '../context/BlockchainContext';
import TransactionList from '../components/TransactionList';
import { Activity as ActivityIcon, History } from 'lucide-react';

const ActivityPage = () => {
  const { transactions } = useContext(BlockchainContext);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="h-10 w-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
          <ActivityIcon className="h-6 w-6 text-orange-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Grid Activity</h1>
          <p className="text-xs text-gray-500">Live transaction and system log</p>
        </div>
      </div>

      <div className="glass p-6 rounded-xl border border-white/5 bg-gradient-to-br from-indigo-500/5 to-transparent">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-medium text-gray-200 flex items-center gap-2">
            <History className="h-5 w-5 text-gray-400" /> Historical Trades
          </h3>
          <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-emerald-400 font-bold uppercase tracking-widest">
            On-Chain Verified
          </span>
        </div>
        
        <TransactionList transactions={transactions} />
      </div>
    </div>
  );
};

export default ActivityPage;
