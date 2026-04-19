import { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import LineSelector from './components/LineSelector';
import MapView from './components/MapView';
import StopInfoCard from './components/StopInfoCard';
import { STOPS, LINES } from './config/constants';
import { getPrediction } from './services/apiService';
import { buildPayload } from './utils/payloadBuilder';
import { useSimulation } from './hooks/useSimulation';

import line1Data from './data/line_1.json';
import line2Data from './data/line_2.json';
import line3Data from './data/line_3.json';
import line4Data from './data/line_4.json';
import line5Data from './data/line_5.json';

const lineDataMap = { 1: line1Data, 2: line2Data, 3: line3Data, 4: line4Data, 5: line5Data };

/**
 * App Component
 * * This is the root component of the "Sivas Smart Stop" application.
 * It serves as the central state controller, orchestrating the interaction between
 * the transit simulation, the machine learning prediction service, and the UI components.
 * * Key Responsibilities:
 * 1. State Management: Tracks selected lines, stops, and AI prediction results.
 * 2. Prediction Lifecycle: Triggers API calls to the FastAPI backend whenever
 * the simulation progresses or a line changes.
 * 3. Data Integration: Combines static configuration, historical JSON data,
 * and real-time ML results to provide a comprehensive transit overview.
 * * @returns {JSX.Element} The rendered application dashboard.
 */
function App() {
  const [selectedLineId, setSelectedLineId] = useState(1);
  const [selectedStopId, setSelectedStopId] = useState('m_u_1');
  const [isCardVisible, setIsCardVisible] = useState(true);
  const [predictionsMap, setPredictionsMap] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const { simTime, activeBuses, setExternalPredictions } = useSimulation(selectedLineId);

  useEffect(() => {
    setExternalPredictions(predictionsMap);
  }, [predictionsMap]);

  const handleLineSelect = (lineId) => {
    setSelectedLineId(lineId);
    const l = LINES.find(line => line.id === lineId);
    if (l) setSelectedStopId(l.stops[0]);
    setPredictionsMap({});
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
          estimatedTime: "Passed",
          delay: Math.round(bus.cumulative_delay),
          passengers_waiting: 0,
          isPassed: true,
          recommendation: "Bus Departed ✅"
        };
        return;
      }

      const realDataRow = activeLineJSONData.find(row => row.stop_id === sid && row.hour_of_day === modelHour)
          || activeLineJSONData.find(row => row.stop_id === sid)
          || activeLineJSONData[0];

      const payload = buildPayload(realDataRow, modelHour, bus.cumulative_delay, idx, currentLineNum, bus.trip_id);

      const data = await getPrediction(payload);

      const [ph, pm] = plannedTimeStr.split(':');
      let estimatedDate = new Date(simTime);
      estimatedDate.setHours(parseInt(ph), parseInt(pm) + data.arrival_delay_min);

      updates[sid] = {
        id: sid,
        plannedTime: plannedTimeStr,
        estimatedTime: estimatedDate.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        delay: Math.round(data.arrival_delay_min),
        passengers_waiting: Math.max(0, data.estimated_crowd),
        isPassed: false,
        recommendation: data.arrival_delay_min > 5 ? "High delay!" : "Normal service."
      };
    });

    await Promise.all(promises);
    setPredictionsMap(prev => ({ ...prev, ...updates }));
    setIsLoading(false);
  };

  useEffect(() => {
    if (activeBuses.length > 0) fetchPredictions();
  }, [selectedLineId, activeBuses.map(b => b.current_stop_index).join(',')]);

  const displayStop = predictionsMap[selectedStopId]
      ? { ...STOPS[selectedStopId], ...predictionsMap[selectedStopId] }
      : STOPS[selectedStopId];

  return (
      <>
        <Header simTime={simTime} />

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