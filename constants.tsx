
import React from 'react';
import { 
  Users, 
  CreditCard, 
  FileText, 
  Settings, 
  LayoutDashboard, 
  CheckSquare,
  Calendar,
  MapPin,
  Clock,
  UserCircle,
  Receipt
} from 'lucide-react';

export const COLORS = {
  primary: '#1e40af', // blue-800
  secondary: '#1e3a8a', // blue-900
  accent: '#3b82f6', // blue-500
  success: '#10b981',
  danger: '#ef4444',
};

export const NAVIGATION = {
  ADMIN: [
    { label: 'Dashboard', icon: <LayoutDashboard size={20} />, value: 'dashboard' },
    { label: 'Users', icon: <Users size={20} />, value: 'users' },
    { label: 'Attendance', icon: <Calendar size={20} />, value: 'attendance' },
    { label: 'Payments', icon: <CreditCard size={20} />, value: 'payments' },
    { label: 'Reports', icon: <FileText size={20} />, value: 'reports' },
    { label: 'Settings', icon: <Settings size={20} />, value: 'settings' },
  ],
  SECRETARY: [
    { label: 'Dashboard', icon: <LayoutDashboard size={20} />, value: 'dashboard' },
    { label: 'Attendance', icon: <Calendar size={20} />, value: 'attendance' },
    { label: 'Payments', icon: <CreditCard size={20} />, value: 'payments' },
    { label: 'Reports', icon: <FileText size={20} />, value: 'reports' },
  ],
  USER: [
    { label: 'Dashboard', icon: <LayoutDashboard size={20} />, value: 'portal' },
    { label: 'My Payments', icon: <Receipt size={20} />, value: 'my-payments' },
    { label: 'Profile Settings', icon: <UserCircle size={20} />, value: 'user-profile' },
  ]
};

export const PAYMENT_METHODS = ['CASH', 'TRANSFER', 'POS', 'CHECK'];
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const YEARS = Array.from({ length: 5 }, (_, i) => (new Date().getFullYear() - i).toString());
