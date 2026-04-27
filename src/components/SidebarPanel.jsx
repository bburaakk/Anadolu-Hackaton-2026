import React, { useState, useEffect } from 'react';

/**
 * SidebarPanel Component.
 * This component renders the sidebar for selecting trips and simulates their schedule.
 * @param {Object} props - The component props.
 * @param {Function} props.onSimulate - Callback to simulate a trip.
 * @param {string} props.selectedLineId - The currently selected line ID.
 * @param {Array} props.tripsData - Array of available trip data.
 * @returns {JSX.Element} The rendered sidebar panel.
 */
export default function SidebarPanel({ onSimulate, selectedLineId, tripsData }) {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [availableTrips, setAvailableTrips] = useState([]);
    const [selectedTrip, setSelectedTrip] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (!tripsData || tripsData.length === 0) return;

        const currentHour = currentTime.getHours();

        const futureTripsMap = tripsData
            .filter(row => {
                if (row.hour_of_day < currentHour) return false;
                return true;
            })
            .reduce((acc, row) => {
                if (!acc[row.trip_id]) {
                    let min = "00";
                    if (row.planned_arrival) {
                         const timeParts = row.planned_arrival.split(' ')[1];
                         if(timeParts) {
                             min = timeParts.split(':')[1];
                         }
                    }
                    
                    acc[row.trip_id] = {
                        trip_id: row.trip_id,
                        hour: row.hour_of_day,
                        minute: min,
                        status: row.hour_of_day === currentHour ? 'ACTIVE' : 'UPCOMING'
                    };
                }
                return acc;
            }, {});

        const futureTrips = Object.values(futureTripsMap).sort((a, b) => a.hour - b.hour);
        setAvailableTrips(futureTrips);

    }, [selectedLineId, tripsData, currentTime.getHours()]);

    const handleTripClick = (trip) => {
        setSelectedTrip(trip.trip_id);
        onSimulate(trip.hour, trip.trip_id); 
    };

    const filteredTrips = availableTrips.filter(trip => 
        trip.trip_id.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <aside className="w-80 h-full bg-[#0b1120]/90 border-r border-white/10 p-6 flex flex-col gap-6 z-30 shrink-0 overflow-y-auto custom-scrollbar shadow-[4px_0_24px_rgba(0,0,0,0.5)]">
            <div>
                <h2 className="text-xl font-bold text-soft-white mb-1 flex items-center gap-2">
                    <span className="material-symbols-outlined text-accent-gold">directions_bus</span>
                    TRIP SELECTION
                </h2>
                <p className="text-xs text-soft-white/40 uppercase tracking-widest">
                    Line {selectedLineId} Schedule
                </p>
            </div>

            <div className="relative w-full mt-2">
                <span className="material-symbols-outlined absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40 text-xl pointer-events-none">
                    search
                </span>
                <input 
                    type="text" 
                    placeholder="Search trip ID..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white text-sm outline-none focus:border-accent-gold placeholder:text-white/30 transition-colors shadow-inner"
                />
            </div>

            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-soft-white/60 uppercase tracking-widest">
                        Available Trips
                    </label>
                    <span className="text-[10px] bg-white/10 text-white/50 px-2 py-0.5 rounded-full font-bold">
                        {filteredTrips.length} FOUND
                    </span>
                </div>

                {filteredTrips.length === 0 ? (
                    <div className="text-sm text-red-400 text-center bg-red-900/20 p-4 rounded-xl border border-red-500/20">
                        <span className="material-symbols-outlined block text-3xl mb-2 opacity-50">search_off</span>
                        {searchQuery ? "No matching trips found." : "No trips found for the remaining hours."}
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {filteredTrips.map(trip => {
                            const isSelected = selectedTrip === trip.trip_id;
                            const isActive = trip.status === 'ACTIVE';
                            
                            return (
                                <button
                                    key={trip.trip_id}
                                    onClick={() => handleTripClick(trip)}
                                    className={`
                                        relative overflow-hidden text-left p-4 rounded-xl transition-all duration-300 border
                                        flex flex-col gap-1 active:scale-95 group
                                        ${isSelected 
                                            ? 'bg-brand-orange border-brand-orange text-primary-blue shadow-[0_0_20px_rgba(255,140,66,0.3)]' 
                                            : 'bg-black/50 border-white/10 text-white hover:border-accent-gold hover:bg-[#1a2332]'
                                        }
                                    `}
                                >
                                    {isSelected && (
                                        <div className="absolute top-0 left-0 w-1 h-full bg-white shadow-[0_0_10px_white]"></div>
                                    )}

                                    <div className="flex justify-between items-start w-full">
                                        <span className={`font-black text-lg ${isSelected ? 'text-primary-blue' : 'text-accent-gold group-hover:text-brand-orange'} transition-colors`}>
                                            {trip.trip_id}
                                        </span>

                                        <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider
                                            ${isSelected 
                                                ? 'bg-black/20 text-black' 
                                                : isActive 
                                                    ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                                                    : 'bg-white/10 text-white/50 border border-white/5'
                                            }
                                        `}>
                                            {isSelected ? 'TRACKING' : trip.status}
                                        </span>
                                    </div>
                                    
                                    <div className={`text-sm flex items-center gap-1 ${isSelected ? 'text-primary-blue/80 font-bold' : 'text-soft-white/60'}`}>
                                        <span className="material-symbols-outlined text-[16px]">departure_board</span>
                                        Departs at ~{String(trip.hour).padStart(2, '0')}:{trip.minute}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </aside>
    );
}