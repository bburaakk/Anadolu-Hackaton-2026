/**
 * Transit Simulation Constants and Mapping Data
 * * This file serves as the central configuration and data store for the map visualization.
 * It defines the overall canvas dimensions, the initial simulation start time, and
 * the static geographic data (latitude/longitude) for all transit stops.
 * * Furthermore, it contains the logic to dynamically convert real-world GPS coordinates
 * (lat/lng) into 2D pixel coordinates (cx, cy) scaled to the SVG canvas dimensions.
 * Finally, it maps out the transit lines and pre-computes the SVG paths connecting the stops.
 */

export const MAP_WIDTH = 12800;
export const MAP_HEIGHT = 4500;
export const INITIAL_SIM_TIME = "2024-01-01T14:00:00";

export const RAW_STOPS = {
    m_u_1: { id: 'm_u_1', name: 'Merkez', lat: 39.749, lng: 37.014, color: '#4CAF50' },
    m_u_2: { id: 'm_u_2', name: 'Stop 2', lat: 39.748, lng: 37.018, color: '#FFC107' },
    m_u_3: { id: 'm_u_3', name: 'Stop 3', lat: 39.747, lng: 37.022, color: '#F44336' },
    m_u_4: { id: 'm_u_4', name: 'Stop 4', lat: 39.746, lng: 37.026, color: '#4CAF50' },
    m_u_5: { id: 'm_u_5', name: 'Stop 5', lat: 39.745, lng: 37.030, color: '#FFC107' },
    m_u_6: { id: 'm_u_6', name: 'Stop 6', lat: 39.744, lng: 37.034, color: '#F44336' },
    m_u_7: { id: 'm_u_7', name: 'Stop 7', lat: 39.743, lng: 37.038, color: '#4CAF50' },
    m_u_8: { id: 'm_u_8', name: 'Stop 8', lat: 39.742, lng: 37.042, color: '#4CAF50' },
    m_u_9: { id: 'm_u_9', name: 'Stop 9', lat: 39.741, lng: 37.046, color: '#FFC107' },
    m_u_10: { id: 'm_u_10', name: 'Stop 10', lat: 39.740, lng: 37.050, color: '#F44336' },
    m_u_11: { id: 'm_u_11', name: 'Stop 11', lat: 39.739, lng: 37.054, color: '#4CAF50' },
    m_u_12: { id: 'm_u_12', name: 'Stop 12', lat: 39.738, lng: 37.058, color: '#FFC107' },
    m_u_13: { id: 'm_u_13', name: 'Stop 13', lat: 39.737, lng: 37.062, color: '#4CAF50' },
    m_u_14: { id: 'm_u_14', name: 'Universitesi', lat: 39.736, lng: 37.066, color: '#FFC107' },

    s_h_1: { id: 's_h_1', name: 'Sanayi', lat: 39.775888, lng: 37.074416, color: '#4CAF50' },
    s_h_2: { id: 's_h_2', name: 'Stop 2', lat: 39.777257, lng: 37.076210, color: '#FFC107' },
    s_h_3: { id: 's_h_3', name: 'Stop 3', lat: 39.783207, lng: 37.085357, color: '#F44336' },
    s_h_4: { id: 's_h_4', name: 'Stop 4', lat: 39.776278, lng: 37.071350, color: '#4CAF50' },
    s_h_5: { id: 's_h_5', name: 'Stop 5', lat: 39.789087, lng: 37.067148, color: '#FFC107' },
    s_h_6: { id: 's_h_6', name: 'Stop 6', lat: 39.789425, lng: 37.076933, color: '#F44336' },
    s_h_7: { id: 's_h_7', name: 'Stop 7', lat: 39.799367, lng: 37.071433, color: '#4CAF50' },
    s_h_8: { id: 's_h_8', name: 'Stop 8', lat: 39.800000, lng: 37.064198, color: '#FFC107' },
    s_h_9: { id: 's_h_9', name: 'Stop 9', lat: 39.799374, lng: 37.051127, color: '#F44336' },
    s_h_10: { id: 's_h_10', name: 'Stop 10', lat: 39.790212, lng: 37.061826, color: '#4CAF50' },
    s_h_11: { id: 's_h_11', name: 'Hastane', lat: 39.775218, lng: 37.064245, color: '#FFC107' },

    b_c_1: { id: 'b_c_1', name: 'Baglar', lat: 39.762386, lng: 37.007124, color: '#4CAF50' },
    b_c_2: { id: 'b_c_2', name: 'Stop 2', lat: 39.766448, lng: 36.996767, color: '#FFC107' },
    b_c_3: { id: 'b_c_3', name: 'Stop 3', lat: 39.779234, lng: 37.007588, color: '#F44336' },
    b_c_4: { id: 'b_c_4', name: 'Stop 4', lat: 39.768170, lng: 37.010532, color: '#4CAF50' },
    b_c_5: { id: 'b_c_5', name: 'Stop 5', lat: 39.757974, lng: 36.999592, color: '#FFC107' },
    b_c_6: { id: 'b_c_6', name: 'Stop 6', lat: 39.767214, lng: 37.000193, color: '#F44336' },
    b_c_7: { id: 'b_c_7', name: 'Stop 7', lat: 39.763894, lng: 36.987396, color: '#4CAF50' },
    b_c_8: { id: 'b_c_8', name: 'Stop 8', lat: 39.777246, lng: 36.973163, color: '#FFC107' },
    b_c_9: { id: 'b_c_9', name: 'Carsi', lat: 39.772027, lng: 36.961804, color: '#F44336' },

    e_m_1: { id: 'e_m_1', name: 'Esentepe', lat: 39.761576, lng: 36.978786, color: '#4CAF50' },
    e_m_2: { id: 'e_m_2', name: 'Stop 2', lat: 39.766931, lng: 36.965871, color: '#FFC107' },
    e_m_3: { id: 'e_m_3', name: 'Stop 3', lat: 39.757132, lng: 36.970318, color: '#F44336' },
    e_m_4: { id: 'e_m_4', name: 'Stop 4', lat: 39.747788, lng: 36.976646, color: '#4CAF50' },
    e_m_5: { id: 'e_m_5', name: 'Stop 5', lat: 39.756350, lng: 36.977152, color: '#FFC107' },
    e_m_6: { id: 'e_m_6', name: 'Stop 6', lat: 39.753049, lng: 36.974913, color: '#F44336' },
    e_m_7: { id: 'e_m_7', name: 'Stop 7', lat: 39.743665, lng: 36.965154, color: '#4CAF50' },
    e_m_8: { id: 'e_m_8', name: 'Stop 8', lat: 39.741137, lng: 36.964185, color: '#FFC107' },
    e_m_9: { id: 'e_m_9', name: 'Stop 9', lat: 39.741955, lng: 36.964926, color: '#F44336' },
    e_m_10: { id: 'e_m_10', name: 'Stop 10', lat: 39.733895, lng: 36.978536, color: '#4CAF50' },
    e_m_11: { id: 'e_m_11', name: 'Stop 11', lat: 39.742394, lng: 36.989021, color: '#FFC107' },
    e_m_12: { id: 'e_m_12', name: 'Meydan', lat: 39.732097, lng: 36.990881, color: '#F44336' },

    t_k_1: { id: 't_k_1', name: 'Terminal', lat: 39.623613, lng: 37.095244, color: '#4CAF50' },
    t_k_2: { id: 't_k_2', name: 'Stop 2', lat: 39.616656, lng: 37.096916, color: '#FFC107' },
    t_k_3: { id: 't_k_3', name: 'Stop 3', lat: 39.614738, lng: 37.085097, color: '#F44336' },
    t_k_4: { id: 't_k_4', name: 'Stop 4', lat: 39.605303, lng: 37.089000, color: '#4CAF50' },
    t_k_5: { id: 't_k_5', name: 'Stop 5', lat: 39.600000, lng: 37.101955, color: '#FFC107' },
    t_k_6: { id: 't_k_6', name: 'Stop 6', lat: 39.600000, lng: 37.113897, color: '#F44336' },
    t_k_7: { id: 't_k_7', name: 'Stop 7', lat: 39.600000, lng: 37.099586, color: '#4CAF50' },
    t_k_8: { id: 't_k_8', name: 'Stop 8', lat: 39.614642, lng: 37.110309, color: '#FFC107' },
    t_k_9: { id: 't_k_9', name: 'Stop 9', lat: 39.619284, lng: 37.113763, color: '#F44336' },
    t_k_10: { id: 't_k_10', name: 'Stop 10', lat: 39.618164, lng: 37.128136, color: '#4CAF50' },
    t_k_11: { id: 't_k_11', name: 'Stop 11', lat: 39.623606, lng: 37.140848, color: '#FFC107' },
    t_k_12: { id: 't_k_12', name: 'Stop 12', lat: 39.610335, lng: 37.147303, color: '#F44336' },
    t_k_13: { id: 't_k_13', name: 'Stop 13', lat: 39.617149, lng: 37.150000, color: '#4CAF50' },
    t_k_14: { id: 't_k_14', name: 'Stop 14', lat: 39.619717, lng: 37.135608, color: '#FFC107' },
    t_k_15: { id: 't_k_15', name: 'Stop 15', lat: 39.634631, lng: 37.125472, color: '#F44336' },
    t_k_16: { id: 't_k_16', name: 'Kampus', lat: 39.630252, lng: 37.129909, color: '#4CAF50' }
};

