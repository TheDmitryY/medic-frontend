import apiClient from './api';

// API methods for medicines/drugs management
const medicineApi = {
  // Get all medicines/drugs for the current user
  getAllMedicines: async () => {
    try {
      const response = await apiClient.get('/drugs/');
      return response.data;
    } catch (error) {
      console.error('Error fetching medicines:', error);
      throw error;
    }
  },

  // Get a specific medicine/drug by ID
  getMedicineById: async (id) => {
    try {
      const response = await apiClient.get(`/drugs/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching medicine with ID ${id}:`, error);
      throw error;
    }
  },

  // Get category ID by name
  getCategoryIdByName: async (type) => {
    try {
      if (!type) {
        console.warn('No type provided for category lookup');
        return 1; // Return default if no type provided
      }
      const response = await apiClient.get('/drugs/categories/');
      console.log('Fetched drug categories:', response.data);
      const category = response.data.find(cat => cat.type === type);
      console.log('Found category for type', type, ':', category);
      return category ? category.id : 1; // Default to 1 if not found
    } catch (error) {
      console.error('Error getting category ID:', error);
      return 1; // Default category ID if error occurs
    }
  },

  // Create a new medicine/drug
  createMedicine: async (medicineData) => {
    try {
      console.log('Creating medicine with data:', medicineData);
      
      // Prepare medicine data with the correct category IDs
      // If category_drugs_id is already provided in medicineData, use it directly
      const medicineDataToSend = {
        ...medicineData,
      };
      
      console.log('Sending medicine data to API:', medicineDataToSend);
      
      const response = await apiClient.post('/drugs/', medicineDataToSend);
      console.log('Received response from API:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating medicine:', error);
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
        console.error('Response headers:', error.response.headers);
      }
      throw error;
    }
  },

  // Update an existing medicine/drug
  updateMedicine: async (id, medicineData) => {
    try {
      const response = await apiClient.patch(`/drugs/${id}`, medicineData);
      return response.data;
    } catch (error) {
      console.error(`Error updating medicine with ID ${id}:`, error);
      throw error;
    }
  },

  // Delete a medicine/drug
  deleteMedicine: async (id) => {
    try {
      await apiClient.delete(`/drugs/${id}`);
    } catch (error) {
      console.error(`Error deleting medicine with ID ${id}:`, error);
      throw error;
    }
  },
};

export default medicineApi;