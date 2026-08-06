import { GuardianUser, StudentProfile, PaymentRecord, Activity } from './types';

export const MOCK_STUDENTS: StudentProfile[] = [
  {
    id: 'std-001',
    rut: '24.123.456-7',
    code: 'ALU-2026-001',
    firstNames: 'Benjamín',
    paternalLastName: 'Soto',
    maternalLastName: 'Morales',
    courseName: '1° Medio A',
    schoolName: 'Liceo Bicentenario Central',
  },
  {
    id: 'std-002',
    rut: '24.234.567-8',
    code: 'ALU-2026-002',
    firstNames: 'Sofía',
    paternalLastName: 'Soto',
    maternalLastName: 'Morales',
    courseName: '5° Básico A',
    schoolName: 'Liceo Bicentenario Central',
  },
];

export const MOCK_GUARDIAN: GuardianUser = {
  id: 'usr-01',
  fullName: 'Carolina Soto Morales',
  rut: '15.432.198-5',
  email: 'carolina.soto@gmail.com',
  isDirectiva: true,
  directivaRole: 'TESORERO',
  students: MOCK_STUDENTS,
};

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'act-01',
    name: 'Cuota Mensual Marzo 2026',
    type: 'CUOTA_MENSUAL',
    cost: 15000,
    dueDate: '2026-03-31',
    description: 'Fondo mensual de curso para insumos y materiales pedagógicos',
  },
  {
    id: 'act-02',
    name: 'Rifa Beneficio Paseo de Fin de Año',
    type: 'LOTERIA',
    cost: 5000,
    dueDate: '2026-04-15',
    description: 'Venta de talonario de rifa de 5 números a $1.000 c/u',
  },
  {
    id: 'act-03',
    name: 'Taller de Robótica Escolar',
    type: 'TALLER',
    cost: 20000,
    dueDate: '2026-04-30',
    description: 'Inscripción mensual al taller extracurricular de robótica',
  },
];

export const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-001',
    studentId: 'std-001',
    studentName: 'Benjamín Soto',
    activityId: 'act-01',
    activityName: 'Cuota Mensual Marzo 2026',
    payableMonth: 3,
    totalChargedAmount: 15000,
    transactionReference: 'TRX-984210',
    originBank: 'Banco Estado',
    voucherUrl: 'https://ejemplo.cl/vouchers/trx-984210.pdf',
    validationStatus: 'VALIDADA',
    createdAt: '2026-03-05T14:20:00Z',
  },
  {
    id: 'pay-002',
    studentId: 'std-001',
    studentName: 'Benjamín Soto',
    activityId: 'act-02',
    activityName: 'Rifa Beneficio Paseo de Fin de Año',
    payableMonth: 4,
    totalChargedAmount: 5000,
    transactionReference: 'TRX-102948',
    originBank: 'Banco de Chile',
    voucherUrl: 'https://ejemplo.cl/vouchers/trx-102948.jpg',
    validationStatus: 'PENDIENTE',
    createdAt: '2026-04-01T10:15:00Z',
  },
];
