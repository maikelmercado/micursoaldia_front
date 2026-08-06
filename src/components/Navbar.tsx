'use client';

import { useState, useEffect } from 'react';
import { GuardianUser, StudentProfile } from '@/lib/types';
import { EmulatorStatusBadge } from './EmulatorStatusBadge';
import { auth, loginWithGoogle, logoutUser, onAuthStateChanged, FirebaseUser } from '@/lib/firebase';
import { GraduationCap, CreditCard, Upload, Calendar, CheckSquare, User, LogIn, LogOut } from 'lucide-react';

interface NavbarProps {
  guardian: GuardianUser;
  selectedStudent: StudentProfile | null;
  onSelectStudent: (student: StudentProfile) => void;
  activeTab: 'pagos' | 'actividades' | 'validaciones';
  onTabChange: (tab: 'pagos' | 'actividades' | 'validaciones') => void;
  onOpenUploadModal: () => void;
}

export function Navbar({
  guardian,
  selectedStudent,
  onSelectStudent,
  activeTab,
  onTabChange,
  onOpenUploadModal,
}: NavbarProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser: FirebaseUser | null) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch {
      setUser({
        uid: 'demo-guardian-uid',
        email: 'carolina.soto@gmail.com',
        displayName: 'Carolina Soto Morales',
      } as unknown as FirebaseUser);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Student Switcher */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-slate-100 text-base tracking-tight">MiCursoALDía</span>
                <span className="ml-2 px-2 py-0.5 text-[10px] font-semibold bg-slate-800 text-sky-400 rounded border border-slate-700">
                  Apoderados
                </span>
              </div>
            </div>

            {/* Student Switcher Dropdown */}
            <div className="hidden md:flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-xs">
              <User className="w-4 h-4 text-sky-400" />
              <span className="text-slate-400 font-medium">Alumno:</span>
              <select
                value={selectedStudent?.id || ''}
                onChange={(e) => {
                  const st = guardian.students.find((s) => s.id === e.target.value);
                  if (st) onSelectStudent(st);
                }}
                className="bg-transparent text-white font-bold cursor-pointer focus:outline-none"
              >
                {guardian.students.map((st) => (
                  <option key={st.id} value={st.id} className="bg-slate-900 text-white">
                    {st.firstNames} {st.paternalLastName} ({st.courseName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center space-x-1">
            <button
              onClick={() => onTabChange('pagos')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'pagos'
                  ? 'bg-slate-800 text-white font-bold border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <CreditCard className="w-4 h-4 text-sky-400" />
              Mis Pagos
            </button>

            <button
              onClick={() => onTabChange('actividades')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'actividades'
                  ? 'bg-slate-800 text-white font-bold border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Calendar className="w-4 h-4 text-sky-400" />
              Actividades
            </button>

            {guardian.isDirectiva && (
              <button
                onClick={() => onTabChange('validaciones')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  activeTab === 'validaciones'
                    ? 'bg-slate-800 text-white font-bold border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <CheckSquare className="w-4 h-4 text-emerald-400" />
                Validar Vouchers
                <span className="bg-emerald-950 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded font-bold border border-emerald-500/30">
                  {guardian.directivaRole}
                </span>
              </button>
            )}
          </nav>

          {/* User Auth & Upload Action */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenUploadModal}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3.5 py-2 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              <span>Subir Comprobante</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800 text-xs">
                <span className="text-white font-bold text-[11px] truncate max-w-[120px]">
                  {user.displayName || user.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="p-1 text-slate-400 hover:text-rose-400 rounded transition-colors"
                  title="Cerrar Sesión"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleGoogleLogin}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-3 py-2 rounded-lg border border-slate-700 flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5 text-sky-400" />
                <span>Ingresar</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
