import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  clearNotifications: () => void;
  unreadCount: number;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'info',
      title: 'Welcome to CityConnect',
      message: 'Start reporting issues to improve your community',
      timestamp: new Date(),
      read: false,
    },
    {
      id: '2',
      type: 'success',
      title: 'Issue Resolved',
      message: 'Your pothole report on Main St has been fixed',
      timestamp: new Date(Date.now() - 3600000),
      read: false,
    },
    {
      id: '3',
      type: 'warning',
      title: 'Professional Assigned',
      message: 'A qualified plumber has been assigned to your water leak issue',
      timestamp: new Date(Date.now() - 7200000),
      read: false,
    },
    {
      id: '4',
      type: 'success',
      title: 'Payment Processed',
      message: 'Blockchain payment of ₹500 has been processed for street light repair',
      timestamp: new Date(Date.now() - 10800000),
      read: true,
    },
    {
      id: '5',
      type: 'info',
      title: 'AI Analysis Complete',
      message: 'AI has analyzed your area and found 3 similar issues nearby',
      timestamp: new Date(Date.now() - 14400000),
      read: true,
    },
  ]);

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications,
      addNotification,
      markAsRead,
      clearNotifications,
      unreadCount,
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};