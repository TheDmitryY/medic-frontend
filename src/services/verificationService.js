import apiClient from './api';

class VerificationService {
  constructor() {
    this.verificationCache = new Map();
    this.pendingRequests = new Map();
  }

  async checkVerificationStatus(token) {
    // Check if we have a cached result
    if (this.verificationCache.has(token)) {
      const cachedResult = this.verificationCache.get(token);
      const now = Date.now();
      
      // Cache for 30 seconds to prevent excessive API calls
      if (now - cachedResult.timestamp < 30000) {
        return cachedResult.data;
      }
    }

    // Check if there's already a pending request for this token
    if (this.pendingRequests.has(token)) {
      // Wait for the existing request to complete
      return this.pendingRequests.get(token);
    }

    // Create a new promise for the API request
    const requestPromise = this._makeVerificationRequest(token);
    this.pendingRequests.set(token, requestPromise);

    try {
      const result = await requestPromise;
      
      // Cache the result
      this.verificationCache.set(token, {
        data: result,
        timestamp: Date.now()
      });
      
      return result;
    } finally {
      // Clean up the pending request
      this.pendingRequests.delete(token);
    }
  }

  async _makeVerificationRequest(token) {
    try {
      const response = await apiClient.get('/users/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      return {
        success: true,
        data: response.data,
        isVerified: response.data?.is_verified || false
      };
    } catch (error) {
      return {
        success: false,
        error: error,
        isVerified: false
      };
    }
  }

  clearCache() {
    this.verificationCache.clear();
    this.pendingRequests.clear();
  }
}

const verificationService = new VerificationService();
export default verificationService;