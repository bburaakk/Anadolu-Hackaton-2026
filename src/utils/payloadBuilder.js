import { resolveType, trafficLevelMap, timeBucketMap, stopTypeMap, weatherMap, roadSurfaceMap } from '../config/mappings';

/**
 * Builds the payload for the prediction model by aggregating features.
 * This function processes temporal, stop-specific, environmental, and operational
 * data to create a comprehensive input object for delay prediction.
 *
 * @param {Object} realDataRow - The raw data row containing historical or real-time measurements.
 * @param {number} modelHour - The hour of the day for the prediction model context.
 * @param {number} currentDelay - The cumulative delay experienced up to this point (in minutes).
 * @param {number} idx - The index of the current stop or iteration.
 * @param {string|number} currentLineNum - The identifier of the transit line.
 * @param {string} tripId - The unique identifier for the trip.
 * @returns {Object} The formatted payload object ready for prediction model input.
 */
export const buildPayload = (realDataRow, modelHour, currentDelay, idx, currentLineNum, tripId) => {
    return {
        hour_of_day: realDataRow.hour_of_day || 0,
        is_weekend: realDataRow.is_weekend || 0,
        is_peak: realDataRow.is_peak || 0,
        is_night: realDataRow.is_night || 0,
        traffic_level: resolveType(realDataRow.traffic_level, trafficLevelMap),
        time_bucket: resolveType(realDataRow.time_bucket, timeBucketMap),
        hour_dow_int: realDataRow.hour_dow_int || 0,
        cumulative_delay_min: currentDelay || 0,
        day_of_week: realDataRow.day_of_week || 0,

        stop_sequence: realDataRow.stop_sequence || 0,
        distance_from_prev_km: realDataRow.distance_from_prev_km || 0.0,
        shelter_available: realDataRow.shelter_available || 0,
        bench_available: realDataRow.bench_available || 0,
        is_transfer_hub: realDataRow.is_transfer_hub || 0,
        is_terminal: realDataRow.is_terminal || 0,
        stop_type: resolveType(realDataRow.stop_type || realDataRow.stop_type_stop, stopTypeMap),

        temperature_c: realDataRow.temperature_c || 0.0,
        wind_speed_kmh: realDataRow.wind_speed_kmh || 0.0,
        humidity_pct: realDataRow.humidity_pct || 0.0,
        is_raining: realDataRow.is_raining || 0,
        weather_condition: resolveType(realDataRow.weather_condition, weatherMap),
        weather_severity: realDataRow.weather_severity || 0.0,
        precip_x_wind: realDataRow.precip_x_wind || 0.0,

        speed_factor: realDataRow.speed_factor || 0.0,
        scheduled_travel_time_min: realDataRow.scheduled_travel_time_min || 0.0,
        planned_duration_min: realDataRow.planned_duration_min || 0.0,
        traffic_severity: realDataRow.traffic_severity || 0.0,
        condition_score: realDataRow.condition_score || 0.0,

        stop_hist_delay_mean: realDataRow.stop_hist_delay_mean || 0.0,
        stop_hist_delay_std: realDataRow.stop_hist_delay_std || 0.0,
        line_hist_delay_mean: realDataRow.line_hist_delay_mean || 0.0,
        passenger_demand_multiplier: realDataRow.passenger_demand_multiplier || 0.0,

        flow_avg_waiting: realDataRow.flow_avg_waiting || realDataRow.passengers_waiting || 0.0,
        flow_avg_boarding: realDataRow.flow_avg_boarding || realDataRow.passengers_boarding || 0.0,
        flow_avg_dwell: realDataRow.flow_avg_dwell || 0.0,
        flow_std_waiting: realDataRow.flow_std_waiting || 0.0,

        feels_like_c: realDataRow.feels_like_c || 0.0,
        minutes_to_next_bus: realDataRow.minutes_to_next_bus || 0.0,
        road_surface: resolveType(realDataRow.road_surface, roadSurfaceMap),
        transit_delay_risk: realDataRow.transit_delay_risk || 0.0,
        departure_delay_min: realDataRow.departure_delay_min || 0.0,
        precipitation_mm: realDataRow.precipitation_mm || 0.0,
        is_heavy_rain: realDataRow.is_heavy_rain || 0,
        visibility_km: realDataRow.visibility_km || 0.0,

        speed_x_cum_delay: (realDataRow.speed_factor || 0.0) * (currentDelay || 0.0)
    };
};
