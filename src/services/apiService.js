// src/services/apiService.js

const API_BASE_URL = 'http://127.0.0.1:8000';

/**
 * FastAPI /predict endpoint'ine istek atar.
 * @param {Object} payload - buildPayload tarafından hazırlanan 41 kolonluk veri.
 * @returns {Promise<Object>} - Modelden dönen tahmin sonuçları.
 */
export const getPrediction = async (payload) => {
    try {
        const response = await fetch(`${API_BASE_URL}/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error("API Hatası Detayı:", errorData);
            throw new Error(`API Hatası: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error("Tahmin alınırken bir sorun oluştu:", error);
        // Hata durumunda uygulamanın çökmemesi için boş değerler döndürüyoruz
        return {
            arrival_delay_min: 0,
            estimated_crowd: 0
        };
    }
};