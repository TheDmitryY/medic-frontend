import { createContext, useContext, useState } from 'react';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notificationState, setNotificationState] = useState({
    isVisible: false,
    message: '',
    type: 'info'
  });

  const showNotification = (message, type = 'info') => {
    setNotificationState({
      isVisible: true,
      message,
      type
    });

    // Auto-hide after 3 seconds
    setTimeout(() => {
      setNotificationState(prev => ({
        ...prev,
        isVisible: false
      }));
    }, 3000);
  };

  const hideNotification = () => {
    setNotificationState({
      isVisible: false,
      message: '',
      type: 'info'
    });
  };

  return (
    <NotificationContext.Provider value={{ showNotification, hideNotification }}>
      {children}
      {notificationState.isVisible && (
        <div className={`notification notification-${notificationState.type}`}>
          <span className="notification-message">{notificationState.message}</span>
          <button className="notification-close" onClick={hideNotification}>×</button>
        </div>
      )}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;