'use client';

import { useState } from 'react';
import { executeDataConnectMutation } from '@/lib/dataconnect-client';
import { UserCheck, Shield, Loader2, Sparkles, AlertCircle } from 'lucide-react';

export function validateChileanRut(rut: string): boolean {
  if (!rut || typeof rut !== 'string') return false;
  const clean = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (clean.length < 8 || clean.length > 9) return false;

  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);

  if (!/^\d+$/.test(body)) return false;

  let sum = 0;
  let multiplier = 2;

  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body.charAt(i), 10) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const expectedDvNum = 11 - (sum % 11);
  let expectedDv = '';
  if (expectedDvNum === 11) expectedDv = '0';
  else if (expectedDvNum === 10) expectedDv = 'K';
  else expectedDv = expectedDvNum.toString();

  return dv === expectedDv;
}

export function formatChileanRut(rut: string): string {
  const clean = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (clean.length <= 1) return clean;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedBody}-${dv}`;
}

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

  const handleRutChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatChileanRut(e.target.value);
    setRut(formatted);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Ingresa tu Nombre Completo real.');
      return;
    }

    if (!validateChileanRut(rut)) {
      setError('RUT inválido. Verifica el número y el dígito verificador (ej: 15.432.198-5).');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Execute DataConnect Mutation UpdateUserOnboarding
      const res = await executeDataConnectMutation('UpdateUserOnboarding', {
        email: email.trim(),
        rut: rut.trim(),
        fullName: fullName.trim(),
        phone: phone.trim() || '+56900000000',
      });

      if (res.errors && res.errors.length > 0) {
        const errMsg = res.errors.map((err) => err.message).join(' | ');
        console.error('DataConnect UpdateUserOnboarding Error:', res.errors);
        setError(`Error al guardar en Firebase DataConnect: ${errMsg}`);
        setLoading(false);
        return;
      }

      console.log('User profile saved successfully in DataConnect:', res.data);

      onComplete({
        rut: rut.trim(),
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
    } catch (err) {
      console.error('Error saving onboarding data:', err);
      setError(`Error de red al conectar con DataConnect: ${err instanceof Error ? err.message : 'Error desconocido'}`);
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
            <h2 className="text-xl font-bold text-white tracking-tight">Bienvenido a MiCursoALDía</h2>
            <p className="text-xs text-slate-400">Completa tus datos reales para vincular tu usuario en la plataforma.</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 text-xs font-medium flex items-start gap-2.5 shadow-lg">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nombre Completo Real *</label>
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
            <label className="block text-xs font-semibold text-slate-300 mb-1">RUT Chileno con Dígito Verificador *</label>
            <input
              type="text"
              required
              placeholder="15.432.198-5"
              value={rut}
              onChange={handleRutChange}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-sky-500"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">Validado mediante algoritmo Módulo 11</span>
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
            <label className="block text-xs font-semibold text-slate-300 mb-1">Correo Electrónico Autenticado</label>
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
              <span>Conectado a Firebase DataConnect</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Guardando en DataConnect...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Guardar Mi Perfil</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
