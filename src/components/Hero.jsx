import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import apiClient from "../services/api";
import verificationService from '../services/verificationService';
import "./Hero.scss";
import shelfImg from "../assets/img/shelf.png";
import bgBlob from "../assets/img/bg.png";
import Modal from "./Modal";
import LoginForm from "./LoginForm";
import ForgotPassword from "./ForgotPassword";
import VerificationModal from "./VerificationModal";

const Hero = () => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [formMode, setFormMode] = useState('login');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const handleButtonClick = async (e) => {
    e.preventDefault();

    if (isAuthenticated) {
      // Check if user is verified using the verification service to prevent multiple requests
      const token = localStorage.getItem('access_token');

      try {
        const verificationResult = await verificationService.checkVerificationStatus(token);

        if (verificationResult.success && verificationResult.isVerified) {
          // User is verified, navigate to medicines page
          navigate('/medicines');
        } else {
          // User is not verified, show verification modal
          setShowVerificationModal(true);
        }
      } catch (error) {
        console.error('Error checking user verification status:', error);

        // Check if the token was cleared (meaning user became unauthenticated)
        const currentToken = localStorage.getItem('access_token');
        if (!currentToken) {
          // Token was cleared by interceptor, meaning the user's token was invalid/expired
          // In this case, we should log the user out properly
          // For now, just show the login modal
          setModalOpen(true);
        } else {
          // Token still exists, but there was an error getting user data
          // This could mean the user is not verified or there's another issue
          // Show verification modal as a fallback
          setShowVerificationModal(true);
        }
      }
    } else {
      // User is not authenticated, show login modal
      setModalOpen(true);
    }
  };

  const handleSwitchToRegister = () => {
    setFormMode(formMode === 'login' ? 'register' : 'login');
  };

  const handleSwitchToForgotPassword = () => {
    setFormMode('login'); // Ensure we're in login mode
    setShowForgotPassword(true); // Show the forgot password form
  };

  const handleCloseForgotPassword = () => {
    setShowForgotPassword(false); // Hide the forgot password form
  };

  return (
    <section className="main__section padings">
      <div className="main__section__item">
        <h1 className="main__section__item__title">
          Medication Electronic Data & Intake Control
        </h1>
        <p className="main__section__item__par">
          Контроль інвентаризації, розподілу та термінів придатності ліків.
        </p>
        <button
          className="main__section__item__btn"
          onClick={handleButtonClick}
        >
          Додати ліки
        </button>
      </div>

      <div className="main__section__item__img">
        <img
          className="main__section__item__img__shelf"
          src={shelfImg}
          alt="Shelf"
        />
        <img
          className="main__section__item__img__blob"
          src={bgBlob}
          alt="Background decoration"
        />
      </div>
      
      <Modal isOpen={isModalOpen} onClose={() => {
          setModalOpen(false);
          setShowForgotPassword(false); // Reset forgot password state when modal closes
        }}>
        {showForgotPassword ? (
          <ForgotPassword onClose={handleCloseForgotPassword} />
        ) : (
          <LoginForm
            onSwitchToRegister={handleSwitchToRegister}
            onSwitchToForgotPassword={handleSwitchToForgotPassword}
            onSuccess={() => {
              // On successful registration, close the modal and show success message
              setModalOpen(false);
              setShowForgotPassword(false);
            }}
            onClose={() => {
              setModalOpen(false);
              setShowForgotPassword(false); // Reset forgot password state when closing login form
            }}
            formMode={formMode}
          />
        )}
      </Modal>

      <VerificationModal
        isOpen={showVerificationModal}
        onClose={() => setShowVerificationModal(false)}
      />
    </section>
  );
};

export default Hero;
