import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useNotification } from '../context/NotificationContext';
import apiClient from '../services/api';
import "./ForgotPassword.scss";

const ResetPassword = ({ onClose, token: propToken }) => {
  const [searchParams] = useSearchParams();
  const urlTokenFromUrl = searchParams.get('token');
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  
  // Use token from props first, then from URL
  const finalToken = propToken || urlTokenFromUrl;
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState({
    password: false,
    confirmPassword: false
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Паролі не співпадають');
      showNotification('Паролі не співпадають', 'error');
      return;
    }

    if (password.length < 6) {
      setError('Пароль повинен містити принаймні 6 символів');
      showNotification('Пароль повинен містити принаймні 6 символів', 'error');
      return;
    }

    setLoading(true);

    try {
      const response = await apiClient.post('/auth/reset-password', {
        token: finalToken,
        password: password
      });

      if (response.status === 200) {
        // Clear any existing authentication tokens after password reset for security
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_data');
        localStorage.removeItem('default_aid_id');

        showNotification('Пароль успішно змінено! Будь ласка, увійдіть знову.', 'success');
        setTimeout(() => {
          if (onClose) {
            // If onClose callback is provided, it's being used as a modal
            onClose();
          } else {
            // If no onClose callback, assume it's being used as a page
            navigate('/'); // This will take them to the main page where they can log in
          }
        }, 1500);
      }
    } catch (err) {
      console.error('Reset password error:', err);
      let errorMessage = 'Помилка при зміні пароля';
      let errorType = 'error';
      
      if (err.response?.data?.detail) {
        // Check if it's the specific token error
        if (typeof err.response.data.detail === 'string' && err.response.data.detail.includes('RESET_PASSWORD_BAD_TOKEN')) {
          errorMessage = 'Недійсний або прострочений токен скидання пароля. Будь ласка, запросіть новий.';
          errorType = 'error';
        } else if (typeof err.response.data.detail === 'string' && err.response.data.detail.includes('Password should')) {
          errorMessage = 'Пароль не відповідає вимогам безпеки.';
          errorType = 'error';
        } else if (typeof err.response.data.detail === 'string') {
          // For other API errors, provide a generic message instead of showing raw response
          if (err.response.status === 400) {
            errorMessage = 'Неправильні дані. Будь ласка, перевірте введені значення.';
          } else {
            errorMessage = 'Помилка сервера. Спробуйте ще раз пізніше.';
          }
        }
      } else if (err.response?.status === 400) {
        errorMessage = 'Невірний запит. Будь ласка, перевірте введені дані.';
      } else if (err.message) {
        errorMessage = 'Помилка мережі. Перевірте з\'єднання та спробуйте ще раз.';
      }

      setError(errorMessage);
      // Only display error notification, form will show error in red text
      showNotification(errorMessage, errorType);
    } finally {
      setLoading(false);
    }
  };

  // Note: In modal context, we expect token to always be provided as prop
  if (!finalToken) {
    return (
      <div className="forgot-password-form">
        <h2>Відновлення паролю</h2>
        <p className="description">
          Для скидання пароля потрібен дійсний токен. Будь ласка, переконайтесь, що ви використовуєте правильне посилання з листа.
        </p>
        <div className="error-message">
          Недійсний або відсутній токен скидання пароля. Будь ласка, скористайтесь посиланням із вашого листа або зробіть новий запит на зміну пароля.
        </div>
        <button 
          type="button" 
          className="btn-send" 
          onClick={() => window.location.href = '/'}
        >
          Повернутися на головну
        </button>
      </div>
    );
  }

  return (
    <div className="forgot-password-form">
      <h2>Встановлення нового паролю</h2>
      <p className="description">
        Введіть новий пароль у поля нижче.
      </p>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <div className="password-wrapper">
            <input
              type={showPasswords.password ? "text" : "password"}
              placeholder="Новий пароль"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              autoComplete="new-password"
            />
            <i className="toggle-password" onClick={() => setShowPasswords({...showPasswords, password: !showPasswords.password})}>
              {showPasswords.password ? '🙈' : '👁️'}
            </i>
          </div>
        </div>
        
        <div className="input-group">
          <div className="password-wrapper">
            <input
              type={showPasswords.confirmPassword ? "text" : "password"}
              placeholder="Підтвердження паролю"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
              autoComplete="new-password"
            />
            <i className="toggle-password" onClick={() => setShowPasswords({...showPasswords, confirmPassword: !showPasswords.confirmPassword})}>
              {showPasswords.confirmPassword ? '🙈' : '👁️'}
            </i>
          </div>
        </div>

        <button type="submit" className="btn-send" disabled={loading}>
          {loading ? 'Завантаження...' : 'Змінити пароль'}
        </button>
      </form>
      
      <div className="switch-link">
        <p>
          Повернутись на <span onClick={() => navigate('/')}>головну</span>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;