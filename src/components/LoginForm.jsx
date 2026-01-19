import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import apiClient from '../services/api';
import './LoginForm.scss';

const LoginForm = ({ onSuccess, onError, onClose, onSwitchToRegister, onSwitchToForgotPassword, formMode = 'login' }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (formMode === 'register') {
        // Registration flow using same fields
        const registerData = {
          email: email,
          password: password
        };

        // For registration, use direct fetch to avoid auth token issues
        const response = await fetch(`${import.meta.env.VITE_API_URL || '/api/v1'}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
            // Don't include auth token for registration
          },
          body: JSON.stringify(registerData)
        });
        
        // Handle success (200 or 201 status codes are both valid for registration)
        if (response.status === 200 || response.status === 201) {
          // Success notification for registration
          showNotification('Користувач успішно зареєстрований! Будь ласка, підтвердіть свою електронну пошту.', 'success');

          // Don't auto-login after registration since user needs to verify email
          if (onSuccess) {
            onSuccess({ email, needs_verification: true }); // Pass info that verification is needed
          } else {
            // Close the modal before navigating
            if (onClose) {
              onClose();
            }
            // Navigate to main page after successful registration (user needs to verify email)
            navigate('/');
          }
        } else {
          // Show different notifications based on status code
          let errorMessage = '';
          switch(response.status) {
            case 400:
              errorMessage = 'Неправильні дані. Перевірте введені дані.';
              showNotification(`Помилка реєстрації (400): Неправильні дані`, 'error');
              break;
            case 403:
              errorMessage = 'Доступ заборонений.';
              showNotification(`Помилка реєстрації (403): Доступ заборонений`, 'error');
              break;
            case 404:
              errorMessage = 'Сервер не знайдено.';
              showNotification(`Помилка реєстрації (404): Сервер не знайдено`, 'error');
              break;
            case 409: // Common for duplicate email
              errorMessage = 'Користувач з такою електронною адресою вже існує.';
              showNotification('Користувач з такою електронною адресою вже існує.', 'error');
              break;
            case 429: // Rate limiting
              errorMessage = 'Забагато спроб. Спробуйте пізніше.';
              showNotification(`Помилка реєстрації (429): Забагато спроб, спробуйте пізніше`, 'error');
              break;
            default:
              errorMessage = `Помилка при реєстрації: Статус ${response.status}`;
              showNotification(`Помилка реєстрації (${response.status}): Помилка сервера`, 'error');
          }
          
          // Get error details from response
          try {
            const errorData = await response.text();
            try {
              const errorJson = JSON.parse(errorData);
              // Check for specific API error codes like REGISTER_USER_ALREADY_EXISTS
              if (typeof errorJson.detail === 'string' && errorJson.detail.includes('REGISTER_USER_ALREADY_EXISTS')) {
                errorMessage = 'Користувач з такою електронною поштою вже існує.';
                showNotification(errorMessage, 'error');
              } else if (typeof errorJson.detail === 'string' && errorJson.detail.includes('already exists')) {
                errorMessage = 'Користувач з такою електронною поштою вже існує.';
                showNotification(errorMessage, 'error');
              } else if (typeof errorJson.detail === 'string' && errorJson.detail.includes('password')) {
                errorMessage = 'Пароль не відповідає вимогам.';
                showNotification(errorMessage, 'error');
              }
            } catch (e) {
              // If we can't parse as JSON, use the status-based message
              showNotification(errorMessage, 'error');
            }
          } catch (e) {
            // If we can't read the response, show the status-based message
            showNotification(errorMessage, 'error');
          }
          

        }
      } else {
        // Login flow (existing functionality)
        const result = await login(email, password);
        if (result.success) {
          // Show success notification for login
          showNotification('Вхід успішний!', 'success');
          
          if (onSuccess) {
            onSuccess(result.data);
          } else {
            // Close the modal before navigating
            if (onClose) {
              onClose();
            }
            // Default behavior - navigate to main page after successful login
            navigate('/');
          }
        } else {
          let errorMessage = 'Помилка входу: Неправильний логін або пароль';

          // Check if the error contains specific API error codes
          if (result.error && typeof result.error === 'string' && result.error.includes('LOGIN_BAD_CREDENTIALS')) {
            errorMessage = 'Неправильний логін або пароль. Будь ласка, перевірте введені дані.';
          }

          // Check if the user needs verification
          if (result.needsVerification) {
            // Don't show error notification for verification issue
            // Instead, navigate to the main page and show verification modal there
            if (onClose) {
              onClose();
            }
            // Navigate to main page and show verification modal
            navigate('/');
            // We can't directly show the verification modal from here
            // The parent component should handle showing the verification modal
            // when the user visits the main page and is authenticated but not verified
            return;
          }

          // Show notification for login failure
          showNotification(errorMessage, 'error');

          if (onError) {
            onError(errorMessage);
          }
        }
      }
    } catch (err) {
      let errorMessage = 'Помилка входу. Будь ласка, спробуйте ще раз.';

      // Handle different error status codes for login
      if (err.response) {
        const status = err.response.status;
        const errorDetail = err.response?.data?.detail;

        // Check for specific error details in the response
        if (typeof errorDetail === 'string' && errorDetail.includes('LOGIN_BAD_CREDENTIALS')) {
          errorMessage = 'Неправильний логін або пароль. Будь ласка, перевірте введені дані.';
          showNotification('Неправильний логін або пароль. Будь ласка, перевірте введені дані.', 'error');
        } else {
          switch(status) {
            case 400:
              errorMessage = 'Неправильні дані. Будь ласка, перевірте введені значення.';
              showNotification('Неправильні дані. Перевірте введені значення.', 'error');
              break;
            case 401:
              errorMessage = 'Невірний логін або пароль.';
              showNotification('Невірний логін або пароль.', 'error');
              break;
            case 403:
              // Check if this is a verification issue
              if (errorDetail && typeof errorDetail === 'string' &&
                  (errorDetail.includes('Verification') || errorDetail.includes('verified') || errorDetail.includes('VERIFY'))) {
                // User needs verification - close modal and navigate to main page
                if (onClose) {
                  onClose();
                }
                navigate('/');
                return;
              } else {
                errorMessage = 'Доступ заборонений.';
                showNotification('Доступ заборонений.', 'error');
              }
              break;
            case 404:
              errorMessage = 'Користувача не знайдено.';
              showNotification('Користувача не знайдено.', 'error');
              break;
            case 429:
              errorMessage = 'Забагато спроб. Спробуйте пізніше.';
              showNotification('Забагато спроб. Спробуйте пізніше.', 'error');
              break;
            default:
              errorMessage = 'Помилка сервера. Спробуйте ще раз пізніше.';
              showNotification(`Помилка сервера (${status}). Спробуйте ще раз пізніше.`, 'error');
          }
        }
      } else {
        errorMessage = 'Помилка мережі. Перевірте з\'єднання та спробуйте ще раз.';
        showNotification('Помилка мережі. Не вдалося підключитися до сервера.', 'error');
      }

      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-form">
      <h2>{formMode === 'register' ? 'Реєстрація' : 'Вхід в акаунт'}</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Електронна пошта</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
            placeholder="Введіть вашу електронну пошту"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="password">Пароль</label>
          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              placeholder="Введіть ваш пароль"
              autoComplete={formMode === 'register' ? 'new-password' : 'current-password'}
            />
            <i className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? '🙈' : '👁️'}
            </i>
          </div>
        </div>
        
        <button 
          type="submit" 
          className="btn-login"
          disabled={loading}
        >
          {loading ? 'Завантаження...' : formMode === 'register' ? 'Зареєструватися' : 'Увійти'}
        </button>
      </form>
      
      <div className="switch-link">
        {formMode === 'login' ? (
          <>
            <p>
              <span onClick={onSwitchToForgotPassword} className="lost-password-link">
                Забули пароль?
              </span>
            </p>
            <p>
              Немає акаунту?{' '}
              <span onClick={() => {
                // Switch to registration mode
                // This requires parent component to update the formMode prop
                if (onSwitchToRegister) {
                  onSwitchToRegister();
                }
              }}>
                Зареєструватися
              </span>
            </p>
          </>
        ) : (
          <p>
            Вже маєте акаунт?{' '}
            <span onClick={() => {
              // Switch back to login mode - would need to change the mode prop
              if (onSwitchToRegister) {
                onSwitchToRegister();
              }
            }}>
              Увійти
            </span>
          </p>
        )}
      </div>
    </div>
  );
};

export default LoginForm;
