import { useState, useEffect, useRef } from 'react';
import { LINES } from '../config/constants';

// 🚀 YENİ PARAMETRELER: startHour, tripId, isPlaying, resetTrigger
export const useSimulation = (selectedLineId, startHour = 14, tripId = "TRP-00944", isPlaying = true, resetTrigger = 0) => {
    const [simTime, setSimTime] = useState(new Date(`2024-01-01T14:00:00`));
    const [activeBuses, setActiveBuses] = useState([]);
    const predictionsMapRef = useRef({});

    const setExternalPredictions = (newMap) => {
        predictionsMapRef.current = newMap;
    };

    // 🚀 BAŞA SARMA MANTIĞI: Sadece Hat değiştiğinde veya Panelden START'a basıldığında (resetTrigger) çalışır.
    useEffect(() => {
        const startHourNum = Number(startHour);
        const d = new Date(`2024-01-01T${String(startHourNum).padStart(2, '0')}:00:00`);
        setSimTime(d);

        const buses = LINES.map((line, idx) => {
            const stops = line.stops.map((sid, sidx) => {
                const totalMin = (startHourNum * 60) + (sidx * 3);
                const stopTime = new Date(`2024-01-01T00:00:00`);
                stopTime.setHours(Math.floor(totalMin / 60), totalMin % 60, 0);
                return {
                    stop_id: sid,
                    time: stopTime,
                    arrival_time: `${String(stopTime.getHours()).padStart(2, '0')}:${String(stopTime.getMinutes()).padStart(2, '0')}`
                };
            });
            return {
                // Seçili hattın otobüs ID'sini panelden gelenle değiştir, diğerlerini orijinal bırak
                trip_id: line.id === selectedLineId ? tripId : `t_${idx}`,
                line_id: line.id,
                stops,
                cumulative_delay: 0,
                current_stop_index: 0
            };
        });

        setActiveBuses(buses);
    }, [selectedLineId, resetTrigger]); // 👈 Anahtar nokta: resetTrigger

    // 🚀 SENİN ORİJİNAL ZAMANLAYICIN (Sadece isPlaying kontrolü eklendi)
    useEffect(() => {
        if (activeBuses.length === 0 || !isPlaying) return; // Şalter kapalıysa zamanı dondur!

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
                        // Senin orijinal Jitter/Rastgelelik mantığın aynen duruyor
                        cumulative_delay: bus.cumulative_delay + (Math.random() < 0.1 ? 1 : 0)
                    };
                }));

                return next;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [activeBuses.length, isPlaying]); // isPlaying değiştiğinde timer güncellenir

    return { simTime, activeBuses, setExternalPredictions };
};