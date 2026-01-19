

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import apiClient from '../services/api';
import verificationService from '../services/verificationService';
import Logo from "../assets/img/processed_image.png";

import Modal from "./Modal";
import LoginForm from "./LoginForm";
import ForgotPassword from "./ForgotPassword";
import VerificationModal from "./VerificationModal";
import DetailedPillIcon from "./Icons/Logo";
import "./Header.scss";
const Header = () => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState("register");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const { isAuthenticated, logout } = useAuth(); 

  const handleSwitchToForgotPassword = () => {
    setShowForgotPassword(true);
  };

  const handleCloseForgotPassword = () => {
    setShowForgotPassword(false);
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  const handleAddMedicineClick = async () => {
    console.log('handleAddMedicineClick called, isAuthenticated:', isAuthenticated);

    if (isAuthenticated) {
      // Check if user is verified using the verification service to prevent multiple requests
      const token = localStorage.getItem('access_token');

      try {
        console.log('Checking verification status using verification service...');
        const verificationResult = await verificationService.checkVerificationStatus(token);

        if (verificationResult.success && verificationResult.isVerified) {
          // User is verified, navigate to medicines page
          console.log('User is verified, navigating to medicines page');
          window.location.href = '/medicines';
        } else {
          // User is not verified, show verification modal
          console.log('User is not verified, showing verification modal');
          setShowVerificationModal(true);
        }
      } catch (error) {
        console.error('Error checking user verification status:', error);

        // Check if the token was cleared (meaning user became unauthenticated)
        const currentToken = localStorage.getItem('access_token');
        if (!currentToken) {
          // Token was cleared by interceptor, meaning the user's token was invalid/expired
          // In this case, we should log the user out properly
          logout();
          setModalType("login");
          setModalOpen(true);
        } else {
          // Token still exists, but there was an error getting user data
          // This could mean the user is not verified or there's another issue
          // Show verification modal as a fallback
          console.log('Error getting user data, showing verification modal as fallback');
          setShowVerificationModal(true);
        }
      }
    } else {
      console.log('User not authenticated, opening login modal');
      setModalType("login");
      setModalOpen(true);
    }
  };

  return (
    <div className="light__bg padings">
      <div className="wrapper">
        <header className="header">
          <section className="header__section">
            <div className="header__section__first">
              <Link to="/">
                {" "}
                <img
                  className="header__section__first__logo"
                  src={Logo}
                  alt=""
                />
              </Link>
              <p className="header__section__first__par">M. E. D. I. C.</p>
            </div>

            <div className="header__section__second">
              <nav className="header__section__second__nav">
                <button
                  onClick={() => {
                    // Navigate to home page and then scroll to section
                    window.location.href = '/#mexanizm';
                  }}
                  className="header__section__second__nav__item"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', textDecoration: 'none' }}
                >
                  Принцип роботи
                </button>
                <button
                  onClick={() => {
                    // Navigate to home page and then scroll to section
                    window.location.href = '/#comment';
                  }}
                  className="header__section__second__nav__item"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', textDecoration: 'none' }}
                >
                  Відгуки
                </button>
                <button
                  onClick={() => {
                    // Navigate to home page and then scroll to section
                    window.location.href = '/#footer';
                  }}
                  className="header__section__second__nav__item"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', textDecoration: 'none' }}
                >
                  Контакти
                </button>
                
              </nav>
            </div>

            <div className="header__section__third">
              {!isAuthenticated ? (
                <button
                  className="header__section__third__btn "
                  onClick={() => {
                    setModalType("register"); // Open in registration mode for sign up
                    setModalOpen(true);
                  }}
                >
                  Log in / Sign up
                </button>
              ) : (
                <button
                  className="header__section__third__btn "
                  onClick={handleLogout}
                >
                  Logout
                </button>
              )}
              <button
                className="header__section__third__btn"
                onClick={handleAddMedicineClick}
              >
                Додати ліки
              </button>
            </div>
          </section>
        </header>
      </div>
      <Modal isOpen={isModalOpen} onClose={() => {
          setModalOpen(false);
          setShowForgotPassword(false); // Reset forgot password state when modal closes
        }}>
        {showForgotPassword ? (
          <ForgotPassword onClose={handleCloseForgotPassword} />
        ) : (
          modalType === "register" ? (
            <LoginForm
              onSwitchToRegister={() => setModalType("login")}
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
              formMode="register"
            />
          ) : (
            <LoginForm 
              onSwitchToRegister={() => setModalType("register")} 
              onSwitchToForgotPassword={handleSwitchToForgotPassword}
              onClose={() => {
                setModalOpen(false);
                setShowForgotPassword(false); // Reset forgot password state when closing login form
              }} 
              formMode="login"
            />
          )
        )}
      </Modal>

      <VerificationModal
        isOpen={showVerificationModal}
        onClose={() => setShowVerificationModal(false)}
      />
    </div>
  );
};

export default Header;
