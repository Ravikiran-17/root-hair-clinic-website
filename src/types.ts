/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ItemCategory = 
  | 'Hair Treatments'
  | 'Herbal Hair Colour'
  | 'Hair Spa & Massage'
  | 'Premium Powder Packs'
  | 'Herbal Hair Wash';

export type TargetGender = 'gents' | 'ladies' | 'unisex';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: ItemCategory;
  gender: TargetGender;
  description: string;
  duration?: string; // e.g. "15 mins", "45 mins"
  ingredients?: string[]; // list of active natural ingredients
  isPhysicalProduct: boolean; // physical product (shipped) vs service (booked in clinic)
  rating: number;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
  selectedDate?: string; // For bookings
  selectedTime?: string; // For bookings
}

export interface Review {
  id: string;
  author: string;
  rating: number; // 1-5
  comment: string;
  date: string;
  category: string;
  verifiedPurchase: boolean;
}

export interface OrderUpdate {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'shipping';
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress?: string;
  bookingDate?: string;
  bookingTime?: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: 'card' | 'upi' | 'netbanking';
  paymentStatus: 'pending' | 'completed' | 'failed';
  orderStatus: 'placed' | 'confirmed' | 'dispatched' | 'completed';
  createdAt: string;
}
