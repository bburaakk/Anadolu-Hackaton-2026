import React, { useState } from 'react';

export default function SidebarPanel({ onSimulate, onPause }) {
    const [selectedHour, setSelectedHour] = useState(14);

    const handleHourChange = (e) => {
        setSelectedHour(Number(e.target.value));
        onPause(); // Saat değiştiği an simülasyonu durdur
    };

    const handleSubmit = () => {
        onSimulate(selectedHour); // Artık sadece saati yolluyoruz
    };

    return (
        <aside className="w-80 h-full bg-[#0b1120]/90 border-r border-white/10 p-6 flex flex-col gap-6 z-30 shrink-0 overflow-y-auto custom-scrollbar shadow-[4px_0_24px_rgba(0,0,0,0.5)]">
            <div>
                <h2 className="text-xl font-bold text-soft-white mb-1 flex items-center gap-2">
                    <span className="material-symbols-outlined text-accent-gold">tune</span>
                    SIMULATION CONTROL
                </h2>
                <p className="text-xs text-soft-white/40 uppercase tracking-widest">Environment Setup</p>
            </div>

            <div className="flex flex-col gap-5">
                {/* Saat Seçimi */}
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-accent-gold uppercase tracking-widest">Start Time</label>
                    <select
                        value={selectedHour}
                        onChange={handleHourChange}
                        className="bg-black/50 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-accent-gold transition-colors"
                    >
                        {[...Array(24).keys()].map(hour => (
                            <option key={hour} value={hour}>{String(hour).padStart(2, '0')}:00</option>
                        ))}
                    </select>
                </div>

                {/* Başlat Butonu */}
                <button
                    onClick={handleSubmit}
                    className="mt-4 bg-brand-orange hover:bg-[#ff7a22] text-primary-blue font-extrabold py-4 px-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95"
                >
                    <span className="material-symbols-outlined">play_arrow</span>
                    START SIMULATION
                </button>
            </div>
        </aside>
    );
}