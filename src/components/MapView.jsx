import { useState, useEffect, useRef } from 'react';

/**
 * MapView Component
 * * This component renders an interactive, 2D vector map of the selected transit line.
 * It provides a canvas that users can pan (drag) and zoom. It visually represents
 * the route path, transit stops (dimming those that have already been passed),
 * and actively moving buses. The component includes a custom interpolation engine
 * to smoothly animate bus movements between stops based on the simulation time and
 * AI-predicted delays.
 * * @param {Object} props - The component props.
 * @param {Object} props.selectedLine - The currently selected transit line object containing route paths and ordered stop IDs.
 * @param {Object} props.stopsData - A dictionary/map containing static metadata for all stops (coordinates, names, colors).
 * @param {string|number} props.selectedStopId - The ID of the currently focused stop. The map will auto-center on this stop.
 * @param {Function} props.onStopSelect - Callback function triggered when a specific stop node is clicked.
 * @param {Date} props.simTime - The current simulation time, used to calculate bus positions.
 * @param {Array} props.activeBuses - An array of bus objects currently operating on the route.
 * @param {Object} props.predictionsMap - A dictionary containing AI predictions (delay, crowd, isPassed status) mapped by stop ID.
 * @returns {JSX.Element} The rendered interactive map view.
 */
export default function MapView({ selectedLine, stopsData = {}, selectedStopId, onStopSelect, simTime, activeBuses = [], predictionsMap = {}, resetTrigger }) {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const busTrackingRef = useRef({});

  useEffect(() => {
    busTrackingRef.current = {};
  }, [resetTrigger, selectedLine?.id]);

  useEffect(() => {
    let timeoutId;
    if (selectedStopId && stopsData[selectedStopId]) {
      const stop = stopsData[selectedStopId];
      timeoutId = setTimeout(() => {
        setPosition({ x: 400 - stop.cx * scale, y: 400 - stop.cy * scale });
      }, 0);
    }
    return () => { if (timeoutId) clearTimeout(timeoutId); }
  }, [selectedStopId, selectedLine, stopsData, scale]);

  const handlePointerDown = (e) => {
    if (e.target.closest('.stop-node') || e.target.closest('.zoom-btn')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (isDragging) setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handlePointerUp = (e) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleWheel = (e) => {
    const zoomSensitivity = 0.002;
    const delta = -e.deltaY * zoomSensitivity;
    let newScale = scale * (1 + delta);
    newScale = Math.max(0.3, Math.min(newScale, 5));
    setScale(newScale);
  };

  const zoomIn = () => setScale(s => Math.min(s * 1.5, 5));
  const zoomOut = () => setScale(s => Math.max(s / 1.5, 0.3));

  const renderBuses = () => {
    if (!activeBuses || activeBuses.length === 0 || !simTime || !selectedLine) return null;

    return activeBuses.map(bus => {
      if (bus.line_id !== selectedLine.id) return null;

      const simTotalMinutes = simTime.getHours() * 60 + simTime.getMinutes() + (simTime.getSeconds() / 60);

      const getTargetTime = (stopInfo) => {
        if (!stopInfo || !stopInfo.arrival_time) return 0;
        const [h, m] = stopInfo.arrival_time.split(':').map(Number);
        const planned = h * 60 + m;

        const modelDelay = predictionsMap && predictionsMap[stopInfo.stop_id] ? predictionsMap[stopInfo.stop_id].delay : bus.cumulative_delay;
        return planned + Math.max(0, modelDelay || 0);
      };

      if (!bus.stops || bus.stops.length === 0) return null;

      const firstStopTarget = getTargetTime(bus.stops[0]);

      if (simTotalMinutes < firstStopTarget) return null;

      let state = busTrackingRef.current[bus.trip_id];
      if (!state) {
        state = { lastSimMin: simTotalMinutes, currentSegmentIndex: 0, segmentProgress: 0.0 };
        busTrackingRef.current[bus.trip_id] = state;
      }

      const simDelta = simTotalMinutes - state.lastSimMin;
      state.lastSimMin = simTotalMinutes;

      if (simDelta > 0 && state.currentSegmentIndex < bus.stops.length - 1) {
        if (state.currentSegmentIndex < bus.current_stop_index) {
          state.currentSegmentIndex = bus.current_stop_index;
          state.segmentProgress = 0;
        }

        const nextStopInfo = bus.stops[state.currentSegmentIndex + 1];
        const prevStopInfo = bus.stops[state.currentSegmentIndex];
        const targetTimeNext = getTargetTime(nextStopInfo);
        const targetTimePrev = Math.max(getTargetTime(prevStopInfo), firstStopTarget);

        const remainingProgress = 1.0 - state.segmentProgress;
        let timeLeft = targetTimeNext - simTotalMinutes;
        let speed = 0;

        if (timeLeft > 0) {
          speed = remainingProgress / Math.max(0.1, timeLeft);
        } else {
          const nominalDuration = Math.max(1, targetTimeNext - targetTimePrev);
          speed = 1.0 / nominalDuration;
        }

        speed = Math.min(speed, 5.0);
        state.segmentProgress += speed * simDelta;

        while (state.segmentProgress >= 1.0 && state.currentSegmentIndex < bus.stops.length - 1) {
          state.currentSegmentIndex += 1;
          state.segmentProgress -= 1.0;
        }
      }

      const prevIndex = state.currentSegmentIndex;
      let nextIndex = prevIndex + 1;

      const radius = 20;
      const iconSize = 26;
      const pulseRadius = 35;

      if (prevIndex >= bus.stops.length - 1) {
        const lastStop = stopsData[bus.stops[bus.stops.length - 1].stop_id];
        if (!lastStop) return null;
        return (
            <g key={bus.trip_id} style={{ transform: `translate(${lastStop.cx}px, ${lastStop.cy}px) scale(${1 / scale})`, transition: 'transform 1s linear' }}>
              <circle className="glow-node" fill="#FF8C42" r={radius}></circle>
              <text className="material-symbols-outlined pointer-events-none" fill="white" fontSize={`${iconSize}px`} x={-13} y={13}>directions_bus</text>
            </g>
        );
      }

      const prevStop = stopsData[bus.stops[prevIndex]?.stop_id];
      const nextStop = stopsData[bus.stops[nextIndex]?.stop_id];
      if (!prevStop || !nextStop) return null;

      const currentX = prevStop.cx + (nextStop.cx - prevStop.cx) * state.segmentProgress;
      const currentY = prevStop.cy + (nextStop.cy - prevStop.cy) * state.segmentProgress;

      const currentDelay = predictionsMap && predictionsMap[nextStop.id] ? predictionsMap[nextStop.id].delay : 0;
      const ringColor = currentDelay > 5 ? "#F44336" : (currentDelay > 2 ? "#FFC107" : "#FF8C42");

      return (
          <g key={bus.trip_id} style={{ transform: `translate(${currentX}px, ${currentY}px) scale(${1 / scale})`, transition: 'transform 1s linear' }}>
            <circle className="animate-ping absolute" fill={ringColor} opacity="0.4" r={pulseRadius}></circle>
            <circle className="glow-node shadow-2xl" fill="#FF8C42" stroke="white" strokeWidth="2" r={radius}></circle>
            <text className="material-symbols-outlined pointer-events-none" fill="white" fontSize={`${iconSize}px`} x={-13} y={13}>directions_bus</text>
          </g>
      );
    });
  };

  return (
      <div className="w-full h-full relative flex items-center justify-center overflow-hidden">
        <div className="absolute bottom-12 left-12 z-30 flex flex-col gap-4">
          <button className="zoom-btn w-16 h-16 bg-secondary-blue text-white rounded-2xl kiosk-shadow border border-white/10 hover:bg-brand-orange hover:text-primary-blue flex items-center justify-center transition-all duration-300 active:scale-95" onClick={zoomIn}>
            <span className="material-symbols-outlined text-4xl">add</span>
          </button>
          <button className="zoom-btn w-16 h-16 bg-secondary-blue text-white rounded-2xl kiosk-shadow border border-white/10 hover:bg-brand-orange hover:text-primary-blue flex items-center justify-center transition-all duration-300 active:scale-95" onClick={zoomOut}>
            <span className="material-symbols-outlined text-4xl">remove</span>
          </button>
        </div>

        <svg className={`w-full h-full outline-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`} preserveAspectRatio="xMidYMid meet" viewBox="-400 -200 2000 1200" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} onWheel={handleWheel}>
          <g transform={`translate(${position.x}, ${position.y}) scale(${scale})`} className={isDragging ? '' : 'transition-transform duration-700 ease-out'}>

            {selectedLine?.paths?.map((path, index) => (
                <path key={`line-path-${index}`} d={path} fill="none" stroke="white" strokeOpacity="0.4" strokeWidth={8 / scale} strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none"/>
            ))}

            {selectedLine?.stops?.map((stopId, index) => {
              const stop = stopsData[stopId];
              if (!stop) return null;
              const isSelected = selectedStopId === stop.id;

              const isPassed = predictionsMap[stopId]?.isPassed;
              const { id, color, cx, cy, name, textYOffset = 50 } = stop;

              return (
                  <g key={`node-${id}`} className={`cursor-pointer transition-all duration-300 stop-node pointer-events-auto ${isPassed ? 'opacity-40 grayscale' : ''}`} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onStopSelect(id); }}>
                    {isSelected ? (
                        <>
                          <circle className={`stroke-accent-gold stroke-[6] glow-node pointer-events-auto`} cx={cx} cy={cy} fill={isPassed ? "#666" : color} r={26 / scale} strokeWidth={6 / scale}></circle>
                          <text className="font-bold pointer-events-none" fontSize={`${24 / scale}px`} fill={isPassed ? "#999" : "#FFB347"} textAnchor="middle" x={cx} y={cy + (textYOffset + 10) / scale}>{index + 1}. {name}</text>
                        </>
                    ) : (
                        <>
                          <circle className={`stroke-white shadow-xl hover:stroke-accent-gold pointer-events-auto transition-colors`} cx={cx} cy={cy} fill={isPassed ? "#666" : color} r={22 / scale} strokeWidth={4 / scale}></circle>
                          <text className="font-bold pointer-events-none" fontSize={`${20 / scale}px`} fill={isPassed ? "#999" : "#F8F9FA"} textAnchor="middle" x={cx} y={cy + textYOffset / scale}>{index + 1}. {name}</text>
                        </>
                    )}
                  </g>
              );
            })}

            {renderBuses()}
          </g>
        </svg>
      </div>
  );
}
