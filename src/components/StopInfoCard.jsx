const SkeletonLoader = () => (
    <div className="animate-pulse">
        <div className="h-10 bg-white/10 rounded-full w-3/4 mb-6"></div>
        <div className="grid grid-cols-2 gap-4 bg-white/5 rounded-3xl p-5 border border-white/5">
            <div className="flex flex-col gap-2">
                <div className="h-4 bg-white/10 rounded-full w-1/2"></div>
                <div className="h-8 bg-white/10 rounded-full w-3/4"></div>
            </div>
            <div className="flex flex-col gap-2 items-end">
                <div className="h-4 bg-white/10 rounded-full w-1/2"></div>
                <div className="h-12 bg-white/10 rounded-full w-3/4"></div>
            </div>
        </div>
        <div className="space-y-6 mt-6">
            <div className="h-3 bg-white/10 rounded-full w-full"></div>
            <div className="h-3 bg-white/10 rounded-full w-full"></div>
        </div>
    </div>
);

export default function StopInfoCard({ isVisible, onClose, stop, lineName, isLoading }) {
    if (!isVisible || !stop) return null;

    // Bekleyen yolcu sayısına göre bir doluluk çubuğu rengi belirleyelim
    const passengerColor = stop.passengers_waiting > 20 ? 'bg-stop-red' : stop.passengers_waiting > 10 ? 'bg-accent-orange' : 'bg-stop-green';

    return (
        <div className="absolute right-12 top-1/2 -translate-y-1/2 w-[520px] max-h-[85vh] overlay-card rounded-[40px] p-8 kiosk-shadow transition-all duration-500 z-20 flex flex-col">
            <div className="flex items-center justify-between mb-2 shrink-0">
                <span className="bg-accent-gold text-primary-blue font-bold px-6 py-2 rounded-full text-lg uppercase tracking-wider">{lineName} LINE</span>
                <button onClick={onClose} className="text-white/40 hover:text-white">
                    <span className="material-symbols-outlined text-4xl">close</span>
                </button>
            </div>

            <div className="flex-grow overflow-y-auto custom-scrollbar pr-2 space-y-6 mt-4">
                {isLoading ? <SkeletonLoader /> : (
                    <>
                        <div>
                            <h2 className="text-5xl font-bold text-soft-white mb-6">{stop.name}</h2>
                        </div>

                        <div className="grid grid-cols-2 gap-4 bg-white/5 rounded-3xl p-5 border border-white/5">
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-soft-white/40 uppercase tracking-widest mb-1">Scheduled</span>
                                <span className="text-2xl font-bold text-soft-white/30 line-through">{stop.plannedTime}</span>
                            </div>
                            <div className="flex flex-col text-right">
                                <span className="text-xs font-bold text-accent-orange uppercase tracking-widest mb-1">Est. Arrival</span>
                                <span className="text-4xl font-extrabold text-accent-orange">{stop.estimatedTime}</span>
                                {stop.delay > 0 && (
                                    <div className="flex items-center justify-end gap-1 text-stop-red mt-1">
                                        <span className="material-symbols-outlined text-lg">warning</span>
                                        <span className="text-sm font-bold">+{stop.delay} min Delay</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-bold text-accent-gold uppercase tracking-wider">Passengers Waiting: ~{stop.passengers_waiting}</span>
                                </div>
                                <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                                    <div className={`h-full ${passengerColor}`} style={{ width: `${Math.min(stop.passengers_waiting * 4, 100)}%` }}></div>
                                </div>
                            </div>
                        </div>

                        {stop.delay > 0 && (
                            <div className="text-sm leading-relaxed text-soft-white/70 italic bg-white/5 p-4 rounded-2xl border-l-4 border-accent-orange">
                                <span className="font-bold text-soft-white">Reason for Delay:</span> Estimated delay (+{stop.delay} min) is likely due to current traffic and weather conditions.
                            </div>
                        )}

                        {stop.recommendation && (
                            <div className="bg-accent-gold/10 border-2 border-accent-gold/20 p-5 rounded-3xl">
                                <div className="flex gap-4">
                                    <span className="text-2xl">💡</span>
                                    <p className="text-sm font-medium text-accent-gold leading-snug">
                                        <span className="font-bold">Recommendation:</span> {stop.recommendation}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* --- BURADAN İTİBAREN YENİ EKLENDİ (DEBUG PANELİ) --- */}
                        <div className="mt-8 p-4 bg-black/60 rounded-xl border border-white/20 overflow-x-auto">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">🛠️ Geliştirici Röntgeni</span>
                            </div>
                            <pre className="text-[11px] text-green-400 font-mono leading-relaxed">
{JSON.stringify({
    "Gelen_Yolcu_Sayisi": stop.passengers_waiting,
    "Gelen_Gecikme_Dk": stop.delay,
    "Planlanan_Saat": stop.plannedTime,
    "Tahmini_Saat": stop.estimatedTime,
    "Orijinal_ID": stop.id
}, null, 2)}
              </pre>
                        </div>
                        {/* --- BURAYA KADAR --- */}
                    </>
                )}
            </div>

            <div className="mt-6 shrink-0">
                <button className="w-full py-5 bg-accent-orange text-primary-blue rounded-2xl text-xl font-bold hover:brightness-110 transition-all flex items-center justify-center gap-3 active:scale-95 shadow-xl">
                    <span className="material-symbols-outlined font-bold">route</span>
                    ROUTE DETAILS
                </button>
            </div>
        </div>
    );
}