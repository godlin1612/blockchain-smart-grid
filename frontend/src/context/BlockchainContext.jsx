import React, { createContext, useState, useEffect, useContext } from 'react';
import { ethers } from 'ethers';
import { AuthContext } from './AuthContext';
import { useToast } from '../components/ToastNotification';
import SmartGridArtifact from '../../../blockchain/artifacts/contracts/SmartGrid.sol/SmartGrid.json';

export const BlockchainContext = createContext();

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const BlockchainProvider = ({ children }) => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState("");
  const [error, setError] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [orders, setOrders] = useState([]);
  const { user } = useContext(AuthContext);
  const { showToast, removeToast } = useToast();

  const disconnectWallet = () => {
    setAccount("");
    setProvider(null);
    setSigner(null);
    setContract(null);
    setTransactions([]);
    setError("");
  };

  useEffect(() => {
    if (!user) {
      disconnectWallet();
    }
  }, [user]);

  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          // Refresh contract/signer if already connected
          if (provider) {
            connectWallet();
          }
        } else {
          disconnectWallet();
        }
      };

      const handleChainChanged = () => {
        window.location.reload();
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, [provider, user]);
  const checkNetwork = async () => {
    const isLocal = import.meta.env.VITE_NETWORK_NAME === 'Localhost';
    const targetChainId = isLocal ? '0x7a69' : '0x13882'; // 31337 vs 80002

    const currentChainId = await window.ethereum.request({ method: 'eth_chainId' });
    
    if (currentChainId !== targetChainId) {
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: targetChainId }],
        });
      } catch (switchError) {
        // This error code indicates that the chain has not been added to MetaMask.
        if (switchError.code === 4902) {
          if (isLocal) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: targetChainId,
                chainName: 'Hardhat Localhost',
                nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                rpcUrls: ['http://127.0.0.1:8545']
              }],
            });
          } else {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: targetChainId,
                chainName: 'Polygon Amoy Testnet',
                nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
                rpcUrls: ['https://rpc-amoy.polygon.technology'],
                blockExplorerUrls: ['https://amoy.polygonscan.com']
              }],
            });
          }
        }
      }
    }
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        await checkNetwork();
        const _provider = new ethers.BrowserProvider(window.ethereum);
        await _provider.send("eth_requestAccounts", []);
        const _signer = await _provider.getSigner();
        const _account = await _signer.getAddress();
        const _contract = new ethers.Contract(CONTRACT_ADDRESS, SmartGridArtifact.abi, _signer);
        
        setProvider(_provider);
        setSigner(_signer);
        setAccount(_account);
        setContract(_contract);
        
        // Initial fetch
        fetchOrders(_contract);
        syncHistoricalEvents(_contract);
        setupEventListeners(_contract);
      } catch (err) {
        setError("Failed to connect wallet.");
        console.error(err);
      }
    } else {
      setError("Please install MetaMask!");
    }
  };

  const fetchOrders = async (_contract) => {
    try {
      const nextId = await _contract.nextOrderId();
      const allOrders = [];
      for (let i = 0; i < nextId; i++) {
        const order = await _contract.tradeOrders(i);
        if (order.isActive) {
          allOrders.push({
            id: Number(order.id),
            seller: order.seller,
            amountKwh: ethers.formatUnits(order.amountKwh, 0), // Use kWh as simple units or parseUnits
            pricePerKwh: ethers.formatUnits(order.pricePerKwh, 0),
            isActive: order.isActive
          });
        }
      }
      setOrders(allOrders);
      return allOrders;
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      return [];
    }
  };

  const syncHistoricalEvents = async (_contract) => {
    try {
      const filter = _contract.filters.TradeExecuted();
      const events = await _contract.queryFilter(filter, -1000); // Look back ~1000 blocks
      
      const history = events.map(event => ({
        id: event.args[0].toString(),
        buyer: event.args[1],
        seller: event.args[2],
        amount: event.args[3].toString(),
        totalCost: event.args[4].toString(),
        timestamp: Date.now(), // Real block time would require getBlock()
        hash: event.transactionHash
      })).reverse().slice(0, 50);
      
      setTransactions(history);
    } catch (err) {
      console.error("Failed to sync history:", err);
    }
  };

  const setupEventListeners = (_contract) => {
    _contract.on("TradeExecuted", (orderId, buyer, seller, amount, totalCost, event) => {
      const newTx = {
        id: orderId.toString(),
        buyer,
        seller,
        amount: amount.toString(),
        totalCost: totalCost.toString(),
        timestamp: Date.now(),
        hash: event.log.transactionHash
      };
      setTransactions(prev => {
        const unique = [newTx, ...prev].filter((v,i,a)=>a.findIndex(t=>(t.hash === v.hash))===i);
        return unique.slice(0, 50);
      });
      fetchOrders(_contract);
    });

    _contract.on("TradeOrderCreated", (orderId, seller, amount, price) => {
      fetchOrders(_contract);
    });

    _contract.on("OrderCancelled", (orderId, seller) => {
      fetchOrders(_contract);
    });
  };

  const wrapTx = async (txFn, ...args) => {
    const toastId = showToast("Transaction pending...", "loading");
    try {
      const isLocal = import.meta.env.VITE_NETWORK_NAME === 'Localhost';
      const options = {};
      
      if (!isLocal) {
        // Fetch dynamic gas price to prevent "below minimum" errors
        const feeData = await provider.getFeeData();
        
        // Amoy often requires at least 25 Gwei tip during spikes
        const minTip = ethers.parseUnits("30", "gwei"); 
        
        if (feeData.maxPriorityFeePerGas) {
          options.maxPriorityFeePerGas = feeData.maxPriorityFeePerGas > minTip 
            ? feeData.maxPriorityFeePerGas * 2n 
            : minTip;
          
          if (feeData.maxFeePerGas) {
            options.maxFeePerGas = feeData.maxFeePerGas + (options.maxPriorityFeePerGas);
          }
        } else {
          options.maxPriorityFeePerGas = minTip;
          options.maxFeePerGas = minTip * 2n;
        }
      }
      
      const tx = await txFn(...args, options);
      
      const receipt = await tx.wait();
      removeToast(toastId);
      showToast("Transaction confirmed!", "success");
      return receipt;
    } catch (err) {
      removeToast(toastId);
      let msg = "Transaction failed!";
      if (err.message.includes("user rejected")) msg = "Transaction cancelled by user.";
      else if (err.message.includes("Insufficient tokens")) msg = "Insufficient tokens in grid balance.";
      else if (err.message.includes("Only Prosumer")) msg = "Only Prosumer accounts can sell energy.";
      
      showToast(msg, "error");
      throw err;
    }
  };

  const createOrder = async (amount, price) => {
    if (!contract) return;
    return wrapTx(contract.createTradeOrder.bind(contract), amount, price);
  };

  const buyOrder = async (orderId) => {
    if (!contract) return;
    return wrapTx(contract.buyEnergy.bind(contract), orderId);
  };

  const cancelOrder = async (orderId) => {
    if (!contract) return;
    return wrapTx(contract.cancelTradeOrder.bind(contract), orderId);
  };

  const depositTokens = async (amount) => {
    if (!contract) return;
    return wrapTx(contract.depositTokens.bind(contract), amount);
  };

  const registerUserOnGrid = async (userAddress, role) => {
    if (!contract) return;
    return wrapTx(contract.registerUser.bind(contract), userAddress, role);
  };

  const addEnergyBalance = async (amount) => {
    if (!contract) return;
    return wrapTx(contract.addEnergyToSell.bind(contract), amount);
  };

  return (
    <BlockchainContext.Provider value={{ 
      account, 
      connectWallet, 
      disconnectWallet,
      error, 
      createOrder, 
      buyOrder,
      cancelOrder, 
      depositTokens, 
      registerUserOnGrid,
      addEnergyBalance,
      transactions, 
      orders,
      contract 
    }}>
      {children}
    </BlockchainContext.Provider>
  );
};
