// src/utils/payloadBuilder.js
import { safeNum, resolveType, trafficLevelMap, timeBucketMap, stopTypeMap, weatherMap, roadSurfaceMap } from '../config/mappings';

export const buildPayload = (realDataRow, modelHour, currentDelay, idx, currentLineNum, tripId) => {

    // DEBUG: Terminale bak, eğer "Multiplier: 1" görüyorsan JSON'dan veri gelmiyordur.
    console.log(`Payload Debug [Hour: ${modelHour}]:`, {
        jsonMultiplier: realDataRow.passenger_demand_multiplier,
        jsonTraffic: realDataRow.traffic_level
    });

    return {
        // ID'leri string olarak yollamak daha güvenlidir (Modeline göre kontrol et)
        trip_id: String(tripId || realDataRow.trip_id || "TRP-00944"),
        line_id: String(realDataRow.line_id || `L0${currentLineNum}`),

        // Temporal Features
        hour_of_day: safeNum(realDataRow.hour_of_day, modelHour),
        is_weekend: safeNum(realDataRow.is_weekend, 0),
        is_peak: safeNum(realDataRow.is_peak, 0),
        is_night: safeNum(realDataRow.is_night, 0),
        traffic_level: resolveType(realDataRow.traffic_level, trafficLevelMap),
        time_bucket: resolveType(realDataRow.time_bucket, timeBucketMap),
        hour_dow_int: safeNum(realDataRow.hour_dow_int, modelHour * 10 + 1),
        cumulative_delay_min: safeNum(currentDelay, 0),
        day_of_week: safeNum(realDataRow.day_of_week, 0),

        // Stop Specific Features
        stop_sequence: safeNum(realDataRow.stop_sequence, idx + 1),
        distance_from_prev_km: safeNum(realDataRow.distance_from_prev_km, 1.0),
        shelter_available: safeNum(realDataRow.shelter_available, 1),
        bench_available: safeNum(realDataRow.bench_available, 1),
        is_transfer_hub: safeNum(realDataRow.is_transfer_hub, 0),
        is_terminal: safeNum(realDataRow.is_terminal, 0),
        stop_type: resolveType(realDataRow.stop_type || realDataRow.stop_type_stop, stopTypeMap),

        // Weather and Environmental Features
        temperature_c: safeNum(realDataRow.temperature_c, 20.0),
        wind_speed_kmh: safeNum(realDataRow.wind_speed_kmh, 10.0),
        humidity_pct: safeNum(realDataRow.humidity_pct, 60.0),
        is_raining: safeNum(realDataRow.is_raining, 0),
        weather_condition: resolveType(realDataRow.weather_condition, weatherMap),
        weather_severity: safeNum(realDataRow.weather_severity, 1.0),
        precip_x_wind: safeNum(realDataRow.precip_x_wind, 0.0),

        // Operational Metrics
        speed_factor: safeNum(realDataRow.speed_factor, 0.8),
        scheduled_travel_time_min: safeNum(realDataRow.scheduled_travel_time_min, 3.0),
        planned_duration_min: safeNum(realDataRow.planned_duration_min, 30.0),
        traffic_severity: safeNum(realDataRow.traffic_severity, 1.0),
        condition_score: safeNum(realDataRow.condition_score, 5.0),

        // 🚀 KRİTİK: MODELİ TETİKLEYECEK ASIL VERİLER BURADA
        stop_hist_delay_mean: safeNum(realDataRow.stop_hist_delay_mean, 2.0),
        stop_hist_delay_std: safeNum(realDataRow.stop_hist_delay_std, 1.0),
        line_hist_delay_mean: safeNum(realDataRow.line_hist_delay_mean, 5.0),
        passenger_demand_multiplier: safeNum(realDataRow.passenger_demand_multiplier, 1.0),

        // EKSİK OLAN FLOW DEĞERLERİ EKLENDİ
        flow_avg_waiting: safeNum(realDataRow.flow_avg_waiting || realDataRow.passengers_waiting, 10.0),
        flow_avg_boarding: safeNum(realDataRow.flow_avg_boarding || realDataRow.passengers_boarding, 5.0),
        flow_avg_dwell: safeNum(realDataRow.flow_avg_dwell, 1.0),
        flow_std_waiting: safeNum(realDataRow.flow_std_waiting, 2.0),

        // Derived and Risk Features
        feels_like_c: safeNum(realDataRow.feels_like_c, 20.0),
        minutes_to_next_bus: safeNum(realDataRow.minutes_to_next_bus, 15.0),
        road_surface: resolveType(realDataRow.road_surface, roadSurfaceMap),
        transit_delay_risk: safeNum(realDataRow.transit_delay_risk, 0.2),
        departure_delay_min: safeNum(realDataRow.departure_delay_min, 0.0),
        precipitation_mm: safeNum(realDataRow.precipitation_mm, 0.0),
        is_heavy_rain: safeNum(realDataRow.is_heavy_rain, 0),
        visibility_km: safeNum(realDataRow.visibility_km, 10.0),

        // Jitter/Rastgelelik Etkisi Buradan Geçecek
        speed_x_cum_delay: safeNum((realDataRow.speed_factor || 0.8) * currentDelay, 0)
    };
};