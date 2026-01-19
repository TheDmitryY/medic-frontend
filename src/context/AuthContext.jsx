import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Create a separate axios instance for auth requests without interceptors
const authApiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('access_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if we have a token on initial load
    const storedToken = localStorage.getItem('access_token');
    const storedUserData = localStorage.getItem('user_data');
    
    if (storedToken) {
      setToken(storedToken);
      if (storedUserData) {
        try {
          setUser(JSON.parse(storedUserData));
        } catch (error) {
          console.error('Error parsing stored user data:', error);
        }
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authApiClient.post('/auth/jwt/login', 
        new URLSearchParams({
          username: email,
          password: password,
        }), 
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          }
        }
      );

      if (response.status === 200) {
        const data = response.data;
        const accessToken = data.access_token;

        // Fetch user data after login
        // Note: This will fail with 403 if user is not verified, which is expected
        try {
          const userDataResponse = await authApiClient.get('/users/me', {
            headers: {
              'Authorization': `Bearer ${accessToken}`
            }
          });

          const userData = userDataResponse.data;

          // Check if user is verified using the is_verified field
          if (!userData.is_verified) {
            // User is authenticated but not verified
            // Still store user data so that email and other info are available
            localStorage.setItem('access_token', accessToken);
            setToken(accessToken);
            setUser(userData);
            localStorage.setItem('user_data', JSON.stringify(userData));

            // Return an error indicating the user needs verification
            return {
              success: false,
              error: 'Account not verified. Please check your email for verification link.',
              needsVerification: true
            };
          }

          // Store token and user data for verified users
          localStorage.setItem('access_token', accessToken);
          setToken(accessToken);
          setUser(userData);
          localStorage.setItem('user_data', JSON.stringify(userData));

          // Check if user already has aids and create default if needed
          let defaultAidId = null;

          try {
            // First, check if user already has aids
            const aidsResponse = await authApiClient.get('/aids/', {
              headers: {
                'Authorization': `Bearer ${accessToken}`
              }
            });

            if (aidsResponse.data && Array.isArray(aidsResponse.data) && aidsResponse.data.length > 0) {
              // User already has aids, find "Me aid" or use the first one
              const defaultAid = aidsResponse.data.find(aid => aid.name === "Me aid");
              if (defaultAid) {
                defaultAidId = defaultAid.id;
              } else {
                // Use the first aid if "Me aid" doesn't exist
                defaultAidId = aidsResponse.data[0].id;
              }
            } else {
              // User has no aids, create default "Me aid"
              const createAidResponse = await authApiClient.post('/aids/', {
                name: "Me aid",
                owner_id: userData.id
              }, {
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${accessToken}`
                }
              });

              defaultAidId = createAidResponse.data.id;
            }

            // Store the aid ID for later use
            if (defaultAidId) {
              localStorage.setItem('default_aid_id', defaultAidId);
            }
          } catch (aidError) {
            console.error('Error checking/creating user aids:', aidError);
            // Fallback: try to create the aid anyway
            try {
              const createAidResponse = await authApiClient.post('/aids/', {
                name: "Me aid",
                owner_id: userData.id
              }, {
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${accessToken}`
                }
              });

              const aidId = createAidResponse.data.id;
              localStorage.setItem('default_aid_id', aidId);
            } catch (fallbackError) {
              console.error('Fallback aid creation also failed:', fallbackError);
            }
          }

          return { success: true, data: userData };
        } catch (userError) {
          // If we can't get user data (likely due to verification requirement or rate limiting),
          // handle different error types appropriately
          console.warn('Could not fetch user data after login (possibly unverified user)', userError);

          // Check if it's a rate limiting error
          if (userError.response?.status === 429) {
            console.error('Rate limit exceeded when checking user verification after login');
            // Don't clear the token in this case, as login was successful
            // Just return an error indicating verification is needed
            return {
              success: false,
              error: 'Rate limit exceeded. Please try again later.',
              needsVerification: true
            };
          }

          // For other errors (like 403 due to unverified user), clear the token
          localStorage.removeItem('access_token');
          setToken(null);

          return {
            success: false,
            error: 'Account not verified. Please check your email for verification link.',
            needsVerification: true
          };
        }
      } else {
        return { success: false, error: response.data?.detail || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);

      // Check if it's a rate limiting error during login
      if (error.response?.status === 429) {
        return {
          success: false,
          error: 'Rate limit exceeded. Please try again later.'
        };
      }

      return { success: false, error: error.response?.data?.detail || error.message || 'Login failed' };
    }
  };

  const logout = () => {
    // Clear all authentication-related data
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_data'); // Additional user data if stored
    localStorage.removeItem('default_aid_id'); // Remove default aid ID
    sessionStorage.clear(); // Clear any session storage

    setToken(null);
    setUser(null);
  };

  const register = async (userData) => {
    try {
      const response = await authApiClient.post('/auth/register', userData);

      if (response.status === 200) {
        const data = response.data;

        // After successful registration, create a default "Me aid" for the user
        // Note: We can't create the aid immediately after registration because
        // the user needs to verify their account first before they can access protected endpoints
        // So we'll return the registration data as is

        return { success: true, data };
      } else {
        return { success: false, error: response.data?.detail || 'Registration failed' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: error.response?.data?.detail || error.message || 'Registration failed'
      };
    }
  };

  const updateUser = (updatedUserData) => {
    setUser(updatedUserData);
    // Update user data in localStorage as well
    localStorage.setItem('user_data', JSON.stringify(updatedUserData));
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    register,
    updateUser,
    isAuthenticated: !!token,
    getDefaultAidId: () => {
      return localStorage.getItem('default_aid_id');
    }
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};