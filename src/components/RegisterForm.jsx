import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const RegisterForm = ({ onSuccess, onError, onClose }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    password: false,
    confirmPassword: false
  });
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth;
  const { showNotification } = useNotification();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      const errorMessage = 'Паролі не співпадають';
      showNotification(errorMessage, 'error');
      if (onError) {
        onError(errorMessage);
      }
      return;
    }

    setLoading(true);

    try {
      const userData = {
        email: formData.email,
        password: formData.password
      };
      
      const result = await register(userData);

      if (result.success) {
        showNotification('Ви успішно зареєструвалися! Будь ласка, підтвердіть свою електронну пошту.', 'success');
        if (onSuccess) {
          onSuccess(result.data);
        }
        // Close the modal after successful registration
        if (onClose) {
          onClose();
        }
      } else {
        let errorMessage = result.error || 'Помилка реєстрації. Будь ласка, спробуйте ще раз.';
        
        // Specific error message for duplicate email
        if (typeof result.error === 'string' && result.error.includes('REGISTER_USER_ALREADY_EXISTS')) {
          errorMessage = 'Користувач з такою електронною поштою вже існує.';
        }
        
        showNotification(errorMessage, 'error');
        if (onError) {
          onError(errorMessage);
        }
      }
    } catch (err) {
      const errorMessage = err.message || 'Помилка мережі. Будь ласка, спробуйте ще раз.';
      showNotification(errorMessage, 'error');
      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="register-form">
      
      <div className="form-group">
        <label htmlFor="email">Електронна пошта</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          disabled={loading}
          placeholder="Введіть вашу електронну пошту"
          autoComplete="email"
        />
      </div>
      
      <div className="form-group">
        <label htmlFor="password">Пароль</label>
        <div className="password-wrapper">
          <input
            type={showPasswords.password ? "text" : "password"}
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            disabled={loading}
            placeholder="Введіть ваш пароль"
            autoComplete="new-password"
          />
          <i className="toggle-password" onClick={() => setShowPasswords({...showPasswords, password: !showPasswords.password})}>
            {showPasswords.password ? '🙈' : '👁️'}
          </i>
        </div>
      </div>
      
      <div className="form-group">
        <label htmlFor="confirmPassword">Підтвердити пароль</label>
        <div className="password-wrapper">
          <input
            type={showPasswords.confirmPassword ? "text" : "password"}
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            disabled={loading}
            placeholder="Підтвердіть ваш пароль"
            autoComplete="new-password"
          />
          <i className="toggle-password" onClick={() => setShowPasswords({...showPasswords, confirmPassword: !showPasswords.confirmPassword})}>
            {showPasswords.confirmPassword ? '🙈' : '👁️'}
          </i>
        </div>
      </div>
      
      <button 
        type="submit" 
        className="register-button"
        disabled={loading}
      >
        {loading ? 'Завантаження...' : 'Зареєструватися'}
      </button>
    </form>
  );
};

export default RegisterForm;