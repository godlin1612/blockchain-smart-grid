import React, { useState, useEffect } from 'react';
import { Download, Smartphone } from 'lucide-react';

const InstallPWA = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      // Prevent Chrome 67 and earlier from automatically showing the prompt
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if app is already installed
    window.addEventListener('appinstalled', () => {
      setIsInstallable(false);
      setDeferredPrompt(null);
    });

    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    // Show the install prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted the PWA prompt');
    } else {
      console.log('User dismissed the PWA prompt');
    }
    
    // We've used the prompt, and can't use it again, get rid of it
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  if (!isInstallable) return null;

  return (
    <div className="glass p-4 sm:p-6 rounded-2xl border border-purple-500/30 bg-purple-500/5 sm:flex justify-between items-center gap-4 relative overflow-hidden mt-6 shadow-[0_0_20px_rgba(168,85,247,0.15)] block">
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <Smartphone className="h-24 w-24" />
      </div>
      <div className="flex items-center gap-3 relative z-10 mb-4 sm:mb-0">
        <div className="h-12 w-12 rounded-xl bg-purple-500/20 flex items-center justify-center shadow-inner">
          <Download className="h-6 w-6 text-purple-400" />
        </div>
        <div>
          <h4 className="text-white font-bold text-sm sm:text-base">Install Mobile App</h4>
          <p className="text-xs text-purple-200/60 leading-tight mt-0.5">
            Add ENERCHAIN to your home screen for quick access and full-screen experience.
          </p>
        </div>
      </div>
      <button
        onClick={handleInstallClick}
        className="relative z-10 w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg hover:shadow-purple-500/25 active:scale-95"
      >
        Install Now
      </button>
    </div>
  );
};

export default InstallPWA;
