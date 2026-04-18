import { useState, useEffect, useRef } from 'react';
import './App.css';
import Header from './components/Header';
import LineSelector from './components/LineSelector';
import MapView from './components/MapView';
import StopInfoCard from './components/StopInfoCard';
import scenarioData from './data/hackathon_scenario_data.json';

// --- STOPS VE LINES TANIMLARI ---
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

const mapWidth = 12800;
const mapHeight = 4500;
const STOPS = {};
Object.values(RAW_STOPS).forEach(stop => {
  STOPS[stop.id] = { ...stop, cx: ((stop.lng - 36.9) / 0.3) * mapWidth, cy: mapHeight - ((stop.lat - 39.6) / 0.3) * mapHeight };
});

const RAW_LINES = [
  { id: 1, name: "Merkez - Universitesi", stops: ['m_u_1', 'm_u_2', 'm_u_3', 'm_u_4', 'm_u_5', 'm_u_6', 'm_u_7', 'm_u_8', 'm_u_9', 'm_u_10', 'm_u_11', 'm_u_12', 'm_u_13', 'm_u_14'] },
  { id: 2, name: "Sanayi - Hastane", stops: ['s_h_1', 's_h_2', 's_h_3', 's_h_4', 's_h_5', 's_h_6', 's_h_7', 's_h_8', 's_h_9', 's_h_10', 's_h_11'] },
  { id: 3, name: "Baglar - Carsi", stops: ['b_c_1', 'b_c_2', 'b_c_3', 'b_c_4', 'b_c_5', 'b_c_6', 'b_c_7', 'b_c_8', 'b_c_9'] },
  { id: 4, name: "Esentepe - Meydan", stops: ['e_m_1', 'e_m_2', 'e_m_3', 'e_m_4', 'e_m_5', 'e_m_6', 'e_m_7', 'e_m_8', 'e_m_9', 'e_m_10', 'e_m_11', 'e_m_12'] },
  { id: 5, name: "Terminal - Kampus", stops: ['t_k_1', 't_k_2', 't_k_3', 't_k_4', 't_k_5', 't_k_6', 't_k_7', 't_k_8', 't_k_9', 't_k_10', 't_k_11', 't_k_12', 't_k_13', 't_k_14', 't_k_15', 't_k_16'] }
];

const LINES = RAW_LINES.map(line => ({ ...line, paths: ["M " + line.stops.map(s => `${STOPS[s].cx} ${STOPS[s].cy}`).join(" L ")] }));

