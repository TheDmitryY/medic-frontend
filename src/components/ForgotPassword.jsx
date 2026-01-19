import React, { useState } from "react";
import { useNotification } from '../context/NotificationContext';
import apiClient from '../services/api';
import "./ForgotPassword.scss"; 

const ForgotPassword = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { showNotification } = useNotification();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await apiClient.post('/auth/forgot-password', {
        email: email
      });

      if (response.status === 202) {
        showNotification('Інструкції з відновлення пароля відправлено на вашу електронну пошту!', 'success');
        if (onClose) {
          setTimeout(() => onClose(), 1500); // Close the modal after notification
        }
      }
    } catch (err) {
      console.error('Forgot password error:', err);
      let errorMessage = 'Помилка при відновленні пароля';
      
      if (err.response?.data?.detail) {
        // Provide user-friendly message instead of raw API response
        if (typeof err.response.data.detail === 'string' && err.response.data.detail.includes('email')) {
          errorMessage = 'Неправильна електронна пошта. Будь ласка, перевірте введені дані.';
        } else if (typeof err.response.data.detail === 'string' && err.response.data.detail.includes('user')) {
          errorMessage = 'Користувача з такою електронною поштою не знайдено.';
        } else {
          // Generic message to avoid exposing API details
          errorMessage = 'Не вдалося надіслати інструкції. Перевірте введені дані.';
        }
      } else if (err.message) {
        errorMessage = 'Помилка мережі. Перевірте з\'єднання та спробуйте ще раз.';
      }

      setError(errorMessage);
      showNotification(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-form">
      <h2>Відновлення паролю</h2>
      <p className="description">
        Введіть свою електронну пошту, і ми надішлемо вам інструкції для зміни
        паролю.
      </p>

      {error && (
        <div className="error-message" style={{ color: '#e74c3c', margin: '10px 0' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Електронна пошта"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
          autoComplete="email"
        />

        <button type="submit" className="btn-send" disabled={loading}>
          {loading ? 'Відправка...' : 'Надіслати'}
        </button>
      </form>
    </div>
  );
};

export default ForgotPassword;
