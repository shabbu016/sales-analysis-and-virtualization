import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const api = {
    getStats: (category) => axios.get(`${API_URL}/stats`, { params: { category } }),
    getTrends: (category) => axios.get(`${API_URL}/monthly-trends`, { params: { category } }),
    getRecentSales: (search) => axios.get(`${API_URL}/recent-sales`, { params: { search } }),
    getRegionSales: () => axios.get(`${API_URL}/region-sales`),
    getForecast: () => axios.get(`${API_URL}/forecast`),
    getAnomalies: () => axios.get(`${API_URL}/anomalies`),
};