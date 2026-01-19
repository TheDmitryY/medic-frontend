import apiClient from './api';

// API methods for categories management
const categoriesApi = {
  // Get all drug categories
  getAllDrugCategories: async () => {
    try {
      const response = await apiClient.get('/drugs/categories/');
      return response.data;
    } catch (error) {
      console.error('Error fetching drug categories:', error);
      throw error;
    }
  },
  
  // Get all main categories
  getAllCategories: async () => {
    try {
      const response = await apiClient.get('/categories/');
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  // Get a specific drug category by ID
  getDrugCategoryById: async (id) => {
    try {
      const response = await apiClient.get(`/drugs/categories/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching drug category with ID ${id}:`, error);
      throw error;
    }
  },

  // Get a specific category by ID
  getCategoryById: async (id) => {
    try {
      const response = await apiClient.get(`/categories/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching category with ID ${id}:`, error);
      throw error;
    }
  },
};

export default categoriesApi;