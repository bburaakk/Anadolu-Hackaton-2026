import React from 'react';

const PredictionControls = ({ params, onParamChange, onClose }) => {
  return (
    // Modal Arka Planı
    <div className="fixed inset-0 bg-primary-blue/80 backdrop-blur-lg z-50 flex items-center justify-center">
      
      {/* Modal Penceresi */}
      <div className="relative w-full max-w-2xl p-8 bg-secondary-blue rounded-3xl kiosk-shadow border-2 border-accent-gold/30">
        
        {/* Kapat Butonu */}
        <button 
          onClick={onClose} 
          className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors"
        >
          <span className="material-symbols-outlined text-4xl">close</span>
        </button>

        <h3 className="text-2xl font-bold text-accent-gold mb-6 uppercase tracking-wider">ML Model Test Controls</h3>
        
        <div className="space-y-5">
          {/* Hour of Day Slider */}
          <div className="flex flex-col">
            <label htmlFor="hour" className="text-sm font-medium text-soft-white/80 mb-1">
              Hour of Day: <span className="font-bold text-accent-orange">{params.hour_of_day}:00</span>
            </label>
            <input
              type="range"
              id="hour"
              min="0"
              max="23"
              value={params.hour_of_day}
              onChange={(e) => onParamChange('hour_of_day', parseInt(e.target.value))}
              className="w-full h-2 bg-primary-blue rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Day of Week Dropdown */}
          <div className="flex flex-col">
            <label htmlFor="day" className="text-sm font-medium text-soft-white/80 mb-1">Day of Week</label>
            <select
              id="day"
              value={params.day_of_week}
              onChange={(e) => onParamChange('day_of_week', parseInt(e.target.value))}
              className="bg-primary-blue border border-white/20 text-soft-white text-sm rounded-lg focus:ring-accent-gold focus:border-accent-gold block w-full p-2.5"
            >
              <option value="0">Sunday</option>
              <option value="1">Monday</option>
              <option value="2">Tuesday</option>
              <option value="3">Wednesday</option>
              <option value="4">Thursday</option>
              <option value="5">Friday</option>
              <option value="6">Saturday</option>
            </select>
          </div>

          {/* Weather Condition Dropdown */}
          <div className="flex flex-col">
            <label htmlFor="weather" className="text-sm font-medium text-soft-white/80 mb-1">Weather Condition</label>
            <select
              id="weather"
              value={params.weather_condition}
              onChange={(e) => onParamChange('weather_condition', e.target.value)}
              className="bg-primary-blue border border-white/20 text-soft-white text-sm rounded-lg focus:ring-accent-gold focus:border-accent-gold block w-full p-2.5"
            >
              <option value="clear">Clear</option>
              <option value="cloudy">Cloudy</option>
              <option value="rain">Rain</option>
              <option value="snow">Snow</option>
              <option value="fog">Fog</option>
            </select>
          </div>

          {/* Temperature Slider */}
          <div className="flex flex-col">
            <label htmlFor="temp" className="text-sm font-medium text-soft-white/80 mb-1">
              Temperature: <span className="font-bold text-accent-orange">{params.temperature_c}°C</span>
            </label>
            <input
              type="range"
              id="temp"
              min="-10"
              max="35"
              value={params.temperature_c}
              onChange={(e) => onParamChange('temperature_c', parseFloat(e.target.value))}
              className="w-full h-2 bg-primary-blue rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionControls;
