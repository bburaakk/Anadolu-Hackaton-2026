import { useState, useEffect, useRef } from 'react';
import { LINES } from '../config/constants';

// 🚀 NEW PARAMETERS: startHour, tripId, isPlaying, resetTrigger
export const useSimulation = (selectedLineId, startHour = 14, tripId = "TRP-00944", isPlaying = true, resetTrigger = 0) => {
    const [simTime, setSimTime] = useState(new Date(`2024-01-01T${String(startHour).padStart(2, '0')}:00:00`));
    const [activeBuses, setActiveBuses] = useState([]);
    const predictionsMapRef = useRef({});

    const setExternalPredictions = (newMap) => {
        predictionsMapRef.current = newMap;
    };

    // 🚀 RESET LOGIC: Only runs when a line changes or the START button is pressed from the panel (resetTrigger).
    useEffect(() => {
        const startHourNum = Number(startHour);
        const d = new Date(`2024-01-01T${String(startHourNum).padStart(2, '0')}:00:00`);
        setSimTime(d);

        const buses = LINES.map((line, idx) => {
            const stops = line.stops.map((sid, sidx) => {
                const totalMin = (startHourNum * 60) + (sidx * 3);
                const stopTime = new Date(`2024-01-01T00:00:00`);
                stopTime.setHours(Math.floor(totalMin / 60), totalMin % 60, 0);

                // Departure time (+1 minute dwell time)
                const departureTime = new Date(stopTime.getTime() + 60000); // +1 min

                return {
                    stop_id: sid,
                    time: stopTime,
                    departure_time: departureTime,
                    arrival_time: `${String(stopTime.getHours()).padStart(2, '0')}:${String(stopTime.getMinutes()).padStart(2, '0')}`,
                    departure_time_str: `${String(departureTime.getHours()).padStart(2, '0')}:${String(departureTime.getMinutes()).padStart(2, '0')}`
                };
            });
            return {
                // Replace the bus ID of the selected line with the one from the panel, keep others original
                trip_id: line.id === selectedLineId ? tripId : `t_${idx}`,
                line_id: line.id,
                stops,
                cumulative_delay: 0,
                current_stop_index: 0
            };
        });

        setActiveBuses(buses);
    }, [selectedLineId, resetTrigger, startHour, tripId]);

    // 🚀 TIMER AND TELEPORTATION CONTROL
    useEffect(() => {
        if (activeBuses.length === 0 || !isPlaying) return; // Freeze time if the switch is off!

        const timer = setInterval(() => {
            setSimTime(prev => {
                const next = new Date(prev.getTime() + 60000);

                setActiveBuses(buses => buses.map(bus => {
                    const curMin = next.getHours() * 60 + next.getMinutes();
                    let newIdx = bus.current_stop_index;

                    // 🎯 SIMPLE DEPARTURE TIME CONTROL:
                    // Move to the next stop after 1 minute
                    const currentStop = bus.stops[bus.current_stop_index];
                    if (currentStop) {
                        const arrivalMin = currentStop.time.getHours() * 60 + currentStop.time.getMinutes();
                        const departureMin = arrivalMin + 1; // 1 minute dwell time
                        const pMap = predictionsMapRef.current;
                        const modelDelay = pMap[currentStop.stop_id] ? pMap[currentStop.stop_id].delay : bus.cumulative_delay;

                        // However, move to the next stop if departure time + delay elapsed
                        if (departureMin + modelDelay <= curMin) {
                            const nextStopIdx = bus.current_stop_index + 1;
                            if (nextStopIdx < bus.stops.length) {
                                newIdx = nextStopIdx;
                            }
                        }
                    }

                    return {
                        ...bus,
                        current_stop_index: newIdx,
                        cumulative_delay: bus.cumulative_delay + (Math.random() < 0.05 ? 0.5 : 0) // Randomness reduced
                    };
                }));

                return next;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [activeBuses.length, isPlaying, selectedLineId, resetTrigger]);

    return { simTime, activeBuses, setExternalPredictions };
};