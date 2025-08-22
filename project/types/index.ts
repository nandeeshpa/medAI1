export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  age?: number;
  email?: string;
  phone?: string;
  bloodGroup?: string;
  medicalHistory?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  message: string;
  sender: 'user' | 'bot';
  timestamp: string;
}

export interface MedicineReminder {
  id: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  time: string;
  startDate: string;
  endDate?: string;
  notes?: string;
  isActive: boolean;
  userId: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  userId: string;
}

export interface HealthReport {
  id: string;
  fileName: string;
  fileType: string;
  uploadDate: string;
  category: string;
  notes?: string;
  fileData?: string;
  userId: string;
}

export interface PrescriptionScan {
  id: string;
  fileName: string;
  uploadDate: string;
  extractedText: string;
  medicines: string[];
  userId: string;
}

export interface BloodDonor {
  id: string;
  name: string;
  bloodGroup: string;
  phone: string;
  email?: string;
  age: number;
  lastDonation?: string;
  isAvailable: boolean;
  userId: string;
}