'use client';

import { useState, useEffect } from 'react';
import { auth, onAuthStateChanged, FirebaseUser } from '@/lib/firebase';
import { GoogleSignInButton } from './GoogleSignInButton';
import { GraduationCap, Lock, Loader2 } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
          <p className="text-xs text-slate-400 font-semibold">Verificando sesión de apoderado...</p>
        </div>
      </div>
    );
  }

  // Route Guard: If not logged in, render Google Login screen
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold mb-4 shadow-md">
            <GraduationCap className="w-7 h-7" />
          </div>

          <span className="px-2.5 py-0.5 text-[11px] font-bold bg-slate-800 text-sky-400 rounded-full border border-slate-700 mb-3">
            Portal Apoderados & Directiva
          </span>

          <h1 className="text-2xl font-bold text-white tracking-tight mb-2">MiCursoALDía</h1>
          <p className="text-xs text-slate-400 mb-6 max-w-xs">
            Inicia sesión con tu cuenta de Google para revisar cuotas, subir comprobantes y consultar la directiva.
          </p>

          <GoogleSignInButton text="Acceder con Google" />
        </div>

        <p className="text-[11px] text-slate-600 mt-6 flex items-center gap-1">
          <Lock className="w-3 h-3" />
          Protegido con Firebase Authentication & Google Identity
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
