import { useState, useEffect } from 'react';
import './App.css';

// 1. Bileşenler (Components)
import Header from './components/Header';
import LineSelector from './components/LineSelector';
import MapView from './components/MapView';
import StopInfoCard from './components/StopInfoCard';

// 2. Konfigürasyon ve Sabitler (Config)
import { STOPS, LINES } from './config/constants';

// 3. Servisler ve Yardımcılar (Services & Utils)
import { getPrediction } from './services/apiService';
import { buildPayload } from './utils/payloadBuilder';

// 4. Özel Kancalar (Hooks)
import { useSimulation } from './hooks/useSimulation';

// 5. Veriler (JSON Data)
import line1Data from './data/line_1.json';
import line2Data from './data/line_2.json';
import line3Data from './data/line_3.json';
import line4Data from './data/line_4.json';
import line5Data from './data/line_5.json';

const lineDataMap = { 1: line1Data, 2: line2Data, 3: line3Data, 4: line4Data, 5: line5Data };

function App() {
  const [selectedLineId, setSelectedLineId] = useState(1);
  const [selectedStopId, setSelectedStopId] = useState('m_u_1');
  const [isCardVisible, setIsCardVisible] = useState(true);
  const [predictionsMap, setPredictionsMap] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Simülasyon motorunu kancadan (hook) çağırıyoruz
  const { simTime, activeBuses, setExternalPredictions } = useSimulation(selectedLineId);

  // Tahmin haritası değiştikçe hook içindeki referansı güncelle
  useEffect(() => {
    setExternalPredictions(predictionsMap);
  }, [predictionsMap]);

  const handleLineSelect = (lineId) => {
    setSelectedLineId(lineId);
    const l = LINES.find(line => line.id === lineId);
    if (l) setSelectedStopId(l.stops[0]);
    setPredictionsMap({}); // Yeni hatta geçerken eski verileri temizle
  };

  const fetchPredictions = async () => {
    const line = LINES.find(l => l.id === selectedLineId);
    const bus = activeBuses.find(b => b.line_id === selectedLineId);
    if (!line || !bus) return;

    setIsLoading(true);
    const currentLineNum = Number(selectedLineId);
    const activeLineJSONData = lineDataMap[currentLineNum] || lineDataMap[1];
    const modelHour = Math.min(simTime.getHours(), 22);
    const updates = {};

    const promises = line.stops.map(async (sid, idx) => {
      const isPassed = idx < bus.current_stop_index;
      const plannedTimeStr = bus.stops[idx]?.arrival_time || "14:00";

      if (isPassed) {
        updates[sid] = {
          id: sid,
          plannedTime: plannedTimeStr,
          estimatedTime: "Geçti",
          delay: Math.round(bus.cumulative_delay),
          passengers_waiting: 0,
          isPassed: true,
          recommendation: "Otobüs ayrıldı ✅"
        };
        return;
      }

      // Veri hazırlama (Utils kullanımı)
      const realDataRow = activeLineJSONData.find(row => row.stop_id === sid && row.hour_of_day === modelHour)
          || activeLineJSONData.find(row => row.stop_id === sid)
          || activeLineJSONData[0];

      const payload = buildPayload(realDataRow, modelHour, bus.cumulative_delay, idx, currentLineNum);

      // API Çağrısı (Service kullanımı)
      const data = await getPrediction(payload);

      const [ph, pm] = plannedTimeStr.split(':');
      let estimatedDate = new Date(simTime);
      estimatedDate.setHours(parseInt(ph), parseInt(pm) + data.arrival_delay_min);

      updates[sid] = {
        id: sid,
        plannedTime: plannedTimeStr,
        estimatedTime: estimatedDate.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        delay: Math.round(data.arrival_delay_min),
        passengers_waiting: data.estimated_crowd,
        isPassed: false,
        recommendation: data.arrival_delay_min > 5 ? "Gecikme yüksek!" : "Normal seyir."
      };
    });

    await Promise.all(promises);
    setPredictionsMap(prev => ({ ...prev, ...updates }));
    setIsLoading(false);
  };

  // Otobüs her durak değiştirdiğinde veya hat değiştiğinde tahminleri yenile
  useEffect(() => {
    if (activeBuses.length > 0) fetchPredictions();
  }, [selectedLineId, activeBuses.map(b => b.current_stop_index).join(',')]);

  const displayStop = predictionsMap[selectedStopId]
      ? { ...STOPS[selectedStopId], ...predictionsMap[selectedStopId] }
      : STOPS[selectedStopId];

  return (
      <>
        <Header />
        <div className="simulation-clock">
          <div className="label">Simülasyon Saati</div>
          <div className="time">{simTime.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</div>
        </div>

        <LineSelector lines={LINES} selectedLineId={selectedLineId} onLineSelect={handleLineSelect} />

        <main className="map-container">
          <MapView
              selectedLine={LINES.find(l => l.id === selectedLineId)}
              stopsData={STOPS}
              selectedStopId={selectedStopId}
              onStopSelect={(id) => { setSelectedStopId(id); setIsCardVisible(true); }}
              simTime={simTime}
              activeBuses={activeBuses}
              predictionsMap={predictionsMap}
          />
          {displayStop && (
              <StopInfoCard
                  isVisible={isCardVisible}
                  onClose={() => setIsCardVisible(false)}
                  stop={displayStop}
                  lineName={LINES.find(l => l.id === selectedLineId)?.name}
                  isLoading={isLoading && !predictionsMap[selectedStopId]}
              />
          )}
        </main>
      </>
  );
}

export default App;