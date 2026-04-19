// Model Kategorik Değer Eşleşmeleri
export const stopTypeMap = { "residential": 0, "commercial": 1, "transfer": 2, "terminal": 3 };
export const weatherMap = { "clear": 0, "cloudy": 1, "rain": 2, "snow": 3, "fog": 4 };
export const roadSurfaceMap = { "dry": 0, "wet": 1, "snow": 2, "ice": 3 };
export const trafficLevelMap = { "free_flow": 0, "normal": 1, "congested": 2, "heavy": 3 };
export const timeBucketMap = { "early_morning": 0, "morning_peak": 1, "midday": 2, "evening_peak": 3, "night": 4 };

/**
 * Değeri güvenli bir sayıya çevirir, geçersizse fallback döner.
 */
export const safeNum = (val, fallback = 0) => {
    if (val === null || val === undefined) return fallback;
    const n = Number(val);
    return isNaN(n) ? fallback : n;
};

/**
 * Kategorik kelimeleri haritaya göre sayıya çevirir.
 */
export const resolveType = (val, mapObj) => {
    if (typeof val === 'string') return mapObj[val.toLowerCase()] ?? 0;
    return safeNum(val, 0);
};