import React, { useContext, useState, useEffect } from 'react';
import { BlockchainContext } from '../context/BlockchainContext';
import { AuthContext } from '../context/AuthContext';
import Marketplace from '../components/Marketplace';
import InventoryControl from '../components/InventoryControl';
import { ShoppingBag } from 'lucide-react';

const MarketPage = () => {
  const { 
    account, 
    orders, 
    buyOrder, 
    createOrder,
    cancelOrder, 
    addEnergyBalance, 
    contract: bcContract 
  } = useContext(BlockchainContext);
  const { user } = useContext(AuthContext);
  
  const [loading, setLoading] = useState(false);
  const [gridBalance, setGridBalance] = useState(0);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    const fetchBalance = async () => {
      if (bcContract && account) {
        try {
          const info = await bcContract.users(account);
          setGridBalance(Number(info.energyBalance));
          setIsRegistered(info.isRegistered);
        } catch (err) {
          console.error("Failed to fetch balance:", err);
        }
      }
    };
    fetchBalance();
  }, [bcContract, account, orders]);

  const handleBuy = async (id) => {
    setLoading(true);
    try {
      await buyOrder(id);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    setLoading(true);
    try {
      await cancelOrder(id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (amount, price) => {
    setLoading(true);
    try {
      await createOrder(amount, price);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    const val = prompt("Enter energy amount (kWh) to sync from your hardware:");
    if (!val) return;
    setLoading(true);
    try {
      await addEnergyBalance(val);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <ShoppingBag className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Marketplace</h1>
          <p className="text-xs text-gray-500">P2P Energy Trading Terminal</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Marketplace orders={orders} handleBuy={handleBuy} handleCancel={handleCancel} loading={loading} account={account} />
        
        {user?.role === 'Prosumer' && (
          <InventoryControl 
            user={user} 
            loading={loading} 
            isRegistered={isRegistered} 
            handleCreateOrder={handleCreate} 
            handleAddEnergy={handleAdd} 
            gridBalance={gridBalance} 
          />
        )}
      </div>
    </div>
  );
};

export default MarketPage;
