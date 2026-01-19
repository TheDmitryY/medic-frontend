import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
// import axios from 'axios'; <--- ЦЕ БІЛЬШЕ НЕ ПОТРІБНО
import apiClient from '../services/api'; // <--- ВИКОРИСТОВУЄМО ТІЛЬКИ ЦЕ
import { useNotification } from '../context/NotificationContext';
import './VerificationModal.scss';

const VerificationModal = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState('');

  // Get user email from auth context or localStorage
  useEffect(() => {
    if (isOpen) {
      // First try to get email from auth context
      if (user?.email) {
        setUserEmail(user.email);
      } else {
        // If not in auth context, try localStorage
        try {
          const userData = localStorage.getItem('user_data');
          if (userData) {
            const parsedUser = JSON.parse(userData);
            if (parsedUser.email) {
              setUserEmail(parsedUser.email);
            }
          }
        } catch (e) {
          console.error('Error parsing user data from localStorage:', e);
        }
      }
    }
  }, [isOpen, user?.email]);

  const handleResendVerification = async () => {
    try {
      // Get email from user context or state
      const emailToSend = userEmail || user?.email;

      // If we don't have an email, try to get it from localStorage
      const finalEmail = emailToSend || (() => {
        try {
          const userData = localStorage.getItem('user_data');
          if (userData) {
            const parsedUser = JSON.parse(userData);
            return parsedUser.email;
          }
        } catch (e) {
          console.error('Error parsing user data from localStorage:', e);
        }
        return null;
      })();

      // Ensure we have a valid email before proceeding
      if (!finalEmail) {
        throw new Error('Email address is required for verification');
      }

      console.log('Sending verification request for email:', finalEmail); 

      // --- ВИПРАВЛЕННЯ ТУТ ---
      // Ми використовуємо apiClient. Оскільки у ньому вже прописано baseURL='/api/v1',
      // ми пишемо тільки кінцеву частину шляху.
      // Реальний запит піде на: /api/v1/auth/request-verify-token
      console.log('--- НОВИЙ КОД БЕЗ PARAMS ЗАВАНТАЖЕНО ---'); // Додайте це для перевірки
      const response = await apiClient.post('/auth/request-verify-token', {
        email: finalEmail
      });

      console.log('Response received:', response.status); 

      showNotification('Лист з верифікацією надіслано на вашу електронну адресу', 'success');
      
      onClose();
      navigate('/');
      
    } catch (error) {
      // Логування помилки для розробника
      console.error('Error details:', error);

      let errorMessage = 'Помилка при відправці листа верифікації';

      // Обробка помилок від бекенду
      if (error.response) {
        console.error('Response error data:', error.response.data);
        console.error('Response status:', error.response.status);
        
        // FastAPI зазвичай повертає { detail: "message" } або { detail: [...] }
        const detail = error.response.data.detail;
        
        if (typeof detail === 'string') {
            errorMessage = detail;
        } else if (Array.isArray(detail)) {
            // Якщо це помилка валідації Pydantic
            errorMessage = detail.map(err => err.msg).join(', ');
        } else if (detail) {
            errorMessage = JSON.stringify(detail);
        }
      } else if (error.request) {
        errorMessage = 'Сервер не відповідає. Перевірте з\'єднання.';
      }

      showNotification(errorMessage, 'error');
    }
  };

  console.log('VerificationModal render, isOpen:', isOpen);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="verification-modal-overlay" onClick={onClose}>
      <div className="verification-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="verification-modal-close" onClick={() => {
          onClose();
          navigate('/');
        }}>×</button>
        
        <div className="verification-modal-body">
          <h2>Підтвердження акаунту</h2>
          <p>
            Ваш акаунт ще не підтверджено. Для повного доступу до сервісу, будь ласка, 
            підтвердьте вашу електронну адресу.
          </p>
          <p>
            На вашу адресу ({userEmail || user?.email || 'електронна адреса'}) буде надіслано лист з посиланням для верифікації.
          </p>
          
          <div className="verification-modal-actions">
            <button className="btn-resend" onClick={handleResendVerification}>
              Надіслати лист
            </button>
            <button className="btn-close" onClick={() => {
              onClose();
              navigate('/');
            }}>
              Закрити
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerificationModal;