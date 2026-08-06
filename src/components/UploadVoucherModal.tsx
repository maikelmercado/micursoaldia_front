'use client';

import { useState } from 'react';
import { Activity, StudentProfile } from '@/lib/types';
import { executeDataConnectMutation } from '@/lib/dataconnect-client';
import { FileDropzone } from './FileDropzone';
import { X, Upload } from 'lucide-react';

interface UploadVoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentProfile | null;
  activities: Activity[];
  onVoucherUploaded: (paymentData: {
    activityId?: string;
    activityName: string;
    payableMonth: number;
    amount: number;
    reference: string;
    bank: string;
    voucherUrl: string;
  }) => void;
}

export function UploadVoucherModal({
  isOpen,
  onClose,
  student,
  activities,
  onVoucherUploaded,
}: UploadVoucherModalProps) {
  const [selectedActivityId, setSelectedActivityId] = useState<string>(activities[0]?.id || '');
  const [payableMonth, setPayableMonth] = useState<number>(3);
  const [amount, setAmount] = useState<number>(15000);
  const [reference, setReference] = useState<string>('');
  const [bank, setBank] = useState<string>('Banco Estado');
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleFileSelected = (file: File | null, fileUrl: string) => {
    if (file) {
      setUploadedFileUrl(fileUrl);
      setUploadedFileName(file.name);
      if (!reference) {
        // Auto-generate reference from filename if empty
        const cleanRef = `TRX-${Math.floor(100000 + Math.random() * 900000)}`;
        setReference(cleanRef);
      }
    } else {
      setUploadedFileUrl('');
      setUploadedFileName('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reference) return;
    setLoading(true);

    const activityObj = activities.find((a) => a.id === selectedActivityId);
    const activityName = activityObj ? activityObj.name : 'Cuota de Curso';
    const finalVoucherUrl =
      uploadedFileUrl || `vouchers/${student?.schoolName || 'colegio'}/${student?.courseName || 'curso'}/${student?.id || 'std'}/${reference}.pdf`;

    // Execute DataConnect Mutation CreatePayment
    await executeDataConnectMutation('CreatePayment', {
      studentId: student?.id || 'std-001',
      uploadedByUserId: 'usr-01',
      activityId: selectedActivityId || null,
      transactionReference: reference,
      payableMonth,
      totalChargedAmount: amount,
      voucherUrl: finalVoucherUrl,
    });

    onVoucherUploaded({
      activityId: selectedActivityId,
      activityName,
      payableMonth,
      amount,
      reference,
      bank,
      voucherUrl: finalVoucherUrl,
    });

    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 shadow-xl text-slate-100">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Upload className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="text-base font-bold text-white">Subir Comprobante de Pago</h2>
              <p className="text-xs text-slate-400">Alumno: {student ? `${student.firstNames} ${student.paternalLastName}` : 'Sin seleccionar'}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Drag & Drop File Zone */}
          <FileDropzone onFileSelected={handleFileSelected} />

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Actividad / Concepto</label>
            <select
              value={selectedActivityId}
              onChange={(e) => {
                setSelectedActivityId(e.target.value);
                const act = activities.find((a) => a.id === e.target.value);
                if (act) setAmount(act.cost);
              }}
              className="w-full bg-slate-950 text-xs px-3.5 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-sky-500 text-white"
            >
              {activities.map((act) => (
                <option key={act.id} value={act.id}>
                  {act.name} (${act.cost.toLocaleString('es-CL')})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Mes Pagable</label>
              <select
                value={payableMonth}
                onChange={(e) => setPayableMonth(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs px-3.5 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-sky-500 text-white"
              >
                <option value={3}>Marzo</option>
                <option value={4}>Abril</option>
                <option value={5}>Mayo</option>
                <option value={6}>Junio</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Monto Pagado ($)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs px-3.5 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-sky-500 text-white"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">N° Transacción / Referencia</label>
            <input
              type="text"
              placeholder="ej: TRX-884920"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full bg-slate-950 text-xs px-3.5 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-sky-500 text-white font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Banco de Origen</label>
            <select
              value={bank}
              onChange={(e) => setBank(e.target.value)}
              className="w-full bg-slate-950 text-xs px-3.5 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-sky-500 text-white"
            >
              <option value="Banco Estado">Banco Estado (CuentaRut)</option>
              <option value="Banco de Chile">Banco de Chile</option>
              <option value="Santander">Banco Santander</option>
              <option value="BCI">BCI</option>
              <option value="Otro">Otro Banco</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-md transition-colors flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Registrar Comprobante</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
