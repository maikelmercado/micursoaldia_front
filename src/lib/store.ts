import { GuardianUser, StudentProfile, PaymentRecord, Activity } from './types';

export const MOCK_STUDENTS: StudentProfile[] = [];

export const MOCK_GUARDIAN: GuardianUser = {
  id: '',
  fullName: '',
  rut: '',
  email: '',
  isDirectiva: false,
  students: [],
};

export const MOCK_ACTIVITIES: Activity[] = [];
export const INITIAL_PAYMENTS: PaymentRecord[] = [];
