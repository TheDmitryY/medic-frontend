import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ConditionalRedirectComponent = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    // Wait for auth state to load
    if (!loading) {
      if (isAuthenticated) {
        // Navigate to medicines page which will handle verification check
        navigate('/medicines');
      } else {
        navigate('/');
      }
    }
  }, [isAuthenticated, loading, navigate]);

  // Render nothing, just redirect
  return null;
};

export default ConditionalRedirectComponent;