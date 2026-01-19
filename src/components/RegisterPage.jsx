import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import RegisterForm from './RegisterForm';

const RegisterPage = () => {
  const navigate = useNavigate();

  const handleRegisterSuccess = (data) => {
    alert('Реєстрація успішна! Будь ласка, підтвердіть свою електронну пошту.');
    navigate('/');
  };

  const handleRegisterError = (error) => {
    console.error('Registration error:', error);
  };

  return (
    <div className="register-page padings">
      <div className="wrapper">
        <div className="register-container">
          <h1 className="register-title">Створити обліковий запис</h1>
          
          <RegisterForm 
            onSuccess={handleRegisterSuccess}
            onError={handleRegisterError}
          />
          
          <div className="login-link">
            Вже маєте обліковий запис? <Link to="/">На головну</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;