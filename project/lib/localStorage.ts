export const STORAGE_KEYS = {
  USER: 'medai_user',
  USERS: 'medai_users',
  CHAT_HISTORY: 'medai_chat_history',
  REMINDERS: 'medai_reminders',
  EMERGENCY_CONTACTS: 'medai_emergency_contacts',
  HEALTH_REPORTS: 'medai_health_reports',
  PRESCRIPTIONS: 'medai_prescriptions',
  BLOOD_DONORS: 'medai_blood_donors',
} as const;

export const getFromStorage = <T>(key: string): T | null => {
  if (typeof window === 'undefined') return null;
  
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error('Error getting from localStorage:', error);
    return null;
  }
};

export const setToStorage = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error setting to localStorage:', error);
  }
};

export const removeFromStorage = (key: string): void => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing from localStorage:', error);
  }
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};