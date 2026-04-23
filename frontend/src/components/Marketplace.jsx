import React from 'react';
import { ShoppingCart } from 'lucide-react';

const Marketplace = ({ orders, handleBuy, handleCancel, loading, account }) => {
  return (
    <div className="glass p-6 rounded-xl border border-white/5">
      <h3 className="text-lg font-medium text-gray-200 mb-4 flex items-center gap-2">
        <ShoppingCart className="h-5 w-5 text-primary" /> Available Energy Orders
      </h3>
      {orders.length === 0 ? (
        <p className="text-gray-500 text-sm italic">No active orders in the grid currently.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
          {orders.map(order => {
            const isSeller = order.seller.toLowerCase() === account?.toLowerCase();
            return (
              <div key={order.id} className="bg-white/5 p-4 rounded-xl border border-white/10 flex justify-between items-center group hover:border-primary/30 transition-all">
                <div>
                  <p className="text-sm font-bold text-white group-hover:text-primary transition-colors">{order.amountKwh} kWh</p>
                  <p className="text-xs text-gray-400">{order.pricePerKwh} tokens/kWh</p>
                  <p className="text-[10px] text-gray-500 font-mono mt-1">Seller: {order.seller.substring(0,8)}...{order.seller.slice(-4)}</p>
                </div>
                {isSeller ? (
                  <button 
                    onClick={() => handleCancel(order.id)}
                    disabled={loading}
                    className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 px-4 py-2 rounded-lg text-[10px] font-bold transition-all transform active:scale-95"
                  >
                    Cancel Order
                  </button>
                ) : (
                  <button 
                    onClick={() => handleBuy(order.id)}
                    disabled={loading}
                    className="bg-primary hover:bg-blue-600 disabled:opacity-30 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-xs font-bold transition-all transform active:scale-95"
                  >
                    Buy Now
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Marketplace;
