
export type Role = 'ADMIN' | 'SECRETARY' | 'USER';
export type UserStatus = 'PENDING' | 'APPROVED' | 'INACTIVE';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  parish: string;
  password?: string;
  assignedUserId: string; // WCCRM-USER-ID-****
  status: UserStatus;
  createdAt: string;
}

export interface Payment {
  id: string;
  userId: string; // Reference to assignedUserId
  payerName: string;
  amount: number;
  date: string;
  method: 'CASH' | 'TRANSFER' | 'POS' | 'CHECK';
  description: string;
  month: string;
  year: string;
  uploadedBy: string;
}

export interface AttendanceEntry {
  userId: string;
  fullName: string;
  status: 'PRESENT' | 'ABSENT';
}

export interface AttendanceRecord {
  id: string;
  eventName: string;
  date: string;
  time: string;
  location: string;
  entries: AttendanceEntry[];
  createdAt: string;
}

export interface SiteSettings {
  adminPass: string;
  secPass: string;
  siteName: string;
  registrationEnabled: boolean;
  brandColor: string;
  logoType: 'SHIELD' | 'RADIO';
  logoUrl?: string; // Base64 encoded logo image
  signatureUrl?: string; // Base64 encoded signature image
  parishes: string[]; // List of available parishes
}

export interface NotificationLog {
  id: string;
  recipient: string;
  subject: string;
  body: string;
  timestamp: string;
  type: 'REGISTRATION' | 'PAYMENT' | 'SYSTEM';
}

export interface AuthState {
  user: any | null;
  role: Role | null;
}
