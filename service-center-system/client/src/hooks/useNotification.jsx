// src/hooks/useNotification.js
import { useState, useCallback } from 'react';

export const useNotification = () => {
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((message, type = 'info', options = {}) => {
    const { duration = 4000, title } = options;
    setNotification({ 
      message, 
      type, 
      isConfirm: false,
      title,
      duration 
    });
  }, []);

  const hideNotification = useCallback(() => {
    setNotification(null);
  }, []);

  const showConfirm = useCallback((message, onConfirm, onCancel, options = {}) => {
    const { 
      type = 'warning', 
      title = "Confirmation Required",
      confirmText = "Confirm",
      cancelText = "Cancel"
    } = options;

    setNotification({
      message,
      type,
      isConfirm: true,
      title,
      confirmText,
      cancelText,
      onConfirm: onConfirm, // Store the actual function
      onCancel: onCancel    // Store the actual function
    });
  }, []);

  // Get the stored callbacks from notification
  const getConfirmHandler = useCallback(() => {
    return notification?.onConfirm || (() => {});
  }, [notification]);

  const getCancelHandler = useCallback(() => {
    return notification?.onCancel || (() => {});
  }, [notification]);

  return {
    notification,
    showNotification,
    hideNotification,
    showConfirm,
    getConfirmHandler,
    getCancelHandler
  };
};