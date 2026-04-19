import { safeNum, resolveType, trafficLevelMap, timeBucketMap, stopTypeMap, weatherMap, roadSurfaceMap } from '../config/mappings';

/**
 * Payload Builder for ML API
 * * This utility function constructs the 41-feature data packet required by the
 * machine learning model's FastAPI endpoint. It extracts values from the raw data
 * source, applies safe numerical conversions, and resolves categorical strings
 * into integer mappings.
 * * It handles temporal, environmental, stop-specific, and historical features
 * to ensure a complete and valid input for both delay and crowd predictions.
 * * @param {Object} realDataRow - The raw data row containing environmental and stop metrics.
 * @param {number} modelHour - The specific hour of the day used for temporal features.
 * @param {number} currentDelay - The current accumulated delay in minutes.
 * @param {number} idx - The index of the stop in the current transit line sequence.
 * @param {number|string} currentLineNum - The identifier for the transit line.
 * @param {string} tripId - The unique identifier for the current bus trip.
 * @returns {Object} A structured object containing 41 features formatted for the ML API.
 */
export const buildPayload = (realDataRow, modelHour, currentDelay, idx, currentLineNum, tripId) => {

    return {
        trip_id: tripId || realDataRow.trip_id,
        line_id: currentLineNum,

        // Temporal Features
        hour_of_day: safeNum(realDataRow.hour_of_day, modelHour),
        is_weekend: safeNum(realDataRow.is_weekend, 0),
        is_peak: safeNum(realDataRow.is_peak, 0),
        is_night: safeNum(realDataRow.is_night, 0),
        traffic_level: resolveType(realDataRow.traffic_level, trafficLevelMap),
        time_bucket: resolveType(realDataRow.time_bucket, timeBucketMap),
        hour_dow_int: safeNum(realDataRow.hour_dow_int, modelHour * 10 + 1),
        cumulative_delay_min: safeNum(currentDelay, 0),
        day_of_week: safeNum(realDataRow.day_of_week, 1),

        // Stop Specific Features
        stop_sequence: idx + 1,
        distance_from_prev_km: safeNum(realDataRow.distance_from_prev_km, 1.0) + (idx * 0.05),
        shelter_available: idx % 2 === 0 ? 1 : 0,
        bench_available: safeNum(realDataRow.bench_available, 1),
        is_transfer_hub: idx === 0 ? 1 : safeNum(realDataRow.is_transfer_hub, 0),
        is_terminal: safeNum(realDataRow.is_terminal, 0),
        stop_type: resolveType(realDataRow.stop_type, stopTypeMap),

        // Weather and Environmental Features
        temperature_c: safeNum(realDataRow.temperature_c, 15.0),
        wind_speed_kmh: safeNum(realDataRow.wind_speed_kmh, 10.0),
        humidity_pct: safeNum(realDataRow.humidity_pct, 60.0),
        is_raining: safeNum(realDataRow.is_raining, 0),
        weather_condition: resolveType(realDataRow.weather_condition, weatherMap),
        weather_severity: safeNum(realDataRow.weather_severity, 1.0),
        precip_x_wind: safeNum(realDataRow.precip_x_wind, 0.0),

        // Operational Metrics
        speed_factor: safeNum(realDataRow.speed_factor, 0.9),
        scheduled_travel_time_min: safeNum(realDataRow.scheduled_travel_time_min, 3.0),
        planned_duration_min: safeNum(realDataRow.planned_duration_min, 15.0),
        traffic_severity: safeNum(realDataRow.traffic_severity, 1.0),
        condition_score: safeNum(realDataRow.condition_score, 8.0),

        // Historical Data
        stop_hist_delay_mean: safeNum(realDataRow.stop_hist_delay_mean, 2.0),
        stop_hist_delay_std: safeNum(realDataRow.stop_hist_delay_std, 1.0),
        line_hist_delay_mean: safeNum(realDataRow.line_hist_delay_mean, 2.0),
        passenger_demand_multiplier: safeNum(realDataRow.passenger_demand_multiplier, 1.0),

        // Derived and Risk Features
        feels_like_c: safeNum(realDataRow.feels_like_c, 13.0),
        minutes_to_next_bus: safeNum(realDataRow.minutes_to_next_bus, 15.0),
        road_surface: resolveType(realDataRow.road_surface, roadSurfaceMap),
        transit_delay_risk: safeNum(realDataRow.transit_delay_risk, 0.2),
        departure_delay_min: safeNum(realDataRow.departure_delay_min, 0.0),
        precipitation_mm: safeNum(realDataRow.precipitation_mm, 0.0),
        is_heavy_rain: safeNum(realDataRow.is_heavy_rain, 0),
        visibility_km: safeNum(realDataRow.visibility_km, 10.0),

        speed_x_cum_delay: safeNum((realDataRow.speed_factor || 0.9) * currentDelay, 0)
    };
};