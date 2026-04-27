import React, { useState, useEffect } from 'react';

/**
 * Header Component for the Sivas Smart Stop application.
 * * This component renders the main top navigation/status bar of the dashboard.
 * It displays the application branding and the current weather conditions.
 * * @param {Object} props - The component props.
 * @returns {JSX.Element} The rendered header section.
 */
export default function Header() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    if (!date) return "--:--";
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
      <header className="w-full h-24 bg-primary-blue border-b-4 border-accent-gold flex justify-between items-center px-12 z-50 shrink-0 relative overflow-hidden shadow-2xl">

        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #FFB347 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

        <div className="absolute top-0 left-[20%] w-1/3 h-10 bg-accent-gold/20 blur-[50px] pointer-events-none rounded-full"></div>

        <div className="flex items-center gap-6 relative z-10">
          <div className="bg-accent-gold p-3 rounded-2xl shadow-[0_0_20px_rgba(255,179,71,0.5)] animate-pulse-glow" style={{ animationDuration: '3s' }}>
            <span className="material-symbols-outlined text-primary-blue text-4xl font-bold">directions_bus</span>
          </div>
          
          <div>
            <div className="flex items-end gap-4">
                <h1 className="text-[32px] font-black tracking-tight text-white uppercase animate-text-glow drop-shadow-md">
                    SİVAS SMART STOP
                </h1>
                <div className="bg-gradient-to-r from-white/10 to-transparent pr-4 pl-2 py-0.5 rounded-l text-[10px] text-accent-gold font-black tracking-[0.2em] mb-1.5 border-l-2 border-accent-gold shadow-sm flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[12px]">memory</span>
                    POWERED BY BESTEAM
                </div>
            </div>
            <div className="flex items-center gap-2">
                <div className="relative flex items-center justify-center w-3 h-3">
                   <span className="absolute w-full h-full bg-green-400 rounded-full animate-radar"></span>
                   <span className="relative z-10 w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_#4ade80]"></span>
                </div>
                <p className="text-accent-gold/90 font-bold tracking-[0.3em] text-[10px] uppercase mt-0.5">Live AI-Powered Transit Guide</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-10 relative z-10">

          <div className="text-right">
            <span className="block text-4xl font-black text-white tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" style={{fontFamily: "'Space Grotesk', monospace"}}>{formatTime(currentTime)}</span>
            <div className="flex items-center justify-end gap-1.5 opacity-70">
                <span className="material-symbols-outlined text-[14px] text-accent-gold">schedule</span>
                <span className="text-[10px] font-black text-accent-gold tracking-[0.3em] uppercase">CURRENT TIME</span>
            </div>
          </div>
          
          <div className="h-12 w-[1px] bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>
          
          <div className="flex flex-col items-center justify-center min-w-[80px]" title="Sivas Current Weather">
            <span className="material-symbols-outlined text-accent-gold text-4xl animate-pulse-glow" style={{ animationDuration: '4s' }}>partly_cloudy_day</span>
            <span className="text-xl font-black text-white drop-shadow-md">18°C</span>
          </div>
          
        </div>
      </header>
  );
}
