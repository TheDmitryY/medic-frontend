import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import ResetPassword from "./ResetPassword";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const handleComplete = () => {
    // Redirect to home after password reset
    navigate('/');
  };

  // If no token, show error message instead of redirecting
  if (!token) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '70vh',
        paddingTop: '40px',
        paddingBottom: '40px'
      }}>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '40px', 
          borderRadius: '20px', 
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          textAlign: 'center',
          maxWidth: '500px',
          width: '100%',
          border: '1px solid var(--color-main-dark, #ccc)'
        }}>
          <h2 style={{ marginBottom: '20px' }}>Відновлення паролю</h2>
          <p style={{ marginBottom: '20px', fontSize: '16px' }}>
            Для скидання пароля потрібен дійсний токен. Будь ласка, переконайтесь, що ви використовуєте правильне посилання з листа.
          </p>
          <div style={{ color: '#e74c3c', marginBottom: '20px', fontSize: '14px' }}>
            Недійсний або відсутній токен скидання пароля. Будь ласка, скористайтесь посиланням із вашого листа або зробіть новий запит на зміну пароля.
          </div>
          <button 
            style={{
              backgroundColor: 'var(--color-main-dark, #006400)',
              color: 'white',
              border: 'none',
              borderRadius: '30px',
              padding: '15px 30px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              width: '100%',
              maxWidth: '200px',
              margin: '0 auto'
            }}
            onClick={() => navigate('/')}
          >
            Повернутись на головну
          </button>
        </div>
      </div>
    );
  }

  // When token exists, render the ResetPassword component directly
  // without any modal, since the main content is already hidden by App.jsx structure
  return (
    <div className="light__bg padings">
      <div className="wrapper">
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '70vh',
          paddingTop: '40px',
          paddingBottom: '40px'
        }}>
          <ResetPassword 
            onClose={handleComplete}
            token={token}
          />
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;