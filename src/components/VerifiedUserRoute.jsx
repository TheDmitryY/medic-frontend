import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import apiClient from '../services/api';
import verificationService from '../services/verificationService';

const VerifiedUserRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const [verificationChecked, setVerificationChecked] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(false);

  useEffect(() => {
    const checkVerification = async () => {
      if (isAuthenticated && !checkingVerification) {
        setCheckingVerification(true);
        try {
          const token = localStorage.getItem('access_token');
          const verificationResult = await verificationService.checkVerificationStatus(token);

          // Check the is_verified field from the response
          setIsVerified(verificationResult.isVerified);
        } catch (error) {
          console.error('Error checking user verification status:', error);
          // For any error, treat as not verified
          setIsVerified(false);
        } finally {
          setVerificationChecked(true);
          setCheckingVerification(false);
        }
      } else if (!isAuthenticated) {
        setVerificationChecked(true);
      }
    };

    if (!verificationChecked && !checkingVerification) {
      checkVerification();
    }
  }, [isAuthenticated, verificationChecked, checkingVerification]);

  if (loading || !verificationChecked) {
    return <div>Завантаження...</div>; // Or a spinner component
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // If user is authenticated but not verified, redirect to home page
  if (isAuthenticated && !isVerified) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default VerifiedUserRoute;