export const STOPS = {};
Object.values(RAW_STOPS).forEach(stop => {
    STOPS[stop.id] = {
        ...stop,
        cx: ((stop.lng - 36.9) / 0.3) * MAP_WIDTH,
        cy: MAP_HEIGHT - ((stop.lat - 39.6) / 0.3) * MAP_HEIGHT
    };
});

export const RAW_LINES = [
    { id: 1, name: "Merkez - Universitesi", stops: ['m_u_1', 'm_u_2', 'm_u_3', 'm_u_4', 'm_u_5', 'm_u_6', 'm_u_7', 'm_u_8', 'm_u_9', 'm_u_10', 'm_u_11', 'm_u_12', 'm_u_13', 'm_u_14'] },
    { id: 2, name: "Sanayi - Hastane", stops: ['s_h_1', 's_h_2', 's_h_3', 's_h_4', 's_h_5', 's_h_6', 's_h_7', 's_h_8', 's_h_9', 's_h_10', 's_h_11'] },
    { id: 3, name: "Baglar - Carsi", stops: ['b_c_1', 'b_c_2', 'b_c_3', 'b_c_4', 'b_c_5', 'b_c_6', 'b_c_7', 'b_c_8', 'b_c_9'] },
    { id: 4, name: "Esentepe - Meydan", stops: ['e_m_1', 'e_m_2', 'e_m_3', 'e_m_4', 'e_m_5', 'e_m_6', 'e_m_7', 'e_m_8', 'e_m_9', 'e_m_10', 'e_m_11', 'e_m_12'] },
    { id: 5, name: "Terminal - Kampus", stops: ['t_k_1', 't_k_2', 't_k_3', 't_k_4', 't_k_5', 't_k_6', 't_k_7', 't_k_8', 't_k_9', 't_k_10', 't_k_11', 't_k_12', 't_k_13', 't_k_14', 't_k_15', 't_k_16'] }
];

export const LINES = RAW_LINES.map(line => ({
    ...line,
    paths: ["M " + line.stops.map(s => `${STOPS[s].cx} ${STOPS[s].cy}`).join(" L ")]
}));