import React, { createContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';

export const SocketContext = createContext();

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [iotData, setIotData] = useState([]);
  const [gridStats, setGridStats] = useState({ totalLoad: 0, activeUsers: 0 });
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const newSocket = io(BACKEND_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('[Socket] Connected:', newSocket.id);
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('[Socket] Disconnected');
      setConnected(false);
    });

    // This is the event the backend now emits on every IoT log
    newSocket.on('iotDataUpdate', (data) => {
      console.log('[Socket] IoT Data received:', data);
      setIotData((prev) => {
        const updated = [...prev, { ...data, timestamp: data.timestamp || Date.now() }];
        return updated.length > 30 ? updated.slice(-30) : updated;
      });
    });

    newSocket.on('gridStatsUpdate', (stats) => {
      console.log('[Socket] Grid Stats:', stats);
      setGridStats(stats);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, iotData, gridStats, connected }}>
      {children}
    </SocketContext.Provider>
  );
};
