import apiClient from './api';

// API methods for aids/first aid kit management
const aidsApi = {
  // Get all aids for the current user
  getAllAids: async () => {
    try {
      const response = await apiClient.get('/aids/');
      return response.data;
    } catch (error) {
      console.error('Error fetching aids:', error);
      throw error;
    }
  },

  // Get a specific aid by ID
  getAidById: async (id) => {
    try {
      const response = await apiClient.get(`/aids/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching aid with ID ${id}:`, error);
      throw error;
    }
  },

  // Create a new aid
  createAid: async (aidData) => {
    try {
      const response = await apiClient.post('/aids/', aidData);
      return response.data;
    } catch (error) {
      console.error('Error creating aid:', error);
      throw error;
    }
  },

  // Update an existing aid
  updateAid: async (id, aidData) => {
    try {
      const response = await apiClient.patch(`/aids/${id}`, aidData);
      return response.data;
    } catch (error) {
      console.error(`Error updating aid with ID ${id}:`, error);
      throw error;
    }
  },

  // Delete an aid
  deleteAid: async (id) => {
    try {
      await apiClient.delete(`/aids/${id}`);
    } catch (error) {
      console.error(`Error deleting aid with ID ${id}:`, error);
      throw error;
    }
  },
};

export default aidsApi;