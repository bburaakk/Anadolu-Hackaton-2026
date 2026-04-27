import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Header from './components/Header';
import MapView from './components/MapView';
import LineSelector from './components/LineSelector';
import SidebarPanel from './components/SidebarPanel';
import StopInfoCard from './components/StopInfoCard';
import { LINES, STOPS } from './config/constants';
import { getPrediction } from './services/apiService';
import { buildPayload } from './utils/payloadBuilder';

import line1Data from './data/line_1.json';
import line2Data from './data/line_2.json';
import line3Data from './data/line_3.json';
import line4Data from './data/line_4.json';
import line5Data from './data/line_5.json';

import { useSimulation } from './hooks/useSimulation';

const lineDataMap = {
  1: line1Data,
  2: line2Data,
  3: line3Data,
  4: line4Data,
  5: line5Data
};

/**
 * Main App Component.
 * This is the root component of the application. It orchestrates the map,
 * sidebar, line selector, and manages the simulation state for transit predictions.
 * 
 * @returns {JSX.Element} The rendered main application layout.
 */
function App() {
  const [selectedLineId, setSelectedLineId] = useState(1);
  const [selectedStopId, setSelectedStopId] = useState('m_u_1');
  const [isCardVisible, setIsCardVisible] = useState(false);
  const [predictionsMap, setPredictionsMap] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(false);

  const [startHour, setStartHour] = useState(new Date().getHours());
  const [currentTripId, setCurrentTripId] = useState("TRP-00001");
  const [isPlaying, setIsPlaying] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(0);

  const { simTime, activeBuses, setExternalPredictions } = useSimulation(
    selectedLineId,
    startHour,
    currentTripId,
    isPlaying,
    resetTrigger
  );

  useEffect(() => {
    setExternalPredictions(predictionsMap);
  }, [predictionsMap, setExternalPredictions]);

  const handleSimulationStart = (hour, tripId) => {
    setStartHour(hour);
    setCurrentTripId(tripId);
    setPredictionsMap({});
    setResetTrigger(prev => prev + 1);
    setIsPlaying(true);
    setApiError(false);
  };

  const handleLineSelect = (lineId) => {
    const oldLine = LINES.find(line => line.id === selectedLineId);
    if (oldLine) {
      setPredictionsMap(prev => {
        const newMap = { ...prev };
        oldLine.stops.forEach(stopId => {
          delete newMap[stopId];
        });
        return newMap;
      });
    }

    setSelectedLineId(lineId);
    const l = LINES.find(line => line.id === lineId);
    if (l) setSelectedStopId(l.stops[0]);

    setIsCardVisible(false);
    setResetTrigger(prev => prev + 1);
    setIsPlaying(false);
    setApiError(false); 
  };


  const fetchPredictions = useCallback(async () => {
    const line = LINES.find(l => l.id === selectedLineId);
    const bus = activeBuses.find(b => b.line_id === selectedLineId);
    if (!line || !bus) return;

    setIsLoading(true);
    setApiError(false);

    const currentLineNum = Number(selectedLineId);
    const activeLineJSONData = lineDataMap[currentLineNum] || lineDataMap[1];
    const modelHour = Math.min(simTime.getHours(), 22);

    const updates = {};

    const promises = line.stops.map(async (sid, idx) => {
      const isPassed = idx < bus.current_stop_index;

      const plannedTimeStr = bus.stops[idx]?.arrival_time || "14:00";

      const expectedStopSequence = idx + 1;
      
      const realDataRow =
        activeLineJSONData.find(row => row.stop_sequence === expectedStopSequence && row.hour_of_day === modelHour)
        || activeLineJSONData.find(row => row.stop_sequence === expectedStopSequence)
        || activeLineJSONData[0]; 

      if (isPassed) {
        let passengerCount;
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
        throw err;
      }
    });

    try {
        await Promise.all(promises);

        setPredictionsMap(prevMap => {
          const newMap = { ...prevMap };
          Object.keys(updates).forEach(stopId => {
            newMap[stopId] = updates[stopId];
          });
          return newMap;
        });
    } catch (err) {
        setApiError(true);
        setIsPlaying(false);
    }

    setIsLoading(false);
  }, [activeBuses, selectedLineId, simTime]);


  const currentBusIndex = activeBuses.find(b => b.line_id === selectedLineId)?.current_stop_index;

  useEffect(() => {
    if (activeBuses.length > 0 && isPlaying) {
      fetchPredictions().catch(() => {});
    }
  }, [selectedLineId, currentBusIndex, isPlaying, activeBuses.length, fetchPredictions]);

  useEffect(() => {
    if (!isPlaying || activeBuses.length === 0) return;

    const timeUpdateInterval = setInterval(() => {
      fetchPredictions().catch(() => {});
    }, 30000);

    return () => clearInterval(timeUpdateInterval);
  }, [isPlaying, activeBuses.length, selectedLineId, fetchPredictions]);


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
    <>
      <div className="h-screen w-screen flex flex-col bg-[#0b1120] overflow-hidden text-white font-sans relative">

        {apiError && (
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-red-900/90 border border-red-500 p-4 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-4 max-w-lg w-full">
                <span className="material-symbols-outlined text-red-400 text-4xl">warning</span>
                <div>
                    <h3 className="text-red-100 font-bold text-lg">Critical Error: Prediction System Offline</h3>
                    <p className="text-red-200/80 text-sm mt-1">Unable to communicate with the ML backend. Simulation has been halted.</p>
                </div>
            </div>
        )}

        <div className="flex flex-col shrink-0">
          <Header />
          <LineSelector
            lines={LINES}
            selectedLineId={selectedLineId}
            onLineSelect={handleLineSelect}
          />
        </div>

        <div className="flex flex-1 w-full overflow-hidden relative mt-2">

          <SidebarPanel 
              onSimulate={handleSimulationStart} 
              selectedLineId={selectedLineId}
              tripsData={lineDataMap[selectedLineId]} 
          />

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
    </>
  );
}

export default App;
