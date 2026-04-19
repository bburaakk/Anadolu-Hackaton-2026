/**
 * Data Mapping and Utility Functions
 * * This module provides mapping objects to convert categorical string values
 * (such as weather conditions, road surfaces, and traffic levels) into
 * numerical formats required by the machine learning models.
 * * It also includes safety utilities to ensure that data inputs are
 * correctly formatted as numbers and to resolve string-based categories
 * into their corresponding integer values.
 */

export const stopTypeMap = { "residential": 0, "commercial": 1, "transfer": 2, "terminal": 3 };
export const weatherMap = { "clear": 0, "cloudy": 1, "rain": 2, "snow": 3, "fog": 4 };
export const roadSurfaceMap = { "dry": 0, "wet": 1, "snow": 2, "ice": 3 };
export const trafficLevelMap = { "free_flow": 0, "normal": 1, "congested": 2, "heavy": 3 };
export const timeBucketMap = { "early_morning": 0, "morning_peak": 1, "midday": 2, "evening_peak": 3, "night": 4 };

/**
 * Ensures a value is a valid number.
 * @param {*} val - The value to be converted.
 * @param {number} fallback - The value to return if conversion fails.
 * @returns {number}
 */
export const safeNum = (val, fallback = 0) => {
    if (val === null || val === undefined) return fallback;
    const n = Number(val);
    return isNaN(n) ? fallback : n;
};

/**
 * Resolves a categorical string to its numerical equivalent using a provided map.
 * @param {string|number} val - The category string or numerical value.
 * @param {Object} mapObj - The mapping dictionary to use.
 * @returns {number}
 */
export const resolveType = (val, mapObj) => {
    if (typeof val === 'string') return mapObj[val.toLowerCase()] ?? 0;
    return safeNum(val, 0);
};