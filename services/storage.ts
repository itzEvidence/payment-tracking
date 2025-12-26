
import { UserProfile, Payment, AttendanceRecord, SiteSettings } from '../types';

const USERS_KEY = 'ihiala_portal_users';
const PAYMENTS_KEY = 'ihiala_portal_payments';
const ATTENDANCE_KEY = 'ihiala_portal_attendance';
const SETTINGS_KEY = 'ihiala_portal_settings';

const DEFAULT_SETTINGS: SiteSettings = {
  adminPass: 'EVIDence20$$',
  secPass: 'SECretary20$$',
  siteName: 'IHIALA MEDIA',
  registrationEnabled: true,
  brandColor: '#1e40af', // blue-800
  logoType: 'SHIELD',
  parishes: ['St. Jude Parish', 'Holy Rosary', 'St. Marys']
};

export const StorageService = {
  getUsers: (): UserProfile[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveUsers: (users: UserProfile[]) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },
  getPayments: (): Payment[] => {
    const data = localStorage.getItem(PAYMENTS_KEY);
    return data ? JSON.parse(data) : [];
  },
  savePayments: (payments: Payment[]) => {
    localStorage.setItem(PAYMENTS_KEY, JSON.stringify(payments));
  },
  getAttendance: (): AttendanceRecord[] => {
    const data = localStorage.getItem(ATTENDANCE_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveAttendance: (records: AttendanceRecord[]) => {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
  },
  getSettings: (): SiteSettings => {
    const data = localStorage.getItem(SETTINGS_KEY);
    const parsed = data ? JSON.parse(data) : DEFAULT_SETTINGS;
    // Ensure parishes always exists as an array
    if (!parsed.parishes) parsed.parishes = DEFAULT_SETTINGS.parishes;
    return parsed;
  },
  saveSettings: (settings: SiteSettings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
};
