/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, CheckCircle, Info, AlertTriangle, Truck, X } from 'lucide-react';
import { Order, OrderUpdate } from '../types';

interface NotificationContextProps {
  notifications: OrderUpdate[];
  addNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'shipping') => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  triggerOrderUpdates: (order: Order) => void;
  requestPermission: () => Promise<boolean>;
  permissionStatus: NotificationPermission;
}

const NotificationContext = createContext<NotificationContextProps | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<OrderUpdate[]>([]);
  const [toasts, setToasts] = useState<OrderUpdate[]>([]);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');

  // Check initial notification status
  useEffect(() => {
    if ('Notification' in window) {
      setPermissionStatus(Notification.permission);
    }
  }, []);

  const requestPermission = async (): Promise<boolean> => {
    if (!('Notification' in window)) return false;
    try {
      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);
      return permission === 'granted';
    } catch (e) {
      console.warn('Notification permission request failed', e);
      return false;
    }
  };

  const addNotification = (
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'shipping'
  ) => {
    const newUpdate: OrderUpdate = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      title,
      message,
      type,
    };

    setNotifications((prev) => [newUpdate, ...prev]);
    setToasts((prev) => [...prev, newUpdate]);

    // Send native browser notification if allowed
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body: message,
          icon: '/favicon.ico', // or any natural leaf icon representation
        });
      } catch (e) {
        console.warn('Could not fire native notification: ', e);
      }
    }

    // Auto dismiss toast after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newUpdate.id));
    }, 5000);
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  // Simulate push notification system for order tracking
  const triggerOrderUpdates = (order: Order) => {
    const orderNo = order.id.toUpperCase();
    const isService = order.items.some(item => !item.item.isPhysicalProduct);
    const isProduct = order.items.some(item => item.item.isPhysicalProduct);

    // 1. Instant update (Order Placed)
    addNotification(
      `Order ${orderNo} Placed!`,
      `Thank you ${order.customerName}! Your order of ₹${order.total} has been placed.`,
      'success'
    );

    // 2. After 6 seconds (Payment Verified & Order Confirmed)
    setTimeout(() => {
      addNotification(
        `Payment Secured & Verified`,
        `Transaction ID: TXN_${Math.floor(100000 + Math.random() * 900000)} is secure-verified.`,
        'success'
      );
    }, 6000);

    // 3. After 15 seconds (Clinic Confirmed or Package Prepared)
    setTimeout(() => {
      if (isService && isProduct) {
        addNotification(
          `Clinic Confirmed & Items Packaged`,
          `Your appointment on ${order.bookingDate} at ${order.bookingTime} is confirmed. Premium powder packs are packaged for shipping!`,
          'shipping'
        );
      } else if (isService) {
        addNotification(
          `Appointment Confirmed`,
          `Stylist is assigned for ${order.bookingDate} at ${order.bookingTime}. See you opposite Chodavaram Bus Stop!`,
          'info'
        );
      } else {
        addNotification(
          `Package Prepared for Dispatch`,
          `Your premium organic powder mixes are packed and ready to ship to ${order.shippingAddress}.`,
          'shipping'
        );
      }
    }, 15000);

    // 4. After 28 seconds (Shipped / In Transit or Completed)
    setTimeout(() => {
      if (isProduct) {
        addNotification(
          `Out for Delivery!`,
          `Our delivery partner is in transit to deliver your premium powder packs.`,
          'shipping'
        );
      } else {
        addNotification(
          `We are Ready for You!`,
          `Your customized hair treatment station is sterilized. Keep your phone handy!`,
          'info'
        );
      }
    }, 28000);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'shipping':
        return <Truck className="w-5 h-5 text-blue-500" />;
      default:
        return <Info className="w-5 h-5 text-emerald-600" />;
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        removeNotification,
        clearAll,
        triggerOrderUpdates,
        requestPermission,
        permissionStatus,
      }}
    >
      {children}

      {/* In-App Toast Container */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className="bg-white rounded-xl shadow-xl border border-emerald-50/70 p-4 flex gap-3 pointer-events-auto relative overflow-hidden"
              style={{ boxShadow: '0 10px 30px -10px rgba(6, 78, 59, 0.12)' }}
            >
              {/* Left Color Accent Accent */}
              <div
                className={`absolute top-0 left-0 w-1.5 h-full ${
                  toast.type === 'success'
                    ? 'bg-emerald-500'
                    : toast.type === 'warning'
                    ? 'bg-amber-500'
                    : toast.type === 'shipping'
                    ? 'bg-blue-500'
                    : 'bg-emerald-700'
                }`}
              />

              <div className="flex-shrink-0 mt-0.5">{getIcon(toast.type)}</div>
              <div className="flex-1 min-w-0 pr-4">
                <h4 className="text-sm font-semibold text-gray-900 leading-tight">
                  {toast.title}
                </h4>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  {toast.message}
                </p>
                <span className="text-[10px] font-mono text-gray-400 mt-2 block">
                  {toast.timestamp}
                </span>
              </div>
              <button
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors pointer-events-auto"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </NotificationContext.Provider>
  );
};
