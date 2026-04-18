import { useState, useEffect, useRef } from 'react';
import './App.css';
import Header from './components/Header';
import LineSelector from './components/LineSelector';
import MapView from './components/MapView';
import StopInfoCard from './components/StopInfoCard';
import scenarioData from './data/hackathon_scenario_data.json';

// --- DURAK VE HAT VERİLERİ (Değişmedi) ---
const RAW_STOPS = {
    m_u_1: { id: 'm_u_1', name: 'Merkez', lat: 39.749, lng: 37.014, color: '#4CAF50' },
    m_u_2: { id: 'm_u_2', name: 'Stop 2', lat: 39.748, lng: 37.018, color: '#FFC107' },
    m_u_3: { id: 'm_u_3', name: 'Stop 3', lat: 39.747, lng: 37.022, color: '#F44336' },
    m_u_4: { id: 'm_u_4', name: 'Stop 4', lat: 39.746, lng: 37.026, color: '#4CAF50' },
    m_u_5: { id: 'm_u_5', name: 'Stop 5', lat: 39.745, lng: 37.030, color: '#FFC107' },
    m_u_6: { id: 'm_u_6', name: 'Stop 6', lat: 39.744, lng: 37.034, color: '#F44336' },
    m_u_7: { id: 'm_u_7', name: 'Stop 7', lat: 39.743, lng: 37.038, color: '#4CAF50' },
    m_u_8: { id: 'm_u_8', name: 'Stop 8', lat: 39.742, lng: 37.042, color: '#4CAF50' },
    m_u_9: { id: 'm_u_9', name: 'Stop 9', lat: 39.741, lng: 37.046, color: '#FFC107' },
    m_u_10: { id: 'm_u_10', name: 'Stop 10', lat: 39.740, lng: 37.050, color: '#F44336' },
    m_u_11: { id: 'm_u_11', name: 'Stop 11', lat: 39.739, lng: 37.054, color: '#4CAF50' },
    m_u_12: { id: 'm_u_12', name: 'Stop 12', lat: 39.738, lng: 37.058, color: '#FFC107' },
    m_u_13: { id: 'm_u_13', name: 'Stop 13', lat: 39.737, lng: 37.062, color: '#4CAF50' },
    m_u_14: { id: 'm_u_14', name: 'Universitesi', lat: 39.736, lng: 37.066, color: '#FFC107' },
    s_h_1: { id: 's_h_1', name: 'Sanayi', lat: 39.775888, lng: 37.074416, color: '#4CAF50' },
    s_h_2: { id: 's_h_2', name: 'Stop 2', lat: 39.777257, lng: 37.076210, color: '#FFC107' },
    s_h_3: { id: 's_h_3', name: 'Stop 3', lat: 39.783207, lng: 37.085357, color: '#F44336' },
    s_h_4: { id: 's_h_4', name: 'Stop 4', lat: 39.776278, lng: 37.071350, color: '#4CAF50' },
    s_h_5: { id: 's_h_5', name: 'Stop 5', lat: 39.789087, lng: 37.067148, color: '#FFC107' },
    s_h_6: { id: 's_h_6', name: 'Stop 6', lat: 39.789425, lng: 37.076933, color: '#F44336' },
    s_h_7: { id: 's_h_7', name: 'Stop 7', lat: 39.799367, lng: 37.071433, color: '#4CAF50' },
    s_h_8: { id: 's_h_8', name: 'Stop 8', lat: 39.800000, lng: 37.064198, color: '#FFC107' },
    s_h_9: { id: 's_h_9', name: 'Stop 9', lat: 39.799374, lng: 37.051127, color: '#F44336' },
    s_h_10: { id: 's_h_10', name: 'Stop 10', lat: 39.790212, lng: 37.061826, color: '#4CAF50' },
    s_h_11: { id: 's_h_11', name: 'Hastane', lat: 39.775218, lng: 37.064245, color: '#FFC107' },
    b_c_1: { id: 'b_c_1', name: 'Baglar', lat: 39.762386, lng: 37.007124, color: '#4CAF50' },
    b_c_2: { id: 'b_c_2', name: 'Stop 2', lat: 39.766448, lng: 36.996767, color: '#FFC107' },
    b_c_3: { id: 'b_c_3', name: 'Stop 3', lat: 39.779234, lng: 37.007588, color: '#F44336' },
    b_c_4: { id: 'b_c_4', name: 'Stop 4', lat: 39.768170, lng: 37.010532, color: '#4CAF50' },
    b_c_5: { id: 'b_c_5', name: 'Stop 5', lat: 39.757974, lng: 36.999592, color: '#FFC107' },
    b_c_6: { id: 'b_c_6', name: 'Stop 6', lat: 39.767214, lng: 37.000193, color: '#F44336' },
    b_c_7: { id: 'b_c_7', name: 'Stop 7', lat: 39.763894, lng: 36.987396, color: '#4CAF50' },
    b_c_8: { id: 'b_c_8', name: 'Stop 8', lat: 39.777246, lng: 36.973163, color: '#FFC107' },
    b_c_9: { id: 'b_c_9', name: 'Carsi', lat: 39.772027, lng: 36.961804, color: '#F44336' },
    e_m_1: { id: 'e_m_1', name: 'Esentepe', lat: 39.761576, lng: 36.978786, color: '#4CAF50' },
    e_m_2: { id: 'e_m_2', name: 'Stop 2', lat: 39.766931, lng: 36.965871, color: '#FFC107' },
    e_m_3: { id: 'e_m_3', name: 'Stop 3', lat: 39.757132, lng: 36.970318, color: '#F44336' },
    e_m_4: { id: 'e_m_4', name: 'Stop 4', lat: 39.747788, lng: 36.976646, color: '#4CAF50' },
    e_m_5: { id: 'e_m_5', name: 'Stop 5', lat: 39.756350, lng: 36.977152, color: '#FFC107' },
    e_m_6: { id: 'e_m_6', name: 'Stop 6', lat: 39.753049, lng: 36.974913, color: '#F44336' },
    e_m_7: { id: 'e_m_7', name: 'Stop 7', lat: 39.743665, lng: 36.965154, color: '#4CAF50' },
    e_m_8: { id: 'e_m_8', name: 'Stop 8', lat: 39.741137, lng: 36.964185, color: '#FFC107' },
    e_m_9: { id: 'e_m_9', name: 'Stop 9', lat: 39.741955, lng: 36.964926, color: '#F44336' },
    e_m_10: { id: 'e_m_10', name: 'Stop 10', lat: 39.733895, lng: 36.978536, color: '#4CAF50' },
    e_m_11: { id: 'e_m_11', name: 'Stop 11', lat: 39.742394, lng: 36.989021, color: '#FFC107' },
    e_m_12: { id: 'e_m_12', name: 'Meydan', lat: 39.732097, lng: 36.990881, color: '#F44336' },
    t_k_1: { id: 't_k_1', name: 'Terminal', lat: 39.623613, lng: 37.095244, color: '#4CAF50' },
    t_k_2: { id: 't_k_2', name: 'Stop 2', lat: 39.616656, lng: 37.096916, color: '#FFC107' },
    t_k_3: { id: 't_k_3', name: 'Stop 3', lat: 39.614738, lng: 37.085097, color: '#F44336' },
    t_k_4: { id: 't_k_4', name: 'Stop 4', lat: 39.605303, lng: 37.089000, color: '#4CAF50' },
    t_k_5: { id: 't_k_5', name: 'Stop 5', lat: 39.600000, lng: 37.101955, color: '#FFC107' },
    t_k_6: { id: 't_k_6', name: 'Stop 6', lat: 39.600000, lng: 37.113897, color: '#F44336' },
    t_k_7: { id: 't_k_7', name: 'Stop 7', lat: 39.600000, lng: 37.099586, color: '#4CAF50' },
    t_k_8: { id: 't_k_8', name: 'Stop 8', lat: 39.614642, lng: 37.110309, color: '#FFC107' },
    t_k_9: { id: 't_k_9', name: 'Stop 9', lat: 39.619284, lng: 37.113763, color: '#F44336' },
    t_k_10: { id: 't_k_10', name: 'Stop 10', lat: 39.618164, lng: 37.128136, color: '#4CAF50' },
    t_k_11: { id: 't_k_11', name: 'Stop 11', lat: 39.623606, lng: 37.140848, color: '#FFC107' },
    t_k_12: { id: 't_k_12', name: 'Stop 12', lat: 39.610335, lng: 37.147303, color: '#F44336' },
    t_k_13: { id: 't_k_13', name: 'Stop 13', lat: 39.617149, lng: 37.150000, color: '#4CAF50' },
    t_k_14: { id: 't_k_14', name: 'Stop 14', lat: 39.619717, lng: 37.135608, color: '#FFC107' },
    t_k_15: { id: 't_k_15', name: 'Stop 15', lat: 39.634631, lng: 37.125472, color: '#F44336' },
    t_k_16: { id: 't_k_16', name: 'Kampus', lat: 39.630252, lng: 37.129909, color: '#4CAF50' }
};

