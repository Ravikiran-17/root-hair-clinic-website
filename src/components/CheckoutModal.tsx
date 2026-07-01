/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, CreditCard, QrCode, Building, Lock, CheckCircle } from 'lucide-react';
import { CartItem } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  onPaymentSuccess: (details: {
    name: string;
    phone: string;
    email: string;
    address?: string;
    bookingDate?: string;
    bookingTime?: string;
    method: 'card' | 'upi' | 'netbanking';
  }) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  subtotal,
  tax,
  total,
  onPaymentSuccess,
}) => {
  const [step, setStep] = useState<'info' | 'payment' | 'authenticating' | 'success'>('info');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking'>('upi');

  // Customer details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');

  // Card details
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [cardName, setCardName] = useState('');

  // UPI details
  const [upiId, setUpiId] = useState('');

  // Net banking details
  const [selectedBank, setSelectedBank] = useState('');

  // Errors and Loading
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [authStatusText, setAuthStatusText] = useState('Initiating secure connection...');
  const [authPercentage, setAuthPercentage] = useState(0);

  // Check types of items in cart
  const hasServices = cartItems.some(i => !i.item.isPhysicalProduct);
  const hasPhysicalProducts = cartItems.some(i => i.item.isPhysicalProduct);

  // Detect card type
  const getCardType = (num: string) => {
    const cleanNum = num.replace(/\s+/g, '');
    if (cleanNum.startsWith('4')) return 'Visa';
    if (cleanNum.startsWith('5')) return 'Mastercard';
    if (cleanNum.startsWith('6')) return 'RuPay';
    return 'Unknown';
  };

  // Card number input formatter
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formattedValue);
  };

  // Card expiry input formatter
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    setCardExpiry(value);
  };

  // Validate Step 1
  const validateInfo = () => {
    const newErrors: { [key: string]: string } = {};
    if (!customerName.trim()) newErrors.name = 'Full name is required';
    if (!customerPhone.match(/^[6-9]\d{9}$/)) newErrors.phone = 'Enter a valid 10-digit Indian phone number';
    if (!customerEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.email = 'Enter a valid email address';

    if (hasPhysicalProducts && !shippingAddress.trim()) {
      newErrors.address = 'Shipping address is required for product delivery';
    }

    if (hasServices) {
      if (!bookingDate) newErrors.bookingDate = 'Please select an appointment date';
      if (!bookingTime) newErrors.bookingTime = 'Please select a preferred appointment time';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate Step 2
  const validatePayment = () => {
    const newErrors: { [key: string]: string } = {};

    if (paymentMethod === 'card') {
      const cleanCard = cardNumber.replace(/\s+/g, '');
      if (cleanCard.length !== 16) newErrors.cardNumber = 'Enter a valid 16-digit card number';
      if (!cardExpiry.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) newErrors.expiry = 'Enter expiry as MM/YY';
      if (cardCVV.length < 3) newErrors.cvv = 'Enter 3-digit CVV';
      if (!cardName.trim()) newErrors.cardName = 'Cardholder name is required';
    } else if (paymentMethod === 'upi') {
      if (!upiId.trim() || !upiId.includes('@')) {
        newErrors.upiId = 'Enter a valid UPI ID (e.g. mobile@upi)';
      }
    } else if (paymentMethod === 'netbanking') {
      if (!selectedBank) {
        newErrors.bank = 'Please select your bank';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateInfo()) {
      setStep('payment');
    }
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validatePayment()) {
      setStep('authenticating');
      simulateBankAuthorization();
    }
  };

  const simulateBankAuthorization = () => {
    setAuthPercentage(10);
    setAuthStatusText('Initiating secure 256-bit handshake...');

    setTimeout(() => {
      setAuthPercentage(40);
      setAuthStatusText('Resolving routing with financial gateway...');
    }, 1200);

    setTimeout(() => {
      setAuthPercentage(75);
      setAuthStatusText('Awaiting 3D-Secure 2.0 automatic authorization token...');
    }, 2400);

    setTimeout(() => {
      setAuthPercentage(95);
      setAuthStatusText('Finalizing transaction with local banking node...');
    }, 3800);

    setTimeout(() => {
      setAuthPercentage(100);
      setStep('success');
      onPaymentSuccess({
        name: customerName,
        phone: customerPhone,
        email: customerEmail,
        address: hasPhysicalProducts ? shippingAddress : undefined,
        bookingDate: hasServices ? bookingDate : undefined,
        bookingTime: hasServices ? bookingTime : undefined,
        method: paymentMethod,
      });
    }, 4800);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-neutral-900 rounded-2xl max-w-lg w-full overflow-hidden border border-neutral-800 shadow-2xl relative"
        id="secure-checkout-modal"
      >
        {/* Banner with lock icon */}
        <div className="bg-neutral-950 text-cream p-5 flex items-center justify-between border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-amber-200" />
            <div>
              <h3 className="font-heading font-semibold text-lg text-amber-200">Secure Root Care Gateway</h3>
              <p className="text-xs text-neutral-400">Authorized & Encrypted Transaction</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white transition-colors cursor-pointer text-lg font-bold"
            disabled={step === 'authenticating'}
          >
            ✕
          </button>
        </div>

        {/* Content Panel */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            {/* Step 1: Customer Details */}
            {step === 'info' && (
              <motion.form
                key="info-form"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleInfoSubmit}
                className="space-y-4"
              >
                <h4 className="text-xs font-semibold text-amber-200 uppercase tracking-wider mb-2">
                  1. Customer & Schedule Information
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm bg-neutral-950 text-neutral-200"
                      placeholder="e.g. Ramesh Kumar"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                    {errors.name && <p className="text-[11px] text-red-400 mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-1">Phone Number (10-Digit)</label>
                    <input
                      type="tel"
                      className="w-full px-3 py-2 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm bg-neutral-950 text-neutral-200"
                      placeholder="e.g. 7396199777"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                    {errors.phone && <p className="text-[11px] text-red-400 mt-1">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1">Email Address</label>
                  <input
                    type="email"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm bg-neutral-950 text-neutral-200"
                    placeholder="e.g. ramesh@gmail.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                  />
                  {errors.email && <p className="text-[11px] text-red-400 mt-1">{errors.email}</p>}
                </div>

                {/* Shipping info if physical items exist */}
                {hasPhysicalProducts && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="pt-2"
                  >
                    <label className="block text-xs font-medium text-neutral-400 mb-1">
                      Shipping Address (For Premium Powder Mixes)
                    </label>
                    <textarea
                      rows={2}
                      className="w-full px-3 py-2 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm bg-neutral-950 text-neutral-200 resize-none"
                      placeholder="Provide full home delivery address in Anakapalle/nearby."
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                    />
                    {errors.address && <p className="text-[11px] text-red-400 mt-1">{errors.address}</p>}
                  </motion.div>
                )}

                {/* Booking scheduling if services exist */}
                {hasServices && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="pt-2 border-t border-neutral-800 mt-2"
                  >
                    <h5 className="text-xs font-semibold text-amber-200 mb-2">Schedule Hair Clinic Session</h5>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Select Date</label>
                        <input
                          type="date"
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full px-3 py-1.5 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs bg-neutral-950 text-neutral-200"
                          value={bookingDate}
                          onChange={(e) => setBookingDate(e.target.value)}
                        />
                        {errors.bookingDate && <p className="text-[10px] text-red-400 mt-1">{errors.bookingDate}</p>}
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Preferred Time</label>
                        <select
                          className="w-full px-3 py-1.5 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs bg-neutral-950 text-neutral-200"
                          value={bookingTime}
                          onChange={(e) => setBookingTime(e.target.value)}
                        >
                          <option value="">Select slot</option>
                          <option value="09:00 AM">09:00 AM</option>
                          <option value="10:30 AM">10:30 AM</option>
                          <option value="12:00 PM">12:00 PM</option>
                          <option value="02:00 PM">02:00 PM</option>
                          <option value="03:30 PM">03:30 PM</option>
                          <option value="05:00 PM">05:00 PM</option>
                          <option value="06:30 PM">06:30 PM</option>
                        </select>
                        {errors.bookingTime && <p className="text-[10px] text-red-400 mt-1">{errors.bookingTime}</p>}
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="flex justify-between items-center pt-4 border-t border-neutral-800 mt-4">
                  <div className="text-left">
                    <span className="text-xs text-neutral-500">Total Payable</span>
                    <p className="text-lg font-bold text-amber-200 font-heading">₹{total.toFixed(2)}</p>
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-amber-200 hover:bg-white text-neutral-950 rounded-xl text-sm font-semibold transition-colors shadow-md cursor-pointer"
                  >
                    Proceed to Payment
                  </button>
                </div>
              </motion.form>
            )}

            {/* Step 2: Choose Payment Method and Fill Details */}
            {step === 'payment' && (
              <motion.form
                key="payment-form"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handlePaymentSubmit}
                className="space-y-4"
              >
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-semibold text-amber-200 uppercase tracking-wider">
                    2. Payment Method
                  </h4>
                  <button
                    type="button"
                    onClick={() => setStep('info')}
                    className="text-xs text-amber-200 hover:underline font-medium cursor-pointer"
                  >
                    ← Back to info
                  </button>
                </div>

                {/* Tabs */}
                <div className="grid grid-cols-3 gap-2 p-1 bg-neutral-950 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`py-2 px-1 text-xs font-medium rounded-lg flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === 'upi' ? 'bg-neutral-900 text-amber-200 shadow-xs border border-neutral-800' : 'text-neutral-500 hover:text-neutral-300'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>UPI / QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`py-2 px-1 text-xs font-medium rounded-lg flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === 'card' ? 'bg-neutral-900 text-amber-200 shadow-xs border border-neutral-800' : 'text-neutral-500 hover:text-neutral-300'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('netbanking')}
                    className={`py-2 px-1 text-xs font-medium rounded-lg flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === 'netbanking' ? 'bg-neutral-900 text-amber-200 shadow-xs border border-neutral-800' : 'text-neutral-500 hover:text-neutral-300'
                    }`}
                  >
                    <Building className="w-4 h-4" />
                    <span>Net Banking</span>
                  </button>
                </div>

                {/* Method Details */}
                <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 min-h-[190px] flex flex-col justify-center">
                  {paymentMethod === 'upi' && (
                    <div className="space-y-4">
                      <div className="flex flex-col items-center text-center">
                        <div className="bg-neutral-900 p-2.5 rounded-full mb-2 text-amber-200">
                          <QrCode className="w-8 h-8" />
                        </div>
                        <p className="text-xs text-neutral-400 max-w-[280px]">
                          Scan QR Code via any UPI app (GPay, PhonePe, Paytm) or enter your UPI Virtual Payment Address (VPA).
                        </p>
                      </div>

                      {/* Micro QR design */}
                      <div className="flex justify-center my-1">
                        <div className="p-2 border border-dashed border-neutral-800 rounded-xl bg-neutral-900 flex flex-col items-center">
                          <div className="w-24 h-24 bg-neutral-950 flex items-center justify-center relative">
                            {/* QR Mock graphic with leaf in middle */}
                            <div className="absolute inset-0 p-1 flex flex-wrap gap-0.5 justify-center content-center bg-neutral-950 opacity-90">
                              {Array.from({ length: 49 }).map((_, idx) => (
                                <div
                                  key={idx}
                                  className={`w-2.5 h-2.5 rounded-xs ${
                                    (idx % 3 === 0 || idx % 7 === 0 || idx < 7 || idx % 7 === 6 || idx > 42) && idx !== 24
                                      ? 'bg-amber-200'
                                      : 'bg-neutral-800'
                                  }`}
                                />
                              ))}
                              {/* Centered clean leaf */}
                              <div className="absolute w-5 h-5 bg-neutral-900 rounded-full flex items-center justify-center top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-sm border border-neutral-800">
                                <span className="text-[8px] text-amber-200">☘</span>
                              </div>
                            </div>
                          </div>
                          <span className="text-[9px] font-mono font-medium text-amber-200 mt-1.5">UPI ID: 7396199777@okaxis</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-neutral-400 mb-1">Enter UPI VPA ID</label>
                        <div className="relative">
                          <input
                            type="text"
                            className="w-full px-3 py-2 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm bg-neutral-900 text-neutral-200"
                            placeholder="e.g. user@paytm or 7396199777@ybl"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                          />
                        </div>
                        {errors.upiId && <p className="text-[11px] text-red-400 mt-1">{errors.upiId}</p>}
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'card' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-neutral-400 mb-1">Cardholder Name</label>
                        <input
                          type="text"
                          className="w-full px-3 py-1.5 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs bg-neutral-900 text-neutral-200"
                          placeholder="Name as printed on card"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                        />
                        {errors.cardName && <p className="text-[10px] text-red-400 mt-0.5">{errors.cardName}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-neutral-400 mb-1">Card Number</label>
                        <div className="relative">
                          <input
                            type="text"
                            className="w-full pl-3 pr-16 py-1.5 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs bg-neutral-900 text-neutral-200"
                            placeholder="4000 1234 5678 9010"
                            value={cardNumber}
                            onChange={handleCardNumberChange}
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-amber-200 bg-neutral-900 px-1.5 py-0.5 rounded border border-neutral-800">
                            {getCardType(cardNumber)}
                          </span>
                        </div>
                        {errors.cardNumber && <p className="text-[10px] text-red-400 mt-0.5">{errors.cardNumber}</p>}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-neutral-400 mb-1">Expiry Date</label>
                          <input
                            type="text"
                            placeholder="MM/YY"
                            className="w-full px-3 py-1.5 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs bg-neutral-900 text-neutral-200"
                            value={cardExpiry}
                            onChange={handleExpiryChange}
                          />
                          {errors.expiry && <p className="text-[10px] text-red-400 mt-0.5">{errors.expiry}</p>}
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-neutral-400 mb-1">CVV / CVN</label>
                          <input
                            type="password"
                            maxLength={3}
                            placeholder="***"
                            className="w-full px-3 py-1.5 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs bg-neutral-900 text-neutral-200"
                            value={cardCVV}
                            onChange={(e) => setCardCVV(e.target.value.replace(/\D/g, ''))}
                          />
                          {errors.cvv && <p className="text-[10px] text-red-400 mt-0.5">{errors.cvv}</p>}
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'netbanking' && (
                    <div className="space-y-3">
                      <label className="block text-xs font-medium text-neutral-400 mb-1">Select Bank Account</label>
                      <select
                        className="w-full px-3 py-2 rounded-lg border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm bg-neutral-900 text-neutral-200"
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                      >
                        <option value="">-- Choose your Bank --</option>
                        <option value="sbi">State Bank of India (SBI)</option>
                        <option value="hdfc">HDFC Bank</option>
                        <option value="icici">ICICI Bank</option>
                        <option value="axis">Axis Bank</option>
                        <option value="kotak">Kotak Mahindra Bank</option>
                        <option value="pnb">Punjab National Bank</option>
                      </select>
                      {errors.bank && <p className="text-[11px] text-red-400 mt-1">{errors.bank}</p>}
                      <p className="text-xs text-neutral-500 italic mt-2">
                        Note: You will be redirected to your bank's secure interface to authorize the funds transfer.
                      </p>
                    </div>
                  )}
                </div>

                {/* SSL Security guarantee */}
                <div className="flex items-center justify-center gap-2 text-neutral-400 py-1">
                  <ShieldCheck className="w-4 h-4 text-amber-200 animate-pulse" />
                  <span className="text-[11px] font-sans">256-bit SSL Secure Payment Gateway Integration</span>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-neutral-800 mt-4">
                  <div className="text-left">
                    <span className="text-xs text-neutral-500">Payable Amount</span>
                    <p className="text-lg font-bold text-amber-200 font-heading">₹{total.toFixed(2)}</p>
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-amber-200 hover:bg-white text-neutral-950 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Pay Securely
                  </button>
                </div>
              </motion.form>
            )}

            {/* Step 3: Bank Authentication Loading Simulator */}
            {step === 'authenticating' && (
              <motion.div
                key="auth-loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-10 space-y-6"
              >
                {/* Spinner */}
                <div className="relative flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full border-4 border-neutral-800 border-t-amber-200 animate-spin" />
                  <Lock className="w-7 h-7 text-amber-200 absolute animate-pulse" />
                </div>

                <div className="text-center space-y-2 max-w-sm w-full">
                  <h4 className="text-base font-semibold text-amber-200 font-heading">Securing Transaction...</h4>
                  <p className="text-xs text-neutral-300 leading-relaxed animate-pulse">
                    {authStatusText}
                  </p>

                  {/* Progress bar */}
                  <div className="w-full bg-neutral-950 h-2.5 rounded-full overflow-hidden mt-4 border border-neutral-800">
                    <div
                      className="bg-amber-400 h-full transition-all duration-300 rounded-full"
                      style={{ width: `${authPercentage}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-neutral-500 block pt-1">
                    Authenticating via Reserve Bank of India 3DS node
                  </span>
                </div>
              </motion.div>
            )}

            {/* Step 4: Success Receipt */}
            {step === 'success' && (
              <motion.div
                key="success-receipt"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center py-4 space-y-4"
              >
                <div className="w-14 h-14 bg-neutral-950 border border-neutral-800 rounded-full flex items-center justify-center text-amber-200 shadow-lg">
                  <CheckCircle className="w-8 h-8" />
                </div>

                <div className="text-center space-y-1">
                  <h4 className="text-lg font-bold text-amber-200 font-heading">Payment Successful!</h4>
                  <p className="text-xs text-neutral-300 font-medium">Your booking is secured</p>
                </div>

                {/* Receipt Card */}
                <div className="bg-neutral-950 border border-dashed border-neutral-800 p-4 rounded-xl w-full text-xs space-y-3 font-sans text-neutral-300">
                  <div className="flex justify-between border-b border-neutral-900 pb-2">
                    <span className="text-neutral-500">Order ID</span>
                    <span className="font-mono font-bold text-neutral-200">
                      RC-{Math.floor(100000 + Math.random() * 900000)}
                    </span>
                  </div>

                  <div className="space-y-1 pb-2 border-b border-neutral-900">
                    <p className="font-semibold text-neutral-100 mb-1">Purchased items:</p>
                    {cartItems.map((cartItem, idx) => (
                      <div key={idx} className="flex justify-between text-neutral-400">
                        <span>
                          {cartItem.item.name} (x{cartItem.quantity})
                        </span>
                        <span>₹{(cartItem.item.price * cartItem.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {bookingDate && (
                    <div className="bg-neutral-900 p-2.5 rounded-lg border border-neutral-800 text-amber-100 space-y-0.5">
                      <p className="font-semibold text-[11px] uppercase tracking-wider text-amber-200 font-heading">Clinic Appointment</p>
                      <p className="font-medium">{bookingDate} @ {bookingTime}</p>
                      <p className="text-[10px] text-neutral-400">Location: Opp. Chodavaram Bus Stop, Anakapalle</p>
                    </div>
                  )}

                  {shippingAddress && (
                    <div className="bg-neutral-900 p-2.5 rounded-lg border border-neutral-800 text-blue-300 space-y-0.5">
                      <p className="font-semibold text-[11px] uppercase tracking-wider text-blue-400">Delivery Address</p>
                      <p className="text-[10px] text-neutral-400">{shippingAddress}</p>
                    </div>
                  )}

                  <div className="flex justify-between pt-1">
                    <span className="text-neutral-500">Subtotal</span>
                    <span className="text-neutral-300">₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">GST (18%)</span>
                    <span className="text-neutral-300">₹{tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-neutral-900 pt-2 font-bold text-sm text-amber-200">
                    <span>Total Paid</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 w-full pt-4">
                  <p className="text-[11px] text-center text-neutral-400 max-w-xs">
                    🔔 A push notification sequence has been triggered. Keep this tab open to track live status updates of your dispatch/stylist assignment!
                  </p>
                  <button
                    onClick={onClose}
                    className="w-full py-2.5 bg-amber-200 hover:bg-white text-neutral-950 rounded-xl text-sm font-bold transition-colors cursor-pointer shadow-md"
                  >
                    Done & Close
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
