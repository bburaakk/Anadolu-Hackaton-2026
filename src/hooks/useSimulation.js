import { useState, useEffect, useRef } from 'react';
import { LINES } from '../config/constants';

/**
 * useSimulation Hook.
 * This hook manages the bus simulation logic including time progression, bus positions, and delays.
 *
 * @param {string|number} selectedLineId - The ID of the currently selected transit line.
 * @param {number} [startHour=14] - The initial hour of the simulation.
 * @param {string} [tripId="TRP-00944"] - The trip identifier.
 * @param {boolean} [isPlaying=true] - Indicates if the simulation time is actively progressing.
 * @param {number} [resetTrigger=0] - A value used to trigger a reset of the simulation state.
 * @returns {Object} An object containing the current simulation time (`simTime`), the array of active buses (`activeBuses`), and a function to set external delay predictions (`setExternalPredictions`).
 */
export const useSimulation = (selectedLineId, startHour = 14, tripId = "TRP-00944", isPlaying = true, resetTrigger = 0) => {
    const [simTime, setSimTime] = useState(new Date(`2024-01-01T${String(startHour).padStart(2, '0')}:00:00`));
    const [activeBuses, setActiveBuses] = useState([]);
    const predictionsMapRef = useRef({});

    const setExternalPredictions = (newMap) => {
        predictionsMapRef.current = newMap;
    };

    useEffect(() => {
        const startHourNum = Number(startHour);
        const d = new Date(`2024-01-01T${String(startHourNum).padStart(2, '0')}:00:00`);
        setSimTime(d);

        const buses = LINES.map((line, idx) => {
            const stops = line.stops.map((sid, sidx) => {
                const totalMin = (startHourNum * 60) + (sidx * 3);
                const stopTime = new Date(`2024-01-01T00:00:00`);
                stopTime.setHours(Math.floor(totalMin / 60), totalMin % 60, 0);

                const departureTime = new Date(stopTime.getTime() + 60000);

                return {
                    stop_id: sid,
                    time: stopTime,
                    departure_time: departureTime,
                    arrival_time: `${String(stopTime.getHours()).padStart(2, '0')}:${String(stopTime.getMinutes()).padStart(2, '0')}`,
                    departure_time_str: `${String(departureTime.getHours()).padStart(2, '0')}:${String(departureTime.getMinutes()).padStart(2, '0')}`
                };
            });
            return {
                trip_id: line.id === selectedLineId ? tripId : `t_${idx}`,
                line_id: line.id,
                stops,
                cumulative_delay: 0,
                current_stop_index: 0
            };
        });

        setActiveBuses(buses);
    }, [selectedLineId, resetTrigger, startHour, tripId]);

    useEffect(() => {
        if (activeBuses.length === 0 || !isPlaying) return;

        const timer = setInterval(() => {
            setSimTime(prev => {
                const next = new Date(prev.getTime() + 60000);

                setActiveBuses(buses => buses.map(bus => {
                    const curMin = next.getHours() * 60 + next.getMinutes();
                    let newIdx = bus.current_stop_index;

                    const currentStop = bus.stops[bus.current_stop_index];
                    if (currentStop) {
                        const arrivalMin = currentStop.time.getHours() * 60 + currentStop.time.getMinutes();
                        const departureMin = arrivalMin + 1;
                        const pMap = predictionsMapRef.current;
                        const modelDelay = pMap[currentStop.stop_id] ? pMap[currentStop.stop_id].delay : bus.cumulative_delay;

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
                        cumulative_delay: bus.cumulative_delay + (Math.random() < 0.05 ? 0.5 : 0)
                    };
                }));

                return next;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [activeBuses.length, isPlaying, selectedLineId, resetTrigger]);

    return { simTime, activeBuses, setExternalPredictions };
};
