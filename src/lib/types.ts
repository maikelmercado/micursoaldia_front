export type TransactionStatus = 'PENDIENTE' | 'VALIDADA' | 'RECHAZADA' | 'CANCELADA' | 'REEMBOLSADA';

export type ActivityType = 'CUOTA_MENSUAL' | 'VENTA' | 'DONATIVO' | 'LOTERIA' | 'TALLER' | 'OTRO';

export interface StudentProfile {
  id: string;
  rut: string;
  code: string;
  firstNames: string;
  paternalLastName: string;
  maternalLastName?: string;
  courseName: string;
  schoolName: string;
}

export interface Activity {
  id: string;
  name: string;
  type: ActivityType;
  cost: number;
  description?: string;
  dueDate?: string;
}

export interface PaymentRecord {
  id: string;
  studentId: string;
  studentName: string;
  activityId?: string;
  activityName: string;
  payableMonth: number;
  totalChargedAmount: number;
  transactionReference: string;
  originBank?: string;
  voucherUrl: string;
  validationStatus: TransactionStatus;
  createdAt: string;
}

export interface GuardianUser {
  id: string;
  fullName: string;
  email: string;
  rut: string;
  isDirectiva: boolean;
  directivaRole?: 'PRESIDENTE' | 'TESORERO' | 'SECRETARIO';
  students: StudentProfile[];
}
