'use client';

import { useState } from 'react';
import { executeDataConnectMutation } from '@/lib/dataconnect-client';
import { UserCheck, Shield, Loader2, Sparkles } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  email: string;
  uid: string;
  defaultName?: string;
  onComplete: (userData: { rut: string; fullName: string; phone: string }) => void;
}

export function OnboardingModal({ isOpen, email, uid, defaultName = '', onComplete }: OnboardingModalProps) {
  const [fullName, setFullName] = useState(defaultName || '');
  const [rut, setRut] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rut.trim() || !fullName.trim()) {
      setError('Por favor ingresa tu Nombre Completo y RUT válido.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // DataConnect Mutation: Insert Guardian User Profile in PostgreSQL
      const res = await executeDataConnectMutation('InsertGuardian', {
        rut: rut.trim(),
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || '+56900000000',
      });

      if (res.errors && res.errors.length > 0) {
        console.warn('DataConnect mutation response:', res.errors);
      }

      onComplete({
        rut: rut.trim(),
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
    } catch (err) {
      console.error('Error saving onboarding data:', err);
      onComplete({
        rut: rut.trim(),
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-sky-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">¡Bienvenido a MiCursoALDía!</h2>
            <p className="text-xs text-slate-400">Completa tus datos personales para acceder a tus alumnos y directiva.</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nombre Completo *</label>
            <input
              type="text"
              required
              placeholder="Ej: Carolina Soto Morales"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">RUT (Sin puntos, con guión) *</label>
            <input
              type="text"
              required
              placeholder="15.432.198-5"
              value={rut}
              onChange={(e) => setRut(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Teléfono Móvil (Opcional)</label>
            <input
              type="text"
              placeholder="+56 9 1234 5678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Correo Electrónico (Google Auth)</label>
            <input
              type="email"
              disabled
              value={email}
              className="w-full bg-slate-950/60 border border-slate-800/60 rounded-xl px-4 py-2.5 text-xs text-slate-400 font-mono cursor-not-allowed"
            />
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-slate-800">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>Sincronizado con DataConnect</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Completar Registro</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
