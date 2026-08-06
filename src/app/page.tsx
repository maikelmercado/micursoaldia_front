'use client';

import { useState } from 'react';
import { GuardianUser, StudentProfile, PaymentRecord, Activity } from '@/lib/types';
import { MOCK_GUARDIAN, MOCK_ACTIVITIES, INITIAL_PAYMENTS } from '@/lib/store';
import { executeDataConnectMutation } from '@/lib/dataconnect-client';
import { Navbar } from '@/components/Navbar';
import { UploadVoucherModal } from '@/components/UploadVoucherModal';
import { OnboardingModal } from '@/components/OnboardingModal';
import { AuthGuard } from '@/components/AuthGuard';
import { auth } from '@/lib/firebase';
import { CreditCard, CheckCircle2, Clock, ShieldCheck, AlertCircle, Check, X, Calendar, DollarSign, Upload, CheckSquare } from 'lucide-react';

export default function Home() {
  const [guardian, setGuardian] = useState<GuardianUser>(MOCK_GUARDIAN);
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(MOCK_GUARDIAN.students[0] || null);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [activities] = useState<Activity[]>(MOCK_ACTIVITIES);

  const [activeTab, setActiveTab] = useState<'pagos' | 'actividades' | 'validaciones'>('pagos');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentUser = auth.currentUser;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Student Filtered Payments
  const studentPayments = selectedStudent ? payments.filter((p) => p.studentId === selectedStudent.id) : [];
  const totalPaid = studentPayments
    .filter((p) => p.validationStatus === 'VALIDADA')
    .reduce((acc, p) => acc + p.totalChargedAmount, 0);

  const pendingPayments = studentPayments.filter((p) => p.validationStatus === 'PENDIENTE');

  // Handle New Voucher Upload
  const handleVoucherUploaded = (data: {
    activityId?: string;
    activityName: string;
    payableMonth: number;
    amount: number;
    reference: string;
    bank: string;
    voucherUrl: string;
  }) => {
    if (!selectedStudent) return;
    const newPay: PaymentRecord = {
      id: `pay-${Date.now()}`,
      studentId: selectedStudent.id,
      studentName: `${selectedStudent.firstNames} ${selectedStudent.paternalLastName}`,
      activityId: data.activityId,
      activityName: data.activityName,
      payableMonth: data.payableMonth,
      totalChargedAmount: data.amount,
      transactionReference: data.reference,
      originBank: data.bank,
      voucherUrl: data.voucherUrl,
      validationStatus: 'PENDIENTE',
      createdAt: new Date().toISOString(),
    };

    setPayments([newPay, ...payments]);
    showToast(`Comprobante ${data.reference} enviado a validación`);
  };

  // Directiva Action: Approve Payment
  const handleApprovePayment = async (paymentId: string) => {
    await executeDataConnectMutation('ApprovePayment', { paymentId });
    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, validationStatus: 'VALIDADA' } : p))
    );
    showToast('Comprobante validado y aprobado exitosamente');
  };

  // Directiva Action: Reject Payment
  const handleRejectPayment = async (paymentId: string) => {
    await executeDataConnectMutation('CancelPayment', { paymentId });
    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, validationStatus: 'RECHAZADA' } : p))
    );
    showToast('Comprobante marcado como rechazado');
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-slate-900 border border-slate-700 text-white font-semibold text-xs px-4 py-3 rounded-xl shadow-xl">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navbar */}
      <Navbar
        guardian={guardian}
        selectedStudent={selectedStudent}
        onSelectStudent={setSelectedStudent}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenUploadModal={() => setIsUploadModalOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Banner */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-sky-400 block uppercase mb-1">
              Portal del Apoderado • {selectedStudent?.schoolName || 'Establecimiento Escolar'}
            </span>
            <h1 className="text-xl font-bold text-white">
              Historial Financiero {selectedStudent ? `de ${selectedStudent.firstNames} ${selectedStudent.paternalLastName}` : ''}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Curso: <strong className="text-slate-200">{selectedStudent?.courseName || 'Sin asignar'}</strong> • Código: <span className="font-mono text-sky-400">{selectedStudent?.code || '-'}</span>
            </p>
          </div>

          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 self-start md:self-auto"
          >
            <Upload className="w-4 h-4" />
            <span>Reportar Nuevo Pago</span>
          </button>
        </div>

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase block">Total Validado</span>
              <span className="text-2xl font-bold text-emerald-400 mt-1 block">
                ${totalPaid.toLocaleString('es-CL')}
              </span>
              <span className="text-[11px] text-slate-500">Cuotas aprobadas por Tesorería</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase block">En Revisión</span>
              <span className="text-2xl font-bold text-amber-400 mt-1 block">
                {pendingPayments.length} comprobantes
              </span>
              <span className="text-[11px] text-slate-500">Pendientes de validación por Directiva</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase block">Directiva de Curso</span>
              <span className="text-sm font-bold text-white mt-1 block">
                {guardian.isDirectiva ? `${guardian.directivaRole} Activo` : 'Apoderado Titular'}
              </span>
              <span className="text-[11px] text-slate-500">
                {guardian.isDirectiva ? 'Acceso a módulo de validación' : 'Consulta e historial de cuotas'}
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-sky-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* TAB 1: MIS PAGOS */}
        {activeTab === 'pagos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-sky-400" />
                Historial de Vouchers y Comprobantes
              </h2>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-bold uppercase border-b border-slate-800">
                    <th className="p-3">Referencia</th>
                    <th className="p-3">Actividad / Concepto</th>
                    <th className="p-3">Monto</th>
                    <th className="p-3">Banco Origen</th>
                    <th className="p-3 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {studentPayments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        No hay registros de pago cargados para este alumno.
                      </td>
                    </tr>
                  ) : (
                    studentPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-800/40">
                        <td className="p-3 font-mono font-bold text-sky-400">{p.transactionReference}</td>
                        <td className="p-3 font-semibold text-white">{p.activityName}</td>
                        <td className="p-3 font-bold text-slate-200">${p.totalChargedAmount.toLocaleString('es-CL')}</td>
                        <td className="p-3 text-slate-400">{p.originBank || 'N/A'}</td>
                        <td className="p-3 text-center">
                          {p.validationStatus === 'VALIDADA' && (
                            <span className="px-2.5 py-0.5 text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30 rounded-full inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Validada
                            </span>
                          )}
                          {p.validationStatus === 'PENDIENTE' && (
                            <span className="px-2.5 py-0.5 text-[10px] font-bold bg-amber-950 text-amber-400 border border-amber-500/30 rounded-full inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Pendiente
                            </span>
                          )}
                          {p.validationStatus === 'RECHAZADA' && (
                            <span className="px-2.5 py-0.5 text-[10px] font-bold bg-rose-950 text-rose-400 border border-rose-500/30 rounded-full inline-flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" /> Rechazada
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: ACTIVIDADES */}
        {activeTab === 'actividades' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-sky-400" />
              Actividades y Cuotas Vigentes
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activities.map((act) => (
                <div key={act.id} className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 block mb-1">
                      {act.type}
                    </span>
                    <h3 className="font-bold text-white text-base">{act.name}</h3>
                    <p className="text-xs text-slate-400 mt-2">{act.description}</p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">Costo / Cuota</span>
                      <span className="text-lg font-bold text-white">${act.cost.toLocaleString('es-CL')}</span>
                    </div>

                    <button
                      onClick={() => setIsUploadModalOpen(true)}
                      className="bg-slate-800 hover:bg-slate-700 text-sky-400 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-700"
                    >
                      Pagar Cuota
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: VALIDACIONES (DIRECTIVA) */}
        {activeTab === 'validaciones' && guardian.isDirectiva && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-emerald-400" />
                Panel de Validación de Vouchers (Directiva)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Rol: <strong className="text-emerald-400">{guardian.directivaRole}</strong> • Revisa y aprueba los comprobantes enviados por los apoderados
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-bold uppercase border-b border-slate-800">
                    <th className="p-3">Alumno</th>
                    <th className="p-3">Concepto</th>
                    <th className="p-3">Referencia / Banco</th>
                    <th className="p-3">Monto</th>
                    <th className="p-3 text-center">Acción Tesorería</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {payments.filter((p) => p.validationStatus === 'PENDIENTE').length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        No hay comprobantes pendientes de validación en este momento.
                      </td>
                    </tr>
                  ) : (
                    payments
                      .filter((p) => p.validationStatus === 'PENDIENTE')
                      .map((p) => (
                        <tr key={p.id} className="hover:bg-slate-800/40">
                          <td className="p-3 font-semibold text-white">{p.studentName}</td>
                          <td className="p-3 text-slate-300">{p.activityName}</td>
                          <td className="p-3 font-mono text-sky-400">
                            {p.transactionReference} <span className="text-slate-500 text-[11px]">({p.originBank})</span>
                          </td>
                          <td className="p-3 font-bold text-slate-200">${p.totalChargedAmount.toLocaleString('es-CL')}</td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleApprovePayment(p.id)}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3 py-1 rounded-lg flex items-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" /> Aprobar
                              </button>
                              <button
                                onClick={() => handleRejectPayment(p.id)}
                                className="bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 font-bold text-xs px-3 py-1 rounded-lg flex items-center gap-1"
                              >
                                <X className="w-3.5 h-3.5" /> Rechazar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Upload Voucher Modal */}
      <UploadVoucherModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        student={selectedStudent}
        activities={activities}
        onVoucherUploaded={handleVoucherUploaded}
      />

      {/* Onboarding Profile Completion Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        email={currentUser?.email || ''}
        uid={currentUser?.uid || ''}
        defaultName={currentUser?.displayName || ''}
        onComplete={(userData) => {
          setGuardian((prev) => ({
            ...prev,
            fullName: userData.fullName,
            rut: userData.rut,
          }));
          setIsOnboardingOpen(false);
          showToast('Registro de usuario completado exitosamente');
        }}
      />
      </div>
    </AuthGuard>
  );
}
