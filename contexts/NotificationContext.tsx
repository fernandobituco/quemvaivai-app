import React, {
    createContext,
    useCallback,
    useContext,
    useState,
} from 'react';

import NotificationSnackbar, {
    NotificationSeverity,
} from '@/components/NotificationSnackbar';

type Notification = {
  message: string;
  severity: NotificationSeverity;
};

type NotificationContextType = {
  showNotification: (
    message: string,
    severity?: NotificationSeverity
  ) => void;
};

const NotificationContext =
  createContext<NotificationContextType | undefined>(
    undefined
  );

export const NotificationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [notification, setNotification] =
    useState<Notification | null>(null);

  const showNotification = useCallback(
    (
      message: string,
      severity: NotificationSeverity = 'error'
    ) => {
      setNotification({
        message,
        severity,
      });
    },
    []
  );

  const clearNotification = useCallback(() => {
    setNotification(null);
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        showNotification,
      }}
    >
      {children}

      <NotificationSnackbar
        open={!!notification}
        message={notification?.message}
        severity={notification?.severity}
        onClose={clearNotification}
        duration={10000}
      />
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      'useNotification deve ser usado dentro de NotificationProvider'
    );
  }

  return context;
};