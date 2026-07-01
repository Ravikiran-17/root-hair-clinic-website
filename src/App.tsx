/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  ShoppingBag,
  Leaf,
  MapPin,
  Phone,
  MessageSquare,
  Clock,
  Sparkles,
  Star,
  Trash2,
  Calendar,
  Users,
  Check,
  Truck,
  Scissors,
  CheckCircle,
  Menu,
  X,
  Search,
  Filter,
  Eye,
  Info
} from 'lucide-react';

import { MenuItem, CartItem, Order } from './types';
import { GENTS_MENU_ITEMS, LADIES_MENU_ITEMS, ALL_MENU_ITEMS, CLINIC_LOCATION } from './data';
import { NotificationProvider, useNotifications } from './components/NotificationManager';
import { CheckoutModal } from './components/CheckoutModal';
import { ReviewsSection } from './components/ReviewsSection';
import { GoogleMapsCard } from './components/GoogleMapsCard';

function RootCareAppContent() {
  const { notifications, addNotification, triggerOrderUpdates, requestPermission, permissionStatus } = useNotifications();

  // Navigation and active tab
  const [activeTab, setActiveTab] = useState<'home' | 'gents' | 'ladies' | 'reviews' | 'track'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search & Filters for Menus
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('All');

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Active Order Tracking State
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [orderProgress, setOrderProgress] = useState(0); // 0: Placed, 1: Confirmed, 2: Dispatched, 3: Completed

  // Checkout modal
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Notifications panel toggle
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Unread notification badge count
  const [unreadCount, setUnreadCount] = useState(0);

  // Handle push notification permission popup state
  const [showPermissionBanner, setShowPermissionBanner] = useState(false);

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('root_care_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        setCart([]);
      }
    }

    // Load active order from localStorage
    const savedOrder = localStorage.getItem('root_care_active_order');
    if (savedOrder) {
      try {
        const order = JSON.parse(savedOrder);
        setActiveOrder(order);
        // Calculate dynamic mock progress based on order date
        const timeDiff = Date.now() - new Date(order.createdAt).getTime();
        if (timeDiff > 28000) setOrderProgress(3);
        else if (timeDiff > 15000) setOrderProgress(2);
        else if (timeDiff > 6000) setOrderProgress(1);
        else setOrderProgress(0);
      } catch (e) {
        setActiveOrder(null);
      }
    }

    // Check permission status for banner display
    if ('Notification' in window && Notification.permission === 'default') {
      const dismissed = localStorage.getItem('root_care_notif_banner_dismissed');
      if (!dismissed) {
        setShowPermissionBanner(true);
      }
    }
  }, []);

  // Update notification badge count
  useEffect(() => {
    setUnreadCount(notifications.length);
  }, [notifications]);

  // Save cart changes
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('root_care_cart', JSON.stringify(newCart));
  };

  // Simulate progress steps for active order tracking
  useEffect(() => {
    if (!activeOrder) return;

    const interval = setInterval(() => {
      const timeDiff = Date.now() - new Date(activeOrder.createdAt).getTime();
      let currentProgress = 0;
      if (timeDiff > 28000) {
        currentProgress = 3;
        clearInterval(interval);
      } else if (timeDiff > 15000) {
        currentProgress = 2;
      } else if (timeDiff > 6000) {
        currentProgress = 1;
      }

      setOrderProgress(currentProgress);

      // Save order status update
      const updatedOrder = {
        ...activeOrder,
        orderStatus: (currentProgress === 3 ? 'completed' : currentProgress === 2 ? 'dispatched' : currentProgress === 1 ? 'confirmed' : 'placed') as any
      };
      localStorage.setItem('root_care_active_order', JSON.stringify(updatedOrder));
    }, 2000);

    return () => clearInterval(interval);
  }, [activeOrder]);

  const handleRequestPermission = async () => {
    const granted = await requestPermission();
    setShowPermissionBanner(false);
    localStorage.setItem('root_care_notif_banner_dismissed', 'true');
    if (granted) {
      addNotification('Notifications Enabled!', 'You will now receive live push notifications for order/booking updates.', 'success');
    }
  };

  const dismissPermissionBanner = () => {
    setShowPermissionBanner(false);
    localStorage.setItem('root_care_notif_banner_dismissed', 'true');
  };

  // Cart operations
  const addToCart = (item: MenuItem) => {
    const existingIndex = cart.findIndex((c) => c.item.id === item.id);
    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      saveCart(updated);
    } else {
      const updated = [...cart, { item, quantity: 1 }];
      saveCart(updated);
    }
    // Mini feedback toast
    addNotification('Added to Bag', `"${item.name}" added successfully.`, 'info');
  };

  const updateQuantity = (itemId: string, diff: number) => {
    const updated = cart
      .map((c) => {
        if (c.item.id === itemId) {
          return { ...c, quantity: Math.max(1, c.quantity + diff) };
        }
        return c;
      })
      .filter((c) => c.quantity > 0);
    saveCart(updated);
  };

  const removeFromCart = (itemId: string) => {
    const item = cart.find((c) => c.item.id === itemId);
    const updated = cart.filter((c) => c.item.id !== itemId);
    saveCart(updated);
    if (item) {
      addNotification('Removed from Bag', `"${item.item.name}" has been removed.`, 'warning');
    }
  };

  const clearCart = () => {
    saveCart([]);
  };

  // Cart totals
  const subtotal = cart.reduce((acc, c) => acc + c.item.price * c.quantity, 0);
  const tax = subtotal * 0.18; // 18% GST standard
  const grandTotal = subtotal + tax;

  // Handle checkout completion
  const handlePaymentSuccess = (customerDetails: {
    name: string;
    phone: string;
    email: string;
    address?: string;
    bookingDate?: string;
    bookingTime?: string;
    method: 'card' | 'upi' | 'netbanking';
  }) => {
    const newOrder: Order = {
      id: 'RC-' + Math.floor(100000 + Math.random() * 900000),
      customerName: customerDetails.name,
      customerPhone: customerDetails.phone,
      customerEmail: customerDetails.email,
      shippingAddress: customerDetails.address,
      bookingDate: customerDetails.bookingDate,
      bookingTime: customerDetails.bookingTime,
      items: [...cart],
      subtotal,
      tax,
      total: grandTotal,
      paymentMethod: customerDetails.method,
      paymentStatus: 'completed',
      orderStatus: 'placed',
      createdAt: new Date().toISOString(),
    };

    // Save order & trigger notifications loop
    setActiveOrder(newOrder);
    setOrderProgress(0);
    localStorage.setItem('root_care_active_order', JSON.stringify(newOrder));
    triggerOrderUpdates(newOrder);

    // Clear cart & close modals
    clearCart();
    setIsCheckoutOpen(false);

    // Redirect to Order Tracking screen so they see the real updates!
    setTimeout(() => {
      setActiveTab('track');
    }, 500);
  };

  // Filter lists based on tab
  const getSubcategories = (gender: 'gents' | 'ladies') => {
    const items = gender === 'gents' ? GENTS_MENU_ITEMS : LADIES_MENU_ITEMS;
    const cats = new Set(items.map((i) => i.category));
    return ['All', ...Array.from(cats)];
  };

  const getFilteredItems = (gender: 'gents' | 'ladies') => {
    let items = gender === 'gents' ? GENTS_MENU_ITEMS : LADIES_MENU_ITEMS;

    if (selectedSubCategory !== 'All') {
      items = items.filter((i) => i.category === selectedSubCategory);
    }

    if (searchQuery.trim() !== '') {
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (i.ingredients && i.ingredients.some((ing) => ing.toLowerCase().includes(searchQuery.toLowerCase())))
      );
    }

    return items;
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col font-sans text-neutral-200 antialiased relative selection:bg-amber-500/30 selection:text-amber-200">
      
      {/* 1. Permission Banner */}
      <AnimatePresence>
        {showPermissionBanner && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="bg-neutral-900 text-neutral-200 py-3 px-4 text-xs font-medium relative z-50 border-b border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left"
          >
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400 animate-bounce flex-shrink-0" />
              <p className="text-neutral-300">
                Enable live push notifications to receive real-time hair clinic slot confirmations and product dispatch dispatches!
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRequestPermission}
                className="bg-amber-200 hover:bg-white text-neutral-950 font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer"
              >
                Enable Notifications
              </button>
              <button
                onClick={dismissPermissionBanner}
                className="bg-transparent hover:bg-white/10 text-neutral-400 hover:text-white px-2 py-1.5 rounded transition-colors"
              >
                Later
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Main Luxury Header */}
      <header className="sticky top-0 z-40 bg-neutral-900/80 backdrop-blur-md border-b border-neutral-800 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand Logo & Name (Reconstructed from Photo 1 layout) */}
          <button
            onClick={() => {
              setActiveTab('home');
              setSearchQuery('');
              setSelectedSubCategory('All');
            }}
            className="flex items-center gap-2.5 text-left focus:outline-none group"
            id="brand-logo-btn"
          >
            <div className="w-10 h-10 bg-amber-200 rounded-full flex items-center justify-center transition-transform group-hover:rotate-12 duration-300 shadow-md shadow-amber-500/10">
              <Leaf className="w-5 h-5 text-neutral-950 fill-current" />
            </div>
            <div>
              <span className="font-serif text-2xl tracking-tighter text-amber-200 uppercase block leading-none">
                Root Care
              </span>
              <span className="text-[10px] font-sans font-medium text-neutral-400 tracking-wider block mt-0.5 uppercase">
                Botanical Hair Clinic
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            <button
              onClick={() => { setActiveTab('home'); setSelectedSubCategory('All'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider ${
                activeTab === 'home' ? 'bg-amber-200 text-neutral-950 shadow-sm' : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
              }`}
            >
              Home Clinic
            </button>
            <button
              onClick={() => { setActiveTab('gents'); setSelectedSubCategory('All'); setSearchQuery(''); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider ${
                activeTab === 'gents' ? 'bg-amber-200 text-neutral-950 shadow-sm' : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
              }`}
              id="desktop-gents-menu-btn"
            >
              Gents treatments
            </button>
            <button
              onClick={() => { setActiveTab('ladies'); setSelectedSubCategory('All'); setSearchQuery(''); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider ${
                activeTab === 'ladies' ? 'bg-amber-200 text-neutral-950 shadow-sm' : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
              }`}
              id="desktop-ladies-menu-btn"
            >
              Ladies treatments
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider ${
                activeTab === 'reviews' ? 'bg-amber-200 text-neutral-950 shadow-sm' : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
              }`}
            >
              Reviews & Feedback
            </button>
            {activeOrder && (
              <button
                onClick={() => setActiveTab('track')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-1.5 ${
                  activeTab === 'track' ? 'bg-amber-200 text-neutral-950 shadow-sm' : 'text-amber-200 hover:bg-neutral-900 bg-amber-500/10'
                }`}
              >
                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping" />
                <span>Track Order</span>
              </button>
            )}
          </nav>

          {/* Interactive Actions (Cart, Notifications, Mobile Trigger) */}
          <div className="flex items-center gap-2">
            
            {/* Bell Notifications */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className={`p-2.5 rounded-full border border-neutral-800 transition-all ${
                  isNotificationsOpen ? 'bg-amber-200/10 border-amber-400 text-amber-200' : 'bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800'
                }`}
                aria-label="Toggle notifications"
                id="header-notifications-btn"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber-500 text-neutral-950 font-mono text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-neutral-950 animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Panel Overlay dropdown */}
              <AnimatePresence>
                {isNotificationsOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsNotificationsOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 bg-neutral-900 rounded-2xl shadow-xl border border-neutral-800 p-4 z-50 space-y-3"
                      style={{ boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.5)' }}
                    >
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                        <h4 className="font-sans font-bold text-sm text-amber-200 flex items-center gap-1.5">
                          <Bell className="w-4 h-4 text-amber-400" /> Push Notifications log
                        </h4>
                        <span className="text-[10px] font-mono text-neutral-500">Live feed</span>
                      </div>

                      <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                        {notifications.length === 0 ? (
                          <div className="text-center py-8 text-neutral-500 text-xs italic">
                            No notifications received yet.<br />Submit a checkout to start!
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <div key={notif.id} className="p-2.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 transition-colors border border-neutral-800 text-left relative group">
                              <span className="absolute top-1 right-2 text-[9px] text-neutral-500 font-mono">{notif.timestamp}</span>
                              <h5 className="font-semibold text-xs text-amber-200 pr-8">{notif.title}</h5>
                              <p className="text-[11px] text-neutral-400 mt-0.5 leading-relaxed">{notif.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Shopping Bag Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="p-2.5 bg-amber-200 hover:bg-white text-neutral-950 rounded-full transition-all flex items-center justify-center relative shadow-md shadow-amber-500/10 cursor-pointer"
              id="header-cart-btn"
            >
              <ShoppingBag className="w-5 h-5 text-neutral-950" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-neutral-950 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-neutral-950 animate-bounce">
                  {cart.reduce((sum, c) => sum + c.quantity, 0)}
                </span>
              )}
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
              aria-label="Toggle navigation menu"
              id="mobile-nav-toggle-btn"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden bg-neutral-900 border-t border-neutral-800 overflow-hidden"
            >
              <div className="px-4 pt-2 pb-6 space-y-1 text-center">
                <button
                  onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); setSelectedSubCategory('All'); }}
                  className={`w-full py-2.5 rounded-xl text-sm font-bold block uppercase tracking-wider ${
                    activeTab === 'home' ? 'bg-amber-200 text-neutral-950' : 'text-neutral-400 hover:bg-neutral-800'
                  }`}
                >
                  Home Clinic
                </button>
                <button
                  onClick={() => { setActiveTab('gents'); setMobileMenuOpen(false); setSelectedSubCategory('All'); setSearchQuery(''); }}
                  className={`w-full py-2.5 rounded-xl text-sm font-bold block uppercase tracking-wider ${
                    activeTab === 'gents' ? 'bg-amber-200 text-neutral-950' : 'text-neutral-400 hover:bg-neutral-800'
                  }`}
                  id="mobile-gents-menu-btn"
                >
                  Gents treatments
                </button>
                <button
                  onClick={() => { setActiveTab('ladies'); setMobileMenuOpen(false); setSelectedSubCategory('All'); setSearchQuery(''); }}
                  className={`w-full py-2.5 rounded-xl text-sm font-bold block uppercase tracking-wider ${
                    activeTab === 'ladies' ? 'bg-amber-200 text-neutral-950' : 'text-neutral-400 hover:bg-neutral-800'
                  }`}
                  id="mobile-ladies-menu-btn"
                >
                  Ladies treatments
                </button>
                <button
                  onClick={() => { setActiveTab('reviews'); setMobileMenuOpen(false); }}
                  className={`w-full py-2.5 rounded-xl text-sm font-bold block uppercase tracking-wider ${
                    activeTab === 'reviews' ? 'bg-amber-200 text-neutral-950' : 'text-neutral-400 hover:bg-neutral-800'
                  }`}
                >
                  Reviews & Feedback
                </button>
                {activeOrder && (
                  <button
                    onClick={() => { setActiveTab('track'); setMobileMenuOpen(false); }}
                    className={`w-full py-2.5 rounded-xl text-sm font-bold block uppercase tracking-wider bg-neutral-800 text-amber-200 ${
                      activeTab === 'track' ? 'bg-amber-200 text-neutral-950' : ''
                    }`}
                  >
                    Track Live Order
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 3. Main Content Stage */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <AnimatePresence mode="wait">
          
          {/* HOME VIEW: Reconstructing Photo 1 */}
          {activeTab === 'home' && (
            <motion.div
              key="home-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-12"
            >
              {/* Photo 1 Framed Container reconstruction */}
              <div className="bg-neutral-900/40 backdrop-blur-md border border-neutral-800 rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-2xl max-w-4xl mx-auto">
                {/* Botanical leaf decorations inside corners representing flyer borders */}
                <div className="absolute top-4 left-4 text-amber-500/10 pointer-events-none select-none hidden sm:block">
                  <Leaf className="w-16 h-16 rotate-180" />
                </div>
                <div className="absolute top-4 right-4 text-amber-500/10 pointer-events-none select-none hidden sm:block">
                  <Leaf className="w-16 h-16 -rotate-90" />
                </div>

                <div className="text-center max-w-2xl mx-auto space-y-6 relative z-10">
                  
                  {/* Botanical Leaf Emblem */}
                  <div className="flex justify-center">
                    <div className="w-16 h-16 bg-neutral-950 border border-neutral-800 rounded-full flex items-center justify-center">
                      <Leaf className="w-8 h-8 text-amber-200 fill-current" />
                    </div>
                  </div>

                  {/* ROOT CARE HEADER */}
                  <div className="space-y-1.5">
                    <h1 className="font-heading font-extrabold text-4xl sm:text-5xl text-amber-200 tracking-wider uppercase">
                      Root Care
                    </h1>
                    <p className="font-sans italic font-medium text-neutral-400 text-sm sm:text-base tracking-wide">
                      &ldquo;Confidence begins with healthy hair.&rdquo;
                    </p>
                  </div>

                  {/* Divider line */}
                  <div className="w-24 h-0.5 bg-neutral-800 mx-auto" />

                  {/* OUR SERVICES PANEL (From Photo 1 layout) */}
                  <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-6 sm:p-8 space-y-5 text-left max-w-lg mx-auto shadow-sm">
                    <h2 className="font-heading font-bold text-center text-amber-200 text-lg uppercase tracking-widest border-b border-neutral-800 pb-2.5">
                      Our Services
                    </h2>
                    
                    <ul className="grid grid-cols-1 gap-3.5 pl-2">
                      {[
                        'Natural Coloring',
                        'Anti Dandruff',
                        'Reduce Hair Fall',
                        'All Your Hair Problems'
                      ].map((service, idx) => (
                        <li key={idx} className="flex items-center gap-3 text-sm sm:text-base text-neutral-200 font-medium">
                          <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
                          <span>{service}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Unisex Description & Info */}
                  <div className="space-y-2">
                    <h3 className="font-heading font-extrabold text-lg sm:text-xl text-amber-100 tracking-wide">
                      Unisex Hair Care Services
                    </h3>
                    <p className="text-xs text-neutral-400 font-medium tracking-wide">
                      Only natural, chemical-free, ayurvedic extracts customized for both Gents & Ladies.
                    </p>
                  </div>

                  {/* Contact info from flyer */}
                  <div className="bg-neutral-950 rounded-xl py-3 px-4 text-center max-w-sm mx-auto border border-neutral-800 text-xs text-neutral-300 font-semibold space-y-1">
                    <p className="flex items-center justify-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-amber-400" />
                      <span>Phone: +{CLINIC_LOCATION.phone}</span>
                    </p>
                  </div>

                  {/* Footer message from photo 1 */}
                  <p className="text-neutral-950 font-bold text-sm tracking-wider uppercase bg-amber-200 py-2 px-6 rounded-full inline-block border border-transparent hover:bg-white transition-all">
                    &ldquo;Only solution for all your hair problems&rdquo;
                  </p>
                </div>
              </div>

              {/* Launcher widgets for Gents and Ladies Treatment menus */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
                {/* Gents widget */}
                <motion.button
                  whileHover={{ y: -4, boxShadow: '0 15px 30px -10px rgba(0, 0, 0, 0.4)' }}
                  onClick={() => { setActiveTab('gents'); setSelectedSubCategory('All'); setSearchQuery(''); }}
                  className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 text-left space-y-4 focus:outline-none cursor-pointer group"
                  id="home-gents-card-launcher"
                >
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 bg-neutral-950 rounded-full flex items-center justify-center text-amber-200 group-hover:bg-amber-200 group-hover:text-neutral-950 transition-colors duration-300">
                      <Scissors className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold text-amber-200 bg-neutral-950 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Photo 2 Menu
                    </span>
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-lg text-amber-200 group-hover:text-amber-100 transition-colors">
                      Gents Treatment Board
                    </h4>
                    <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                      Anti-Dandruff, Hair Fall Control, Deep Nourishing Spa, Scalp Massages, and Premium Powder Packs custom-made for Men.
                    </p>
                  </div>
                  <span className="text-xs font-bold text-amber-200 flex items-center gap-1 pt-1">
                    Explore Gents Menu &rarr;
                  </span>
                </motion.button>

                {/* Ladies widget */}
                <motion.button
                  whileHover={{ y: -4, boxShadow: '0 15px 30px -10px rgba(0, 0, 0, 0.4)' }}
                  onClick={() => { setActiveTab('ladies'); setSelectedSubCategory('All'); setSearchQuery(''); }}
                  className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 text-left space-y-4 focus:outline-none cursor-pointer group"
                  id="home-ladies-card-launcher"
                >
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 bg-neutral-950 rounded-full flex items-center justify-center text-amber-200 group-hover:bg-amber-200 group-hover:text-neutral-950 transition-colors duration-300">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold text-amber-200 bg-neutral-950 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Photo 3 Menu
                    </span>
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-lg text-amber-200 group-hover:text-amber-100 transition-colors">
                      Ladies Treatment Board
                    </h4>
                    <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                      Luxe Botanical Spas, Hot Sesame Castor Oil therapy, Herbal Hair Wash with Shikakai and organic colors for Women.
                    </p>
                  </div>
                  <span className="text-xs font-bold text-amber-200 flex items-center gap-1 pt-1">
                    Explore Ladies Menu &rarr;
                  </span>
                </motion.button>
              </div>

              {/* 100% Real Google Maps Embed and Address Location card */}
              <div className="max-w-4xl mx-auto space-y-4">
                <div className="text-center sm:text-left">
                  <h3 className="font-heading font-bold text-xl text-amber-200">
                    Clinic Geographic Location
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Conveniently located in Anakapalle. Find driving instructions, timings, and landmarks.
                  </p>
                </div>
                <GoogleMapsCard />
              </div>

              {/* Short reviews highlights */}
              <div className="max-w-4xl mx-auto bg-neutral-900/50 p-6 rounded-2xl border border-neutral-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h4 className="font-heading font-bold text-base text-amber-200">
                    Trusted By Over 500+ Clients
                  </h4>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Our verified users rate us 4.9 stars out of 5 for natural coloring & hair fall control.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className="bg-neutral-950 hover:bg-amber-200 hover:text-neutral-950 text-amber-200 text-xs font-bold py-2.5 px-5 rounded-xl border border-neutral-800 transition-colors cursor-pointer"
                >
                  Read & Write Reviews &rarr;
                </button>
              </div>

            </motion.div>
          )}

          {/* GENTS MENU VIEW: Reconstructing Photo 2 */}
          {activeTab === 'gents' && (
            <motion.div
              key="gents-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              {/* Flyer Board Header */}
              <div className="text-center max-w-xl mx-auto space-y-3">
                <div className="flex justify-center">
                  <div className="w-12 h-12 bg-neutral-900 rounded-full flex items-center justify-center text-amber-200">
                    <Scissors className="w-5 h-5" />
                  </div>
                </div>
                <h2 className="font-heading font-black text-2xl text-amber-200 sm:text-3xl tracking-wide uppercase">
                  Root Care Gents Menu
                </h2>
                <p className="text-xs text-neutral-400">
                  Chemical-free botanical formulas customized for men&apos;s scalp architecture. Tap on any treatment to book or purchase.
                </p>

                {/* Subcategory Filter Buttons */}
                <div className="flex flex-wrap gap-1.5 justify-center pt-3">
                  {getSubcategories('gents').map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedSubCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                        selectedSubCategory === cat
                          ? 'bg-amber-200 text-neutral-950 border-amber-200 shadow-xs'
                          : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 border-neutral-800'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Search Bar */}
                <div className="relative max-w-md mx-auto pt-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Search anti-dandruff, powder mix, neem..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs bg-neutral-900 text-neutral-200"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-neutral-200"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Treatment Grid List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {getFilteredItems('gents').length === 0 ? (
                  <div className="col-span-full text-center py-12 bg-neutral-900 rounded-2xl border border-neutral-800 italic text-neutral-400 text-xs">
                    No hair treatments or packages match your query. Try searching for &quot;detox&quot; or &quot;booster&quot;.
                  </div>
                ) : (
                  getFilteredItems('gents').map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      whileHover={{ y: -3, boxShadow: '0 10px 25px -10px rgba(0,0,0,0.4)' }}
                      className="bg-neutral-900 rounded-2xl border border-neutral-800 hover:border-neutral-700 p-5 flex flex-col justify-between relative overflow-hidden shadow-xs"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-200 bg-neutral-950 px-2 py-0.5 rounded-full">
                            {item.category}
                          </span>
                          {item.isPhysicalProduct ? (
                            <span className="text-[9px] font-semibold text-blue-400 bg-blue-950 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                              <Truck className="w-2.5 h-2.5" /> Product
                            </span>
                          ) : (
                            <span className="text-[9px] font-semibold text-amber-200 bg-neutral-950 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                              <Scissors className="w-2.5 h-2.5" /> In-Clinic
                            </span>
                          )}
                        </div>

                        <div>
                          <h4 className="font-heading font-bold text-amber-100 text-base">
                            {item.name}
                          </h4>
                          {item.duration && (
                            <span className="text-[10px] font-medium text-neutral-400 font-mono flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3 text-amber-200" /> {item.duration} Duration
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-neutral-300 leading-relaxed line-clamp-3">
                          {item.description}
                        </p>

                        {item.ingredients && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {item.ingredients.map((ing, i) => (
                              <span key={i} className="text-[9px] bg-neutral-950 text-neutral-400 px-2 py-0.5 rounded-sm border border-neutral-800/50">
                                {ing}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center pt-4 border-t border-neutral-850 mt-4">
                        <div>
                          <span className="text-[10px] text-neutral-500 block font-semibold">PRICE</span>
                          <span className="font-heading font-black text-lg text-amber-200">
                            ₹ {item.price}
                          </span>
                        </div>

                        <button
                          onClick={() => addToCart(item)}
                          className="px-4 py-2 bg-amber-200 hover:bg-white text-neutral-950 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>{item.isPhysicalProduct ? 'Buy Pack' : 'Book Session'}</span>
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {/* LADIES MENU VIEW: Reconstructing Photo 3 */}
          {activeTab === 'ladies' && (
            <motion.div
              key="ladies-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              {/* Flyer Board Header */}
              <div className="text-center max-w-xl mx-auto space-y-3">
                <div className="flex justify-center">
                  <div className="w-12 h-12 bg-neutral-900 rounded-full flex items-center justify-center text-amber-200">
                    <Sparkles className="w-5 h-5" />
                  </div>
                </div>
                <h2 className="font-heading font-black text-2xl text-amber-200 sm:text-3xl tracking-wide uppercase">
                  Root Care Ladies Menu
                </h2>
                <p className="text-xs text-neutral-400">
                  Premium herbal hair spa, organic colors, and intensive re-hydrating wash schedules customized for ladies.
                </p>

                {/* Subcategory Filter Buttons */}
                <div className="flex flex-wrap gap-1.5 justify-center pt-3">
                  {getSubcategories('ladies').map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedSubCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                        selectedSubCategory === cat
                          ? 'bg-amber-200 text-neutral-950 border-amber-200 shadow-xs'
                          : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 border-neutral-800'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Search Bar */}
                <div className="relative max-w-md mx-auto pt-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Search reetha, shikakai, deep spa..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs bg-neutral-900 text-neutral-200"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-neutral-200"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Treatment Grid List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {getFilteredItems('ladies').length === 0 ? (
                  <div className="col-span-full text-center py-12 bg-neutral-900 rounded-2xl border border-neutral-800 italic text-neutral-400 text-xs">
                    No hair treatments or washes match your query. Try searching for &quot;wash&quot; or &quot;conditioning&quot;.
                  </div>
                ) : (
                  getFilteredItems('ladies').map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      whileHover={{ y: -3, boxShadow: '0 10px 25px -10px rgba(0,0,0,0.4)' }}
                      className="bg-neutral-900 rounded-2xl border border-neutral-800 hover:border-neutral-700 p-5 flex flex-col justify-between relative overflow-hidden shadow-xs"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-200 bg-neutral-950 px-2 py-0.5 rounded-full">
                            {item.category}
                          </span>
                          <span className="text-[9px] font-semibold text-amber-200 bg-neutral-950 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                            <Scissors className="w-2.5 h-2.5" /> In-Clinic
                          </span>
                        </div>

                        <div>
                          <h4 className="font-heading font-bold text-amber-100 text-base">
                            {item.name}
                          </h4>
                          {item.duration && (
                            <span className="text-[10px] font-medium text-neutral-400 font-mono flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3 text-amber-200" /> {item.duration} Duration
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-neutral-300 leading-relaxed line-clamp-3">
                          {item.description}
                        </p>

                        {item.ingredients && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {item.ingredients.map((ing, i) => (
                              <span key={i} className="text-[9px] bg-neutral-950 text-neutral-400 px-2 py-0.5 rounded-sm border border-neutral-800/50">
                                {ing}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center pt-4 border-t border-neutral-850 mt-4">
                        <div>
                          <span className="text-[10px] text-neutral-500 block font-semibold">PRICE</span>
                          <span className="font-heading font-black text-lg text-amber-200">
                            ₹ {item.price}
                          </span>
                        </div>

                        <button
                          onClick={() => addToCart(item)}
                          className="px-4 py-2 bg-amber-200 hover:bg-white text-neutral-950 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Book Session</span>
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {/* REVIEWS VIEW */}
          {activeTab === 'reviews' && (
            <motion.div
              key="reviews-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <ReviewsSection items={ALL_MENU_ITEMS} />
            </motion.div>
          )}

          {/* TRACK ORDER VIEW */}
          {activeTab === 'track' && activeOrder && (
            <motion.div
              key="track-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="text-center space-y-2 mb-4">
                <h3 className="font-heading font-bold text-2xl text-amber-200">
                  Live Treatment & Delivery Tracking
                </h3>
                <p className="text-xs text-neutral-400">
                  Real-time status updates powered by our simulated instant push notification node.
                </p>
              </div>

              {/* Status Stepper Graphic Card */}
              <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl shadow-lg space-y-8">
                
                {/* ID Header */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-3 border-b border-neutral-800 pb-4">
                  <div>
                    <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">TRACKING ID</span>
                    <h4 className="font-mono font-bold text-base text-neutral-300">{activeOrder.id}</h4>
                  </div>
                  <span className="text-[11px] font-medium text-amber-200 bg-neutral-950 px-2.5 py-1 rounded-full border border-neutral-800">
                    🔄 Auto-Refreshing Live
                  </span>
                </div>

                {/* Progress Visual Stepper */}
                <div className="relative flex justify-between items-center max-w-md mx-auto">
                  {/* Connection Line */}
                  <div className="absolute top-[18px] left-[15px] right-[15px] h-1 bg-neutral-850 -z-0">
                    <div
                      className="bg-amber-400 h-full transition-all duration-1000"
                      style={{ width: `${(orderProgress / 3) * 100}%` }}
                    />
                  </div>

                  {/* Steps */}
                  {[
                    { label: 'Placed', icon: Check },
                    { label: 'Confirmed', icon: CheckCircle },
                    { label: 'Dispatched', icon: Truck },
                    { label: 'Ready', icon: Sparkles }
                  ].map((step, idx) => {
                    const isPassed = idx <= orderProgress;
                    const isCurrent = idx === orderProgress;
                    const StepIcon = step.icon;

                    return (
                      <div key={idx} className="flex flex-col items-center relative z-10 space-y-2">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                            isPassed
                              ? 'bg-amber-200 text-neutral-950 border-amber-200 shadow-md shadow-amber-500/15'
                              : 'bg-neutral-950 text-neutral-500 border-neutral-800'
                          } ${isCurrent ? 'ring-4 ring-amber-500/10 scale-105' : ''}`}
                        >
                          <StepIcon className="w-4 h-4" />
                        </div>
                        <span className={`text-[10px] font-bold tracking-wide uppercase ${isPassed ? 'text-amber-200' : 'text-neutral-500'}`}>
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Tracking descriptions depending on progress */}
                <div className="bg-neutral-950 border border-neutral-850 p-4 rounded-xl text-center">
                  <p className="text-xs text-neutral-300">
                    {orderProgress === 0 && 'We have received your request! Awaiting bank confirmation and local operator schedule assignment.'}
                    {orderProgress === 1 && 'Secure payment approved! Your therapist slot is assigned, and your premium natural powder packs are locked.'}
                    {orderProgress === 2 && 'Your booking details have been registered on the server, and products are packed and shipped! Check your notifications list.'}
                    {orderProgress === 3 && 'Order completed successfully! Visit us opposite Chodavaram Bus Stop, Anakapalle, or check your doorstep for packages.'}
                  </p>
                </div>
              </div>

              {/* Receipt / Details Container */}
              <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl shadow-sm space-y-4 text-xs">
                <h4 className="font-heading font-bold text-amber-200 uppercase tracking-wider text-sm border-b border-neutral-800 pb-2">
                  Booking Receipt Summary
                </h4>

                <div className="space-y-2 text-neutral-300">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Client Name:</span>
                    <span className="font-semibold text-neutral-200">{activeOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Phone Number:</span>
                    <span className="font-mono text-neutral-200">{activeOrder.customerPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Email Address:</span>
                    <span className="text-neutral-200">{activeOrder.customerEmail}</span>
                  </div>
                  {activeOrder.bookingDate && (
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Appointment Slot:</span>
                      <span className="font-bold text-amber-200 bg-neutral-950 px-2 py-0.5 rounded border border-neutral-800">
                        {activeOrder.bookingDate} at {activeOrder.bookingTime}
                      </span>
                    </div>
                  )}
                  {activeOrder.shippingAddress && (
                    <div className="flex flex-col pt-1 space-y-0.5">
                      <span className="text-neutral-500">Delivery Address:</span>
                      <span className="text-neutral-200 font-medium bg-neutral-950 p-2 rounded border border-neutral-800 mt-0.5 leading-relaxed">
                        {activeOrder.shippingAddress}
                      </span>
                    </div>
                  )}
                </div>

                {/* Items */}
                <div className="border-t border-neutral-850 pt-3 space-y-1.5">
                  <p className="font-bold text-amber-200 uppercase tracking-wide text-[10px]">Purchased Treatments/Packs</p>
                  {activeOrder.items.map((cartItem, idx) => (
                    <div key={idx} className="flex justify-between text-neutral-300">
                      <span>{cartItem.item.name} <span className="text-neutral-500 font-mono">(x{cartItem.quantity})</span></span>
                      <span>₹ {(cartItem.item.price * cartItem.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Payment Breakdown */}
                <div className="border-t border-neutral-850 pt-3 space-y-1">
                  <div className="flex justify-between text-neutral-400">
                    <span>Subtotal</span>
                    <span>₹ {activeOrder.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>GST (18%)</span>
                    <span>₹ {activeOrder.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-amber-200 border-t border-dashed border-neutral-800 pt-1.5 mt-1.5">
                    <span>Total Paid</span>
                    <span>₹ {activeOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Maps quick direction */}
                <div className="pt-2">
                  <a
                    href={CLINIC_LOCATION.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1 bg-neutral-950 hover:bg-neutral-850 text-amber-200 py-2.5 rounded-xl border border-neutral-800 font-bold transition-all text-xs cursor-pointer"
                  >
                    <span>Click for Directions on Google Maps</span>
                    <MapPin className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* 4. Luxury Footer */}
      <footer className="bg-neutral-950 text-neutral-400 border-t border-neutral-800 py-12 px-4 sm:px-6 lg:px-8 mt-12 shrink-0">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Leaf className="w-6 h-6 text-amber-200 fill-current" />
              <span className="font-serif text-xl text-amber-200 uppercase tracking-tight">
                Root Care
              </span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
              We provide fully chemical-free, botanical hair treatments, natural coloring, and luxurious spa therapies to revive hair root structures and clear dandruff.
            </p>
            <p className="text-[10px] text-neutral-500 font-mono">
              © 2026 Root Care Unisex Clinic, Anakapalle.
            </p>
          </div>

          {/* Col 2: Timings & Location */}
          <div className="space-y-3 text-xs text-neutral-300">
            <h4 className="font-heading font-bold text-sm text-amber-200 uppercase tracking-wider">
              Timings & Directions
            </h4>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>Street Opp. Chodavaram Bus Stop, Beside Head Post Office, Woodpeta, ANAKAPALLE.</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>Open Daily: 9:00 AM – 8:00 PM</span>
            </p>
          </div>

          {/* Col 3: Direct Actions & Support */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-sm text-amber-200 uppercase tracking-wider">
              Quick Support Helpdesk
            </h4>
            <div className="flex flex-col gap-2">
              <a
                href={`tel:${CLINIC_LOCATION.phone}`}
                className="inline-flex items-center gap-2 text-xs text-neutral-300 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-amber-400" />
                <span>Call Us: +{CLINIC_LOCATION.phone}</span>
              </a>
              <a
                href={`https://wa.me/${CLINIC_LOCATION.whatsapp}?text=Hi%20Root%20Care,%20I'm%20interested%20in%20your%20hair%20care%20services!`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs text-[#25D366] hover:text-[#20ba5a] transition-colors font-bold"
              >
                <MessageSquare className="w-4 h-4 text-[#25D366] fill-current" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
            <div className="pt-2 flex gap-2">
              <button
                onClick={() => { setActiveTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="text-[10px] text-neutral-400 hover:text-white hover:underline cursor-pointer"
              >
                Home
              </button>
              <span className="text-neutral-800">|</span>
              <button
                onClick={() => { setActiveTab('gents'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="text-[10px] text-neutral-400 hover:text-white hover:underline cursor-pointer"
              >
                Gents
              </button>
              <span className="text-neutral-800">|</span>
              <button
                onClick={() => { setActiveTab('ladies'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="text-[10px] text-neutral-400 hover:text-white hover:underline cursor-pointer"
              >
                Ladies
              </button>
            </div>
          </div>

        </div>
      </footer>

      {/* 5. Floating Quick WhatsApp Support Trigger */}
      <div className="fixed bottom-6 left-6 z-40 group">
        <a
          href={`https://wa.me/${CLINIC_LOCATION.whatsapp}?text=Hi%20Root%20Care,%20I'm%20interested%20in%20your%20hair%20care%20services!`}
          target="_blank"
          rel="noreferrer"
          className="w-12 h-12 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all relative"
          aria-label="Chat with us on WhatsApp"
          id="floating-whatsapp-btn"
        >
          {/* Pulsing indicator */}
          <span className="absolute inset-0 rounded-full bg-[#25D366]/40 animate-ping group-hover:hidden" />
          <MessageSquare className="w-6 h-6 fill-current text-white" />
          
          {/* Tooltip Label */}
          <span className="absolute left-14 top-1/2 -translate-y-1/2 bg-neutral-900 text-neutral-200 border border-neutral-800 font-sans text-xs font-bold py-1.5 px-3 rounded-lg shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            💬 WhatsApp Chat
          </span>
        </a>
      </div>

      {/* 6. Shopping Bag / Drawer Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50" onClick={() => setIsCartOpen(false)} />
            
            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed right-0 top-0 bottom-0 max-w-md w-full bg-neutral-950 z-50 shadow-2xl border-l border-neutral-800 flex flex-col justify-between"
              id="shopping-cart-drawer"
            >
              {/* Drawer Header */}
              <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-200">
                  <ShoppingBag className="w-5 h-5 text-amber-200" />
                  <h3 className="font-heading font-bold text-base">Your Booking Bag</h3>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 rounded-full hover:bg-neutral-900 text-neutral-400 hover:text-neutral-200 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Items List */}
              <div className="flex-grow overflow-y-auto p-6 space-y-4 custom-scrollbar">
                {cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
                    <div className="w-16 h-16 bg-neutral-900 rounded-full flex items-center justify-center text-amber-200">
                      <ShoppingBag className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="font-bold text-amber-200">Your bag is empty</p>
                      <p className="text-xs text-neutral-400 mt-1">Add organic treatments or home powder packs to get started!</p>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => { setActiveTab('gents'); setIsCartOpen(false); }}
                        className="bg-neutral-900 text-amber-200 text-xs font-bold py-1.5 px-3 rounded-lg border border-neutral-800 hover:bg-neutral-850 transition-all cursor-pointer"
                      >
                        Gents
                      </button>
                      <button
                        onClick={() => { setActiveTab('ladies'); setIsCartOpen(false); }}
                        className="bg-neutral-900 text-amber-200 text-xs font-bold py-1.5 px-3 rounded-lg border border-neutral-800 hover:bg-neutral-850 transition-all cursor-pointer"
                      >
                        Ladies
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="bg-neutral-900 p-3 rounded-xl border border-neutral-800 flex gap-2 items-start text-xs text-neutral-300 animate-fade-in">
                      <Info className="w-4 h-4 text-amber-200 flex-shrink-0 mt-0.5" />
                      <p className="leading-relaxed">
                        You can book clinic treatments and buy premium hair mixes in a single checkout. We will schedule appointments and package items for delivery simultaneously!
                      </p>
                    </div>

                    <div className="space-y-3.5">
                      {cart.map((cartItem) => (
                        <div
                          key={cartItem.item.id}
                          className="flex gap-3 pb-3.5 border-b border-neutral-900 items-start justify-between"
                        >
                          <div className="flex-1 min-w-0">
                            <span className="text-[9px] font-bold text-amber-200 bg-neutral-900 px-1.5 py-0.5 rounded uppercase tracking-wider">
                              {cartItem.item.gender === 'gents' ? 'Gents' : 'Ladies'} Menu
                            </span>
                            <h4 className="font-sans font-bold text-xs text-neutral-100 mt-1 truncate">
                              {cartItem.item.name}
                            </h4>
                            <span className="text-[11px] font-semibold text-amber-200 block mt-0.5">
                              ₹ {cartItem.item.price} each
                            </span>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <button
                              onClick={() => removeFromCart(cartItem.item.id)}
                              className="text-neutral-500 hover:text-red-400 transition-colors cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                            <div className="flex items-center border border-neutral-850 rounded-lg overflow-hidden bg-neutral-900">
                              <button
                                onClick={() => updateQuantity(cartItem.item.id, -1)}
                                className="px-2 py-0.5 bg-neutral-950 text-neutral-400 hover:bg-neutral-900 text-xs font-bold border-r border-neutral-850 cursor-pointer"
                              >
                                -
                              </button>
                              <span className="px-3 py-0.5 text-xs font-bold text-neutral-200 bg-neutral-900 min-w-8 text-center">
                                {cartItem.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(cartItem.item.id, 1)}
                                className="px-2 py-0.5 bg-neutral-950 text-neutral-400 hover:bg-neutral-900 text-xs font-bold border-l border-neutral-850 cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Drawer Footer summary */}
              {cart.length > 0 && (
                <div className="p-6 bg-neutral-900 border-t border-neutral-800 space-y-4">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-neutral-400">
                      <span>Subtotal</span>
                      <span>₹ {subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-neutral-400">
                      <span>GST Tax (18%)</span>
                      <span>₹ {tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-amber-200 font-bold text-sm border-t border-dashed border-neutral-800 pt-2.5 mt-1.5">
                      <span>Grand Total</span>
                      <span>₹ {grandTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckoutOpen(true);
                    }}
                    className="w-full py-3 bg-amber-200 hover:bg-white text-neutral-950 text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Secure Checkout</span>
                    <span>&rarr;</span>
                  </button>
                </div>
              )}

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 7. Checkout Payment Gateway Modal wrapper */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            cartItems={cart}
            subtotal={subtotal}
            tax={tax}
            total={grandTotal}
            onPaymentSuccess={handlePaymentSuccess}
          />
        )}
      </AnimatePresence>

    </div>
  );
}

export default function App() {
  return (
    <NotificationProvider>
      <RootCareAppContent />
    </NotificationProvider>
  );
}
