import React, { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import apiClient from '../services/api';
import './VerifyAccount.scss';

const VerifyAccount = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showNotification } = useNotification();
  const { user } = useAuth();

  // Використовуємо ref, щоб відстежити, чи вже почалася верифікація
  const verificationAttempted = useRef(false);

  useEffect(() => {
    const verifyToken = async () => {
      const token = searchParams.get('token');

      // 1. Захист від подвійного виклику (React Strict Mode)
      if (verificationAttempted.current) {
        return;
      }
      verificationAttempted.current = true;

      // 2. Перевірка наявності токена
      if (!token) {
        showNotification('Токен верифікації не знайдено в посиланні', 'error');
        setTimeout(() => navigate('/'), 3000);
        return;
      }

      try {
        // 3. Використовуємо apiClient (він сам додасть /api/v1)
        // Переконайтесь, що бекенд чекає POST на /auth/verify
        const response = await apiClient.post('/auth/verify', {
          token: token
        });

        if (response.status === 200 || response.status === 204) {
          showNotification('Акаунт успішно підтверджено! Тепер ви можете увійти.', 'success');

          // Clear any existing authentication state to ensure user logs in after verification
          localStorage.removeItem('access_token');
          localStorage.removeItem('user_data');
          localStorage.removeItem('default_aid_id');

          // Do NOT automatically log the user in after verification
          // The user should manually log in after verification
          // We should not update the user context or localStorage with user data here

          // Redirect to main page after successful verification
          setTimeout(() => navigate('/'), 3000); // Redirect to main page
        }
      } catch (error) {
        console.error('Error verifying token:', error);

        // 4. Спеціальна обробка: якщо токен "вже використаний", вважаємо це успіхом
        // (на випадок, якщо подвійний запит все-таки проскочив)
        const errorDetail = error.response?.data?.detail;

        if (error.response?.status === 400 &&
           (typeof errorDetail === 'string' && errorDetail.includes('already verified'))) {
            showNotification('Акаунт вже був підтверджений раніше.', 'info');

            // Clear any existing authentication state to ensure user logs in after verification
            localStorage.removeItem('access_token');
            localStorage.removeItem('user_data');
            localStorage.removeItem('default_aid_id');

            // Do NOT automatically log the user in after verification
            // The user should manually log in after verification

            setTimeout(() => navigate('/'), 3000);
            return;
        }

        const message = typeof errorDetail === 'string'
          ? errorDetail
          : 'Невірний або застарілий токен верифікації';

        showNotification(`Помилка: ${message}`, 'error');
        setTimeout(() => navigate('/'), 3000);
      }
    };

    verifyToken();

  }, [searchParams, navigate, showNotification]);

  return (
    <div className="verify-account-container">
      <div className="verify-account-content">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Перевірка... Будь ласка, зачекайте.</p>
        </div>
      </div>
    </div>
  );
};

export default VerifyAccount;