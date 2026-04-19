import { useState, useEffect, useRef } from 'react';
import { INITIAL_SIM_TIME, LINES } from '../config/constants';

/**
 * useSimulation Hook
 * * This custom hook manages the core temporal logic of the transit simulation.
 * It initializes the simulation clock, generates virtual bus trips based on
 * defined transit lines, and handles the periodic update of bus positions.
 * * It integrates external AI delay predictions to adjust the "actual" arrival
 * times of buses at each stop, ensuring the simulation reflects predicted
 * traffic and environmental impacts.
 * * @param {number|string} selectedLineId - The ID of the currently active transit line.
 * @returns {Object} An object containing the current simulation time (simTime),
 * the list of active buses (activeBuses), and a setter for AI predictions (setExternalPredictions).
 */
export const useSimulation = (selectedLineId) => {
    const [simTime, setSimTime] = useState(new Date(INITIAL_SIM_TIME));
    const [activeBuses, setActiveBuses] = useState([]);
    const predictionsMapRef = useRef({});

    const setExternalPredictions = (newMap) => {
        predictionsMapRef.current = newMap;
    };

    useEffect(() => {
        setSimTime(new Date(INITIAL_SIM_TIME));

        const startHour = new Date(INITIAL_SIM_TIME).getHours();
        const startMin = new Date(INITIAL_SIM_TIME).getMinutes();

        const buses = LINES.map((line, idx) => {
            const stops = line.stops.map((sid, sidx) => {
                const totalMin = (startHour * 60) + startMin + (sidx * 3);
                const d = new Date(INITIAL_SIM_TIME);
                d.setHours(Math.floor(totalMin/60), totalMin%60, 0);
                return {
                    stop_id: sid,
                    time: d,
                    arrival_time: `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
                };
            });
            return {
                trip_id: `t_${idx}`,
                line_id: line.id,
                stops,
                cumulative_delay: 0,
                current_stop_index: 0
            };
        });

        setActiveBuses(buses);
    }, [selectedLineId]);

    useEffect(() => {
        if (activeBuses.length === 0) return;

        const timer = setInterval(() => {
            setSimTime(prev => {
                const next = new Date(prev.getTime() + 60000);

                setActiveBuses(buses => buses.map(bus => {
                    const curMin = next.getHours() * 60 + next.getMinutes();
                    let newIdx = bus.current_stop_index;

                    bus.stops.forEach((s, i) => {
                        const plannedMin = s.time.getHours() * 60 + s.time.getMinutes();
                        const pMap = predictionsMapRef.current;
                        const modelDelay = pMap[s.stop_id] ? pMap[s.stop_id].delay : bus.cumulative_delay;

                        if (plannedMin + modelDelay <= curMin && i > newIdx) {
                            newIdx = i;
                        }
                    });

                    return {
                        ...bus,
                        current_stop_index: newIdx,
                        cumulative_delay: bus.cumulative_delay + (Math.random() < 0.1 ? 1 : 0)
                    };
                }));

                return next;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [activeBuses.length]);

    return { simTime, activeBuses, setExternalPredictions };
};