// --- HARİTA HESAPLAMALARI (Değişmedi) ---
let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
Object.values(RAW_STOPS).forEach(stop => {
    if (stop.lat < minLat) minLat = stop.lat;
    if (stop.lat > maxLat) maxLat = stop.lat;
    if (stop.lng < minLng) minLng = stop.lng;
    if (stop.lng > maxLng) maxLng = stop.lng;
});
const latPad = (maxLat - minLat) * 0.15 || 0.01;
const lngPad = (maxLng - minLng) * 0.15 || 0.01;
minLat -= latPad; maxLat += latPad;
minLng -= lngPad; maxLng += lngPad;
const mapWidth = 12800;
const mapHeight = 4500;
const STOPS = {};
Object.values(RAW_STOPS).forEach(stop => {
    STOPS[stop.id] = {
        ...stop,
        cx: ((stop.lng - minLng) / (maxLng - minLng)) * mapWidth,
        cy: mapHeight - ((stop.lat - minLat) / (maxLat - minLat)) * mapHeight,
    };
});

const RAW_LINES = [
    { id: 1, name: "Merkez - Universitesi", stops: ['m_u_1', 'm_u_2', 'm_u_3', 'm_u_4', 'm_u_5', 'm_u_6', 'm_u_7', 'm_u_8', 'm_u_9', 'm_u_10', 'm_u_11', 'm_u_12', 'm_u_13', 'm_u_14'] },
    { id: 2, name: "Sanayi - Hastane", stops: ['s_h_1', 's_h_2', 's_h_3', 's_h_4', 's_h_5', 's_h_6', 's_h_7', 's_h_8', 's_h_9', 's_h_10', 's_h_11'] },
    { id: 3, name: "Baglar - Carsi", stops: ['b_c_1', 'b_c_2', 'b_c_3', 'b_c_4', 'b_c_5', 'b_c_6', 'b_c_7', 'b_c_8', 'b_c_9'] },
    { id: 4, name: "Esentepe - Meydan", stops: ['e_m_1', 'e_m_2', 'e_m_3', 'e_m_4', 'e_m_5', 'e_m_6', 'e_m_7', 'e_m_8', 'e_m_9', 'e_m_10', 'e_m_11', 'e_m_12'] },
    { id: 5, name: "Terminal - Kampus", stops: ['t_k_1', 't_k_2', 't_k_3', 't_k_4', 't_k_5', 't_k_6', 't_k_7', 't_k_8', 't_k_9', 't_k_10', 't_k_11', 't_k_12', 't_k_13', 't_k_14', 't_k_15', 't_k_16'] }
];

