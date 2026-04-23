import React, { useState, useEffect, createContext, useContext } from 'react';
import { X, CheckCircle, AlertCircle, Info, Loader2 } from 'lucide-react';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info', duration = 5000) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Trigger Native Notification if permitted (Great for Mobile/Desktop PWA)
    if (type !== 'loading' && window.Notification && Notification.permission === 'granted') {
      // Only show native notification if page is hidden
      if (document.hidden) {
        new Notification("ENERCHAIN", {
          body: message,
          icon: '/logo.png',
          badge: '/logo.png'
        });
      }
    }
    
    if (type !== 'loading') {
      setTimeout(() => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
      }, duration);
    }

    return id;
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div className="fixed bottom-24 right-4 md:bottom-8 md:right-8 z-[100] flex flex-col gap-3 max-w-sm w-full">
        {toasts.map(toast => (
          <Toast key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const Toast = ({ toast, onRemove }) => {
  const icons = {
    success: <CheckCircle className="h-5 w-5 text-emerald-400" />,
    error: <AlertCircle className="h-5 w-5 text-red-500" />,
    info: <Info className="h-5 w-5 text-blue-400" />,
    loading: <Loader2 className="h-5 w-5 text-indigo-400 animate-spin" />
  };

  const bgColors = {
    success: 'bg-emerald-500/10 border-emerald-500/20',
    error: 'bg-red-500/10 border-red-500/20',
    info: 'bg-blue-500/10 border-blue-500/20',
    loading: 'bg-indigo-500/10 border-indigo-500/20'
  };

  return (
    <div className={`glass px-4 py-3 rounded-2xl border ${bgColors[toast.type]} shadow-2xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-right-10 duration-300`}>
      <div className="flex items-center gap-3">
        {icons[toast.type]}
        <p className="text-sm font-medium text-white">{toast.message}</p>
      </div>
      {toast.type !== 'loading' && (
        <button onClick={onRemove} className="text-gray-500 hover:text-white transition-colors">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
