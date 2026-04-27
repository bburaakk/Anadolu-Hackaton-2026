const API_BASE_URL = 'http://127.0.0.1:8000';

/**
 * Prediction Service Utility
 * * This module handles the communication between the frontend and the FastAPI backend.
 * It sends structured transit data to the machine learning model endpoint and
 * retrieves predictions for arrival delays and crowd estimations.
 * * @param {Object} payload - The 41-column feature set prepared by the payload builder.
 * @returns {Promise<Object>} - A promise that resolves to the model's prediction results.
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
            const errorData = await response.json().catch(() => ({}));
            console.error("API Error Details:", errorData);
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error("Problem occurred while fetching prediction:", error);
        throw error;
    }
};
