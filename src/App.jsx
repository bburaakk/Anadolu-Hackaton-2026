import { useState, useEffect, useMemo } from 'react';
import './App.css';

import Header from './components/Header';
import LineSelector from './components/LineSelector';
import MapView from './components/MapView';
import StopInfoCard from './components/StopInfoCard';
import SidebarPanel from './components/SidebarPanel';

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

function App() {
  const [selectedLineId, setSelectedLineId] = useState(1);
  const [selectedStopId, setSelectedStopId] = useState('m_u_1');
  const [isCardVisible, setIsCardVisible] = useState(false);
  const [predictionsMap, setPredictionsMap] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // 🚀 PANEL CONTROL STATES (Trip removed)
  const [startHour, setStartHour] = useState(14);
  const [isPlaying, setIsPlaying] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);

  // Updated hook call (Trip ID is fixed)
  const { simTime, activeBuses, setExternalPredictions } = useSimulation(
    selectedLineId,
    startHour,
    "TRP-00944", // Fixed ID for map tracking
    isPlaying,
    resetTrigger
  );

  useEffect(() => {
    setExternalPredictions(predictionsMap);
  }, [predictionsMap]);

  const handlePause = () => {
    setIsPlaying(false);
  };

  // 🚀 Only takes hour parameter
  const handleSimulationStart = (hour) => {
    setStartHour(hour);
    setPredictionsMap({});
    setResetTrigger(prev => prev + 1);
    setIsPlaying(true);
  };

  const handleLineSelect = (lineId) => {
    console.log(`Line changed: ${selectedLineId} -> ${lineId}`);

    // Clear previous line predictions
    const oldLine = LINES.find(line => line.id === selectedLineId);
    if (oldLine) {
      setPredictionsMap(prev => {
        const newMap = { ...prev };
        oldLine.stops.forEach(stopId => {
          delete newMap[stopId];
        });
        console.log(`Cleared predictions for old line ${selectedLineId}`);
        return newMap;
      });
    }

    setSelectedLineId(lineId);
    const l = LINES.find(line => line.id === lineId);
    if (l) setSelectedStopId(l.stops[0]);

    setIsCardVisible(false);
    setResetTrigger(prev => prev + 1);
    setIsPlaying(true);
  };

  // 🚀 API SPAM PREVENTION: Only fetch when selected line stop index changes
  const currentBusIndex = activeBuses.find(b => b.line_id === selectedLineId)?.current_stop_index;

  useEffect(() => {
    if (activeBuses.length > 0 && isPlaying) {
      fetchPredictions();
    }
  }, [selectedLineId, currentBusIndex, isPlaying]);

  // 🚀 Time-based update: refresh predictions every 30 seconds
  useEffect(() => {
    if (!isPlaying || activeBuses.length === 0) return;

    const timeUpdateInterval = setInterval(() => {
      fetchPredictions();
    }, 30000);

    return () => clearInterval(timeUpdateInterval);
  }, [isPlaying, activeBuses.length, selectedLineId]);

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
        const realDataRow =
          activeLineJSONData.find(row => row.stop_id === sid && row.hour_of_day === modelHour)
          || activeLineJSONData[0];

        let passengerCount = 0;
        try {
          const payload = buildPayload(
            realDataRow,
            modelHour,
            bus.cumulative_delay,
            idx,
            currentLineNum,
            bus.trip_id
          );

          const data = await getPrediction(payload);

          passengerCount =
            data.estimated_crowd !== undefined && data.estimated_crowd !== null
              ? Math.max(0, data.estimated_crowd)
              : (realDataRow.passengers_waiting || 0);

        } catch {
          passengerCount = realDataRow.passengers_waiting || 0;
        }

        const [ah, am] = plannedTimeStr.split(':');
        let actualDepartureTime = new Date(simTime);
        actualDepartureTime.setHours(
          parseInt(ah),
          parseInt(am) + 1 + Math.round(bus.cumulative_delay)
        );

        updates[sid] = {
          id: sid,
          plannedTime: plannedTimeStr,
          estimatedTime: actualDepartureTime.toLocaleTimeString('tr-TR', {
            hour: '2-digit',
            minute: '2-digit'
          }),
          delay: Math.round(bus.cumulative_delay),
          passengers_waiting: passengerCount,
          isPassed: true,
          recommendation: "Bus Departed ✅"
        };
        return;
      }

      const realDataRow =
        activeLineJSONData.find(row => row.stop_id === sid && row.hour_of_day === modelHour)
        || activeLineJSONData[0];

      const payload = buildPayload(
        realDataRow,
        modelHour,
        bus.cumulative_delay,
        idx,
        currentLineNum,
        bus.trip_id
      );

      try {
        const data = await getPrediction(payload);

        const [ph, pm] = plannedTimeStr.split(':');

        let estimatedDate = new Date(simTime);
        estimatedDate.setHours(parseInt(ph), parseInt(pm) + Math.round(data.arrival_delay_min));

        const crowdFromJSON = realDataRow.passengers_waiting || 0;

        const finalPassengerCount =
          data.estimated_crowd !== undefined && data.estimated_crowd !== null
            ? Math.max(0, data.estimated_crowd)
            : crowdFromJSON;

        console.log(`Stop ${sid}: API=${data.estimated_crowd}, JSON=${crowdFromJSON}, Final=${finalPassengerCount}`);

        updates[sid] = {
          id: sid,
          plannedTime: plannedTimeStr,
          estimatedTime: estimatedDate.toLocaleTimeString('tr-TR', {
            hour: '2-digit',
            minute: '2-digit'
          }),
          delay: Math.round(data.arrival_delay_min),
          passengers_waiting: Math.max(0, finalPassengerCount),
          isPassed: false,
          recommendation: data.arrival_delay_min > 5 ? "High delay!" : "Normal service.",
          lastUpdated: new Date(simTime)
        };

      } catch (err) {
        console.error("Prediction failed for stop:", sid);

        const [ph, pm] = plannedTimeStr.split(':');
        let fallbackDate = new Date(simTime);
        fallbackDate.setHours(parseInt(ph), parseInt(pm) + 2);

        updates[sid] = {
          id: sid,
          plannedTime: plannedTimeStr,
          estimatedTime: fallbackDate.toLocaleTimeString('tr-TR', {
            hour: '2-digit',
            minute: '2-digit'
          }),
          delay: 2,
          passengers_waiting: Math.max(0, realDataRow.passengers_waiting || 0),
          isPassed: false,
          recommendation: "Service estimation unavailable"
        };
      }
    });

    await Promise.all(promises);

    setPredictionsMap(prevMap => {
      const newMap = { ...prevMap };

      Object.keys(updates).forEach(stopId => {
        newMap[stopId] = updates[stopId];
      });

      console.log(`Updated predictions for line ${selectedLineId}:`, Object.keys(updates));
      return newMap;
    });

    setIsLoading(false);
  };

  const displayStop = useMemo(() => {
    const baseStop = STOPS[selectedStopId];
    const prediction = predictionsMap[selectedStopId];

    if (!prediction) return baseStop;

    if (prediction.isPassed) return { ...baseStop, ...prediction };

    if (prediction.plannedTime && prediction.delay !== undefined) {
      const [ph, pm] = prediction.plannedTime.split(':');
      let estimatedDate = new Date(simTime);
      estimatedDate.setHours(parseInt(ph), parseInt(pm) + prediction.delay);

      return {
        ...baseStop,
        ...prediction,
        estimatedTime: estimatedDate.toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit'
        })
      };
    }

    return { ...baseStop, ...prediction };
  }, [selectedStopId, predictionsMap, simTime]);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0b1120] overflow-hidden text-white font-sans">

      <div className="flex flex-col shrink-0">
        <Header simTime={simTime} />
        <LineSelector
          lines={LINES}
          selectedLineId={selectedLineId}
          onLineSelect={handleLineSelect}
        />
      </div>

      <div className="flex flex-1 w-full overflow-hidden relative mt-2">

        <SidebarPanel onSimulate={handleSimulationStart} onPause={handlePause} />

        <main className="flex-1 relative map-container overflow-hidden">
          <MapView
            selectedLine={LINES.find(l => l.id === selectedLineId)}
            stopsData={STOPS}
            selectedStopId={selectedStopId}
            onStopSelect={(id) => {
              setSelectedStopId(id);
              setIsCardVisible(true);
            }}
            simTime={simTime}
            activeBuses={activeBuses}
            predictionsMap={predictionsMap}
            resetTrigger={resetTrigger}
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
      </div>
    </div>
  );
}

export default App;