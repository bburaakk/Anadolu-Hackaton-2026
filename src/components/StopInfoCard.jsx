import React from 'react';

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

/**
 * StopInfoCard Component
 * * This component renders an overlay card containing detailed, real-time information
 * about a specific public transit stop. It displays scheduled versus estimated arrival times,
 * passenger density (with visual indicators), delay reasons, and a raw data debug view.
 * It also handles its own loading state using a skeleton loader.
 * * @param {Object} props - The component props.
 * @param {boolean} props.isVisible - Determines whether the card is currently rendered on screen.
 * @param {Function} props.onClose - Callback function triggered when the close button is clicked.
 * @param {Object} props.stop - The data object containing all metrics for the selected stop (delay, passengers, times).
 * @param {string} props.lineName - The name or identifier of the transit line the stop belongs to.
 * @param {boolean} props.isLoading - If true, displays the SkeletonLoader instead of the actual data.
 * @returns {JSX.Element|null} The rendered information card, or null if not visible.
 */
export default function StopInfoCard({ isVisible, onClose, stop, lineName, isLoading }) {
    if (!isVisible || !stop) return null;

    const isPassed = stop.isPassed;
    const passengerColor = stop.passengers_waiting > 20 ? 'bg-stop-red' : stop.passengers_waiting > 10 ? 'bg-accent-orange' : 'bg-stop-green';

    return (
        <div className={`absolute right-12 top-1/2 -translate-y-1/2 w-[520px] max-h-[85vh] overlay-card rounded-[40px] p-8 kiosk-shadow transition-all duration-500 z-20 flex flex-col ${isPassed ? 'opacity-90 grayscale-[20%]' : ''}`}>
            <div className="flex items-center justify-between mb-2 shrink-0">
                <span className={`font-bold px-6 py-2 rounded-full text-lg uppercase tracking-wider ${isPassed ? 'bg-gray-600 text-gray-200' : 'bg-accent-gold text-primary-blue'}`}>
                    {lineName} LINE {isPassed && "(PASSED)"}
                </span>
                <button onClick={onClose} className="text-white/40 hover:text-white">
                    <span className="material-symbols-outlined text-4xl">close</span>
                </button>
            </div>

            <div className="flex-grow overflow-y-auto custom-scrollbar pr-2 space-y-6 mt-4">
                {isLoading ? <SkeletonLoader /> : (
                    <>
                        <div>
                            <h2 className="text-5xl font-bold text-soft-white mb-6">
                                {stop.name}
                            </h2>
                        </div>

                        <div className={`grid grid-cols-2 gap-4 rounded-3xl p-5 border ${isPassed ? 'bg-green-500/10 border-green-500/20' : 'bg-white/5 border-white/5'}`}>
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-soft-white/40 uppercase tracking-widest mb-1">Scheduled</span>
                                <span className="text-2xl font-bold text-soft-white/30 line-through">{stop.plannedTime}</span>
                            </div>
                            <div className="flex flex-col text-right">
                                <span className={`text-xs font-bold uppercase tracking-widest mb-1 ${isPassed ? 'text-green-400' : 'text-accent-orange'}`}>
                                    {isPassed ? 'Departed At' : 'Est. Arrival'}
                                </span>
                                <span className={`text-4xl font-extrabold ${isPassed ? 'text-green-400' : 'text-accent-orange'}`}>
                                    {stop.estimatedTime}
                                </span>
                                {stop.delay > 0 && !isPassed && (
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
                                    <span className="text-sm font-bold text-accent-gold uppercase tracking-wider">Passengers Waiting: {stop.passengers_waiting}</span>
                                </div>
                                <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                                    <div className={`h-full ${isPassed ? 'bg-gray-500' : passengerColor} transition-all duration-1000`} style={{ width: `${Math.min(stop.passengers_waiting * 4, 100)}%` }}></div>
                                </div>
                            </div>
                        </div>

                        {stop.delay > 0 && !isPassed && (
                            <div className="text-sm leading-relaxed text-soft-white/70 italic bg-white/5 p-4 rounded-2xl border-l-4 border-accent-orange">
                                <span className="font-bold text-soft-white">Reason for Delay:</span> Estimated delay (+{stop.delay} min) is likely due to current traffic and weather conditions.
                            </div>
                        )}

                        <div className="mt-8 p-4 bg-black/60 rounded-xl border border-white/20 overflow-x-auto">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">🛠️ Developer Debug View</span>
                            </div>
                            <pre className="text-[11px] text-green-400 font-mono leading-relaxed">
{JSON.stringify({
    "incoming_passenger_count": stop.passengers_waiting,
    "incoming_delay_min": stop.delay,
    "scheduled_time": stop.plannedTime,
    "estimated_time": stop.estimatedTime,
    "status": isPassed ? "Passed" : "Waiting",
    "original_id": stop.id
}, null, 2)}
                            </pre>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}