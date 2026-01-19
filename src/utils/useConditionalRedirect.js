import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const useConditionalRedirect = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const redirectToMedicinesOrLogin = () => {
    if (isAuthenticated) {
      navigate('/medicines');
    } else {
      navigate('/');
    }
  };

  return { redirectToMedicinesOrLogin, isAuthenticated };
};

export default useConditionalRedirect;