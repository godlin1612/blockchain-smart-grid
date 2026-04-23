import React from 'react';
import { ExternalLink, Hash, Clock, ArrowRightLeft } from 'lucide-react';

const TransactionList = ({ transactions }) => {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500 italic text-sm">
        No blockchain events found in the grid registry.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((tx, idx) => (
        <div key={tx.hash || idx} className="glass-dark p-4 rounded-xl border border-white/5 group hover:border-white/10 transition-all">
          <div className="flex justify-between items-start mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <ArrowRightLeft className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Transaction ID</p>
                <p className="text-xs font-mono text-gray-300">#{tx.id || 'N/A'}</p>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <p className="text-sm font-bold text-emerald-400">+{tx.amount} <span className="text-[10px] opacity-70">kWh</span></p>
              <p className="text-[10px] text-gray-500 font-mono">{tx.totalCost} Tokens</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pb-3 mb-3 border-b border-white/5">
             <div className="space-y-1">
                <p className="text-[8px] text-gray-500 uppercase font-bold tracking-tighter">Buyer</p>
                <p className="text-[10px] font-mono text-gray-400 truncate">{tx.buyer || '0x00...000'}</p>
             </div>
             <div className="space-y-1 text-right">
                <p className="text-[8px] text-gray-500 uppercase font-bold tracking-tighter">Seller</p>
                <p className="text-[10px] font-mono text-gray-400 truncate">{tx.seller || tx.to || '0x00...000'}</p>
             </div>
          </div>

          <div className="flex justify-between items-center text-[10px] text-gray-500">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3 w-3" />
              <span>{new Date(tx.timestamp).toLocaleTimeString()}</span>
            </div>
            <a 
              href={`https://amoy.polygonscan.com/tx/${tx.hash}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-primary hover:text-blue-400 transition-colors font-bold uppercase tracking-tighter"
            >
              <Hash className="h-3 w-3" />
              View on Explorer
              <ExternalLink className="h-2 w-2" />
            </a>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TransactionList;