function App() {
  const [selectedLineId, setSelectedLineId] = useState(1);
  const [selectedStopId, setSelectedStopId] = useState('m_u_1');
  const [isCardVisible, setIsCardVisible] = useState(true);
  const [predictionsMap, setPredictionsMap] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [simTime, setSimTime] = useState(new Date("2024-01-01T08:00:00"));
  const [activeBuses, setActiveBuses] = useState([]);

  useEffect(() => {
    const startHour = simTime.getHours();
    const startMin = simTime.getMinutes();
    const buses = LINES.map((line, idx) => {
      const stops = line.stops.map((sid, sidx) => {
        const totalMin = (startHour * 60) + startMin + (sidx * 3);
        const d = new Date(simTime); d.setHours(Math.floor(totalMin/60), totalMin%60, 0);
        return { stop_id: sid, time: d, arrival_time: `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}` };
      });
      return { trip_id: `t_${idx}`, line_id: line.id, stops, cumulative_delay: 0, current_stop_index: 0 };
    });
    setActiveBuses(buses);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSimTime(prev => {
        const next = new Date(prev.getTime() + 60000);
        if (next.getHours() >= 23) { next.setHours(6, 0, 0); }
        setActiveBuses(buses => buses.map(bus => {
          const curMin = next.getHours()*60 + next.getMinutes();
          let idx = -1;
          bus.stops.forEach((s, i) => { if ((s.time.getHours()*60 + s.time.getMinutes()) <= curMin) idx = i; });
          return { ...bus, current_stop_index: idx > -1 ? idx : 0, cumulative_delay: bus.cumulative_delay + (Math.random() < 0.2 ? 1 : 0) };
        }));
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchPredictions = async () => {
    const line = LINES.find(l => l.id === selectedLineId);
    if (!line) return;
    setIsLoading(true);
    const bus = activeBuses.find(b => b.line_id === selectedLineId);
    const newMap = { ...predictionsMap };

    const promises = line.stops.map(async (sid, idx) => {
      const modelHour = Math.min(simTime.getHours(), 22);
      const isPeak = (modelHour >= 7 && modelHour <= 9) || (modelHour >= 16 && modelHour <= 19) ? 1 : 0;
      const isNight = modelHour < 6 || modelHour > 21 ? 1 : 0;
      let stopType = 0;
      if (sid.includes("u_14") || sid.includes("h_11")) stopType = 3;
      else if (sid.includes("m_u_1") || idx === 0) stopType = 2;

      const payload = {
        hour_of_day: modelHour, is_weekend: 0, is_peak: isPeak, is_night: isNight, traffic_level: isNight ? 0 : (isPeak ? 2 : 1),
        time_bucket: isNight ? 4 : (isPeak ? 1 : 2), hour_dow_int: modelHour * 10 + 1, cumulative_delay_min: bus?.cumulative_delay || 0,
        day_of_week: 1, stop_sequence: idx + 1, distance_from_prev_km: 1.0 + (idx * 0.1), shelter_available: idx % 2 === 0 ? 1 : 0,
        bench_available: 1, is_transfer_hub: stopType === 2 ? 1 : 0, is_terminal: stopType === 3 ? 1 : 0, stop_type: stopType,
        temperature_c: 15, wind_speed_kmh: 10, humidity_pct: 60, is_raining: 0, weather_condition: 0, weather_severity: 1, precip_x_wind: 0,
        speed_factor: isNight ? 1.2 : 0.9, scheduled_travel_time_min: 3, planned_duration_min: 15, traffic_severity: isPeak ? 2 : 0.5,
        condition_score: 8, stop_hist_delay_mean: 2, stop_hist_delay_std: 1, line_hist_delay_mean: 2,
        feels_like_c: 13, minutes_to_next_bus: 15, road_surface: 0, transit_delay_risk: isPeak ? 0.8 : 0.2, departure_delay_min: 0,
        precipitation_mm: 0, is_heavy_rain: 0, passenger_demand_multiplier: isPeak ? 1.5 : 1.0, visibility_km: 10, speed_x_cum_delay: 0
      };

      try {
        const res = await fetch('http://127.0.0.1:8000/predict', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json();
        newMap[sid] = {
          id: sid, plannedTime: bus?.stops[idx]?.arrival_time || "08:00",
          estimatedTime: new Date(simTime.getTime() + (data.arrival_delay_min + (bus?.cumulative_delay || 0)) * 60000).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
          delay: Math.round(data.arrival_delay_min + (bus?.cumulative_delay || 0)),
          passengers_waiting: data.estimated_crowd + (Math.floor(Math.random() * 5) - 2),
          recommendation: data.arrival_delay_min > 5 ? "Gecikme yüksek!" : "Normal seyir."
        };
      } catch (e) { console.error(e); }
    });
    await Promise.all(promises);
    setPredictionsMap(newMap);
    setIsLoading(false);
  };

  useEffect(() => { if (activeBuses.length > 0) fetchPredictions(); }, [selectedLineId, activeBuses.map(b => b.current_stop_index).join(',')]);

  const displayStop = selectedStopId && predictionsMap[selectedStopId] ? { ...STOPS[selectedStopId], ...predictionsMap[selectedStopId] } : STOPS[selectedStopId];

  return (
      <>
        <Header />
        <div className="absolute top-24 right-8 z-50 bg-secondary-blue/90 border border-brand-orange/50 p-4 rounded-xl kiosk-shadow backdrop-blur-md text-center">
          <div className="text-sm text-brand-orange font-bold uppercase tracking-wider mb-1">Simülasyon Saati</div>
          <div className="text-3xl text-white font-mono">{simTime.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</div>
        </div>
        <LineSelector lines={LINES} selectedLineId={selectedLineId} onLineSelect={id => { setSelectedLineId(id); const l = LINES.find(line => line.id === id); if (l) setSelectedStopId(l.stops[0]); }} />
        <main className="flex-grow relative map-container overflow-hidden flex items-center">
          <MapView selectedLine={LINES.find(l => l.id === selectedLineId)} stopsData={STOPS} selectedStopId={selectedStopId} onStopSelect={id => { setSelectedStopId(id); setIsCardVisible(true); }} simTime={simTime} activeBuses={activeBuses} predictionsMap={predictionsMap} />
          {displayStop && <StopInfoCard isVisible={isCardVisible} onClose={() => setIsCardVisible(false)} stop={displayStop} lineName={LINES.find(l => l.id === selectedLineId)?.name} isLoading={isLoading && !predictionsMap[selectedStopId]} />}
        </main>
      </>
  );
}

export default App;