const LINES = RAW_LINES.map(line => {
    if (line.stops.length === 0) return { ...line, paths: [] };
    const pathStr = "M " + line.stops.map(stopId => `${STOPS[stopId].cx} ${STOPS[stopId].cy}`).join(" L ");
    return { ...line, paths: [pathStr] };
});

function App() {
    const [selectedLineId, setSelectedLineId] = useState(1);
    const [selectedStopId, setSelectedStopId] = useState('m_u_1');
    const [isCardVisible, setIsCardVisible] = useState(true);
    const [predictionsMap, setPredictionsMap] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    // Simülasyon saati (Eğitim verisi sınırlarına sadık kalarak 22:30 yapıldı)
    const [simTime, setSimTime] = useState(new Date("2024-01-01T22:30:00"));
    const [scheduleData, setScheduleData] = useState([]);
    const [activeBuses, setActiveBuses] = useState([]);
    const lastFetchMinRef = useRef(-1);

    // 1. Mock API: Programı Yerelden Oluştur
    useEffect(() => {
        const startHour = simTime.getHours();
        const startMin = simTime.getMinutes();

        const mockSchedule = LINES.map((line, lineIndex) => {
            const stops = line.stops.map((stopId, stopIndex) => {
                const totalMinutes = (startHour * 60) + startMin + (stopIndex * 3);
                const h = Math.floor((totalMinutes % 1440) / 60).toString().padStart(2, '0');
                const m = (totalMinutes % 60).toString().padStart(2, '0');
                return { stop_id: stopId, arrival_time: `${h}:${m}` };
            });
            return { trip_id: `trip_${lineIndex}`, line_id: line.id, stops: stops };
        });

        setScheduleData(mockSchedule);

        const buses = mockSchedule.map(trip => {
            return {
                trip_id: trip.trip_id,
                line_id: trip.line_id,
                stops: trip.stops,
                cumulative_delay: 0,
                current_stop_index: 0,
                parsed_stops: trip.stops.map(s => {
                    const [hours, minutes] = s.arrival_time.split(':');
                    const d = new Date(simTime);
                    d.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0);
                    return { ...s, time: d };
                })
            };
        });
        setActiveBuses(buses);
    }, []);

    // 2. Simülasyon Timer'ı (Sınır Koruyuculu)
    useEffect(() => {
        const timer = setInterval(() => {
            setSimTime(prevTime => {
                let nextTime = new Date(prevTime.getTime() + 60000);

                if (nextTime.getHours() >= 23) {
                    nextTime.setDate(nextTime.getDate() + 1);
                    nextTime.setHours(6, 0, 0, 0);
                } else if (nextTime.getHours() < 6) {
                    nextTime.setHours(6, 0, 0, 0);
                }

                setActiveBuses(prevBuses => {
                    return prevBuses.map(bus => {
                        const currentSimMin = nextTime.getHours() * 60 + nextTime.getMinutes();
                        let newDelay = bus.cumulative_delay;
                        let passedStops = -1;

                        for(let i = 0; i < bus.parsed_stops.length; i++) {
                            const st = bus.parsed_stops[i];
                            if((st.time.getHours() * 60 + st.time.getMinutes()) <= currentSimMin) {
                                passedStops = i;
                            }
                        }

                        if(passedStops > bus.current_stop_index) {
                            const randomEvent = Math.random();
                            if (randomEvent < 0.6) newDelay += Math.floor(Math.random() * 3);
                            else if (randomEvent < 0.8) newDelay -= Math.floor(Math.random() * 2) + 1;
                            newDelay = Math.max(0, newDelay);
                        }

                        return {
                            ...bus,
                            cumulative_delay: newDelay,
                            current_stop_index: passedStops > -1 ? passedStops : 0
                        };
                    });
                });
                return nextTime;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // 3. TAHMİN ÇEKME FONKSİYONU (YENİ MODEL UYUMLU - 41 KOLON)
    const fetchAllPredictionsForLine = async (lineId, currentSimTime, currentBuses) => {
        const line = LINES.find(l => l.id === lineId);
        if (!line) return;

        setIsLoading(true);
        const newPredictions = { ...predictionsMap };

        const predictionPromises = line.stops.map(async (stopId, index) => {
            let cumulativeDelay = 0;
            const bus = currentBuses.find(b => b.line_id === lineId);
            if (bus) cumulativeDelay = bus.cumulative_delay;

            let plannedHour = currentSimTime.getHours();
            let schedulePlannedStr = "08:00";
            if (bus) {
                const stopInfo = bus.stops.find(s => s.stop_id === stopId);
                if (stopInfo) {
                    schedulePlannedStr = stopInfo.arrival_time;
                    plannedHour = parseInt(schedulePlannedStr.split(':')[0], 10);
                }
            }
            const day = currentSimTime.getDay();

            // Eğitim verisi sınırını (Max 22) aşmamak için:
            const modelHour = Math.min(plannedHour, 22);

            let realDataRow = scenarioData.find(row => row.stop_id === stopId && row.hour_of_day === modelHour);
            if (!realDataRow) {
                realDataRow = scenarioData.find(row => row.stop_id === stopId) || scenarioData[0];
            }

            // --- SÖZLÜKLER ---
            const stopTypeMap = { "residential": 0, "commercial": 1, "transfer": 2, "terminal": 3 };
            const weatherMap = { "clear": 0, "cloudy": 1, "rain": 2, "snow": 3, "fog": 4 };
            const roadSurfaceMap = { "dry": 0, "wet": 1, "snow": 2, "ice": 3 };

            // --- ZAMAN VE TRAFİK MANTIĞI (Override) ---
            const simIsPeak = (modelHour >= 7 && modelHour <= 9) || (modelHour >= 16 && modelHour <= 19) ? 1 : 0;
            const simIsNight = (modelHour < 6 || modelHour > 21) ? 1 : 0;
            const simTrafficLevel = simIsNight ? 0 : (simIsPeak ? 2 : 1);

            let simTimeBucket = 4; // Gece varsayılan
            if (modelHour < 6) simTimeBucket = 0;
            else if (modelHour <= 9) simTimeBucket = 1;
            else if (modelHour < 16) simTimeBucket = 2;
            else if (modelHour <= 19) simTimeBucket = 3;

            const simHourDowInt = parseInt(`${modelHour}${day.toString().padStart(2, '0')}`);
            const speedFactor = simIsNight ? 1.2 : (realDataRow.speed_factor || 1.0);
            const precipMm = realDataRow.is_raining ? 2.5 : 0.0;

            // ========================================================
            // 🚀 YENİ MODELİN İSTEDİĞİ 41 KOLONLUK TAM PAYLOAD 🚀
            // ========================================================
            const requestData = {
                // --- GRUP 1: ZAMAN VE TRAFİK ---
                hour_of_day: modelHour,
                is_weekend: (day === 0 || day === 6) ? 1 : 0,
                is_peak: simIsPeak,
                is_night: simIsNight,
                traffic_level: simTrafficLevel,
                time_bucket: simTimeBucket,
                hour_dow_int: simHourDowInt,
                cumulative_delay_min: cumulativeDelay,
                day_of_week: day,

                // --- GRUP 2: DURAK VE FİZİKSEL ---
                stop_sequence: realDataRow.stop_sequence || (index + 1),
                distance_from_prev_km: realDataRow.distance_from_prev_km || 1.2,
                shelter_available: realDataRow.shelter_available || 1,
                bench_available: realDataRow.bench_available || 1,
                is_transfer_hub: realDataRow.is_transfer_hub || 0,
                is_terminal: realDataRow.is_terminal || 0,
                stop_type: typeof realDataRow.stop_type === 'string' ? (stopTypeMap[realDataRow.stop_type] || 0) : (realDataRow.stop_type || 0),

                // --- GRUP 3: HAVA DURUMU ---
                temperature_c: realDataRow.temperature_c || 15.0,
                wind_speed_kmh: realDataRow.wind_speed_kmh || 10.0,
                humidity_pct: realDataRow.humidity_pct || 60.0,
                is_raining: realDataRow.is_raining || 0,
                weather_condition: typeof realDataRow.weather_condition === 'string' ? (weatherMap[realDataRow.weather_condition] || 0) : (realDataRow.weather_condition || 0),
                weather_severity: realDataRow.weather_severity || 1.0,
                precip_x_wind: realDataRow.precip_x_wind || 0.0,

                // --- GRUP 4: SEFER VE GEÇMİŞ ---
                speed_factor: speedFactor,
                scheduled_travel_time_min: realDataRow.scheduled_travel_time_min || 3.0,
                planned_duration_min: realDataRow.planned_duration_min || 15.0,
                traffic_severity: simIsNight ? 0.5 : (realDataRow.traffic_severity || 1.0),
                condition_score: realDataRow.condition_score || 8.0,
                stop_hist_delay_mean: realDataRow.stop_hist_delay_mean || 0.0,
                stop_hist_delay_std: realDataRow.stop_hist_delay_std || 0.0,
                line_hist_delay_mean: realDataRow.line_hist_delay_mean || 0.0,

                // --- GRUP 5: YENİ EKLENEN 10 ÖZELLİK ---
                feels_like_c: realDataRow.feels_like_c || (realDataRow.temperature_c - 2),
                minutes_to_next_bus: realDataRow.minutes_to_next_bus || 15.0,
                road_surface: typeof realDataRow.road_surface === 'string' ? (roadSurfaceMap[realDataRow.road_surface] || 0) : (realDataRow.road_surface || 0),
                transit_delay_risk: simIsPeak ? 0.8 : 0.2,
                departure_delay_min: realDataRow.departure_delay_min || 0.0,
                precipitation_mm: precipMm,
                is_heavy_rain: precipMm > 5.0 ? 1 : 0,
                passenger_demand_multiplier: simIsNight ? 0.5 : (simIsPeak ? 1.5 : 1.0),
                visibility_km: realDataRow.visibility_km || 10.0,
                speed_x_cum_delay: speedFactor * cumulativeDelay
            };

            try {
                const response = await fetch('http://127.0.0.1:8000/predict', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestData)
                });
                const data = await response.json();

                const [ph, pm] = schedulePlannedStr.split(':');
                let plannedDate = new Date(currentSimTime.getTime());
                plannedDate.setHours(ph, pm, 0);

                const modelExtraDelay = data.arrival_delay_min || 0;
                const totalExpectedDelay = cumulativeDelay + modelExtraDelay;
                const estimatedDate = new Date(plannedDate.getTime() + totalExpectedDelay * 60000);

                return {
                    stopId,
                    data: {
                        id: stopId,
                        plannedTime: schedulePlannedStr,
                        estimatedTime: estimatedDate.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
                        delay: Math.round(totalExpectedDelay),
                        passengers_waiting: data.estimated_crowd !== undefined ? data.estimated_crowd : 20,
                        recommendation: totalExpectedDelay > 5 ? "Gecikme yüksek, alternatif rotaları değerlendirin." : "Otobüs planlanan sürede ilerliyor."
                    }
                };
            } catch (e) {
                console.error(`Durağı ${stopId} çekilemedi:`, e);
                return null;
            }
        });

        const results = await Promise.all(predictionPromises);
        results.forEach(res => {
            if (res) newPredictions[res.stopId] = res.data;
        });

        setPredictionsMap(newPredictions);
        setIsLoading(false);
    };

    // --- TETİKLEYİCİLER ---
    useEffect(() => {
        if (activeBuses.length === 0) return;
        fetchAllPredictionsForLine(selectedLineId, simTime, activeBuses);
    }, [selectedLineId, activeBuses.map(b => b.current_stop_index).join(',')]);

    useEffect(() => {
        if (activeBuses.length > 0) {
            fetchAllPredictionsForLine(selectedLineId, simTime, activeBuses);
        }
    }, [selectedLineId]);

    const handleStopSelect = (stopId) => {
        setSelectedStopId(stopId);
        setIsCardVisible(true);
    };

    const handleLineSelect = (lineId) => {
        setSelectedLineId(lineId);
        const newLine = LINES.find(l => l.id === lineId);
        if (newLine && newLine.stops.length > 0) {
            setSelectedStopId(newLine.stops[0]);
            setIsCardVisible(true);
        }
    };

    const selectedLine = LINES.find(l => l.id === selectedLineId);
    const displayStop = selectedStopId && predictionsMap[selectedStopId]
        ? { ...STOPS[selectedStopId], ...predictionsMap[selectedStopId] }
        : STOPS[selectedStopId];

    const formattedSimTime = simTime.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

    return (
        <>
            <Header />
            <div className="absolute top-24 right-8 z-50 bg-secondary-blue/90 border border-brand-orange/50 p-4 rounded-xl kiosk-shadow backdrop-blur-md text-center">
                <div className="text-sm text-brand-orange font-bold uppercase tracking-wider mb-1">Simülasyon Saati</div>
                <div className="text-3xl text-white font-mono">{formattedSimTime}</div>
            </div>
            <LineSelector lines={LINES} selectedLineId={selectedLineId} onLineSelect={handleLineSelect} />
            <main className="flex-grow relative map-container overflow-hidden flex items-center">
                <MapView
                    selectedLine={selectedLine}
                    stopsData={STOPS}
                    selectedStopId={selectedStopId}
                    onStopSelect={handleStopSelect}
                    simTime={simTime}
                    activeBuses={activeBuses}
                    predictionsMap={predictionsMap}
                />
                {displayStop && (
                    <StopInfoCard
                        isVisible={isCardVisible}
                        onClose={() => setIsCardVisible(false)}
                        stop={displayStop}
                        lineName={selectedLine?.name}
                        isLoading={isLoading && !predictionsMap[selectedStopId]}
                    />
                )}
            </main>
        </>
    );
}

export default App;