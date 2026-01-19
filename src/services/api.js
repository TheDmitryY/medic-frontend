import axios from 'axios';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh or errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to main page
      localStorage.removeItem('access_token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Export a function to search medicines (placeholder implementation)
// In a full implementation, you'd call an actual API endpoint
const searchMedicinesOnServer = async (query) => {
  try {
    // This would normally be an API call to search endpoint
    // For now, returning mock data as an example
    console.warn('Search functionality not fully implemented yet - returning mock data');
    return [
      { id: 1, name: `${query} Таблетки`, type: "Таблетки", details: { manufacturer: "Фарма АО", dosage: "500mg" } },
      { id: 2, name: `${query} Сироп`, type: "Сироп", details: { manufacturer: "Фарма АО", dosage: "100ml" } },
      { id: 3, name: `${query} Капсули`, type: "Капсули", details: { manufacturer: "Фарма БО", dosage: "250mg" } },
    ];
  } catch (error) {
    console.error('Error searching medicines:', error);
    return [];
  }
};

export default apiClient;
export { searchMedicinesOnServer };