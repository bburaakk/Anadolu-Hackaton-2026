const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const REQUEST_TIMEOUT = Number(import.meta.env.VITE_REQUEST_TIMEOUT) || 10000;
const MAX_RETRIES = Number(import.meta.env.VITE_MAX_RETRIES) || 2;

/**
 * AbortController ile timeout yönetimi
 */
function fetchWithTimeout(url, options, timeoutMs) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);

    return fetch(url, { ...options, signal: controller.signal })
        .finally(() => clearTimeout(id));
}

/**
 * Exponential backoff ile retry
 */
async function fetchWithRetry(url, options, retries = MAX_RETRIES, backoff = 300) {
    let lastError;

    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            return await fetchWithTimeout(url, options, REQUEST_TIMEOUT);
        } catch (err) {
            lastError = err;

            // Abort (timeout) veya network hatası ise retry dene
            const isRetryable = err.name === 'AbortError' || err.name === 'TypeError';
            if (!isRetryable || attempt === retries) {
                throw err;
            }

            await new Promise(r => setTimeout(r, backoff * (attempt + 1)));
        }
    }

    throw lastError;
}

/**
 * Prediction Service Utility
 *
 * FastAPI backend ile iletişimi yönetir.
 *
 * @param {Record<string, unknown>} payload - ML modeline gönderilecek 41 özellik.
 * @returns {Promise<{arrival_delay_min?: number, estimated_crowd?: number}>}
 */
export const getPrediction = async (payload) => {
    // Runtime type guard
    if (!payload || typeof payload !== 'object') {
        throw new TypeError('Payload must be a non-null object');
    }

    let response;
    try {
        response = await fetchWithRetry(`${API_BASE_URL}/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            credentials: 'include', // CORS credentials gerekiyorsa
            body: JSON.stringify(payload),
        });
    } catch (networkError) {
        // Network/timeout hatası — kullanıcıya anlamlı mesaj
        const message = networkError.name === 'AbortError'
            ? 'İstek zaman aşımına uğradı. Lütfen daha sonra tekrar deneyin.'
            : 'Sunucuya bağlanılamıyor. İnternet bağlantınızı kontrol edin.';

        throw new Error(message, { cause: networkError });
    }

    if (!response.ok) {
        let errorDetail = `HTTP ${response.status}`;
        try {
            const errBody = await response.json();
            errorDetail = errBody.detail || errBody.message || errorDetail;
        } catch {
            // JSON parse hatası — text olarak dene
            const text = await response.text().catch(() => '');
            if (text) errorDetail = text;
        }

        throw new Error(`Tahmin servisi hatası: ${errorDetail}`);
    }

    return response.json();
};
