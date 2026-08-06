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
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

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

  if (!user) {
    return (
      <div className="min-h-screen bg-[#eef2f7] flex items-center justify-center p-4 font-sans">
        <div className="bg-white rounded-[20px] border border-[#c8d4e3] w-full max-w-[420px] p-8 flex flex-col items-center shadow-sm">
          
          {/* LOGO SVG from mockup */}
          <svg width="110" height="110" viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
            <path d="M55 8 L94 22 L94 58 Q94 82 55 102 Q16 82 16 58 L16 22 Z" fill="#1a3566" opacity="0.08"/>
            <path d="M55 12 L90 25 L90 58 Q90 80 55 98 Q20 80 20 58 L20 25 Z" fill="none" stroke="#1a3566" strokeWidth="2.5"/>
            <path d="M55 12 L90 25 L90 40 L20 40 L20 25 Z" fill="#C89A2E" opacity="0.7"/>
            <rect x="36" y="20" width="13" height="16" rx="1.5" fill="#fff" stroke="#1a3566" strokeWidth="1.2"/>
            <line x1="42.5" y1="20" x2="42.5" y2="36" stroke="#1a3566" strokeWidth="0.8"/>
            <rect x="51" y="20" width="13" height="16" rx="1.5" fill="#fff" stroke="#1a3566" strokeWidth="1.2"/>
            <line x1="57.5" y1="20" x2="57.5" y2="36" stroke="#1a3566" strokeWidth="0.8"/>
            <rect x="68" y="22" width="18" height="14" rx="1" fill="#1a3566" opacity="0.15"/>
            <rect x="70" y="26" width="14" height="10" rx="1" fill="none" stroke="#1a3566" strokeWidth="1"/>
            <rect x="73" y="29" width="3" height="7" fill="#1a3566" opacity="0.5"/>
            <rect x="78" y="29" width="3" height="7" fill="#1a3566" opacity="0.5"/>
            <line x1="68" y1="26" x2="86" y2="26" stroke="#1a3566" strokeWidth="1"/>
            <polygon points="77,20 69,24 85,24" fill="#1a3566" opacity="0.7"/>
            <path d="M55 45 A16 16 0 1 1 39 57" fill="none" stroke="#378ADD" strokeWidth="3" strokeLinecap="round"/>
            <polygon points="39,50 35,58 43,58" fill="#378ADD"/>
            <circle cx="47" cy="58" r="4.5" fill="#378ADD" opacity="0.7"/>
            <circle cx="55" cy="54" r="5.5" fill="#1a3566"/>
            <circle cx="63" cy="58" r="4.5" fill="#378ADD" opacity="0.7"/>
            <path d="M40 72 Q47 64 55 64 Q63 64 70 72" fill="#378ADD" opacity="0.5"/>
            <path d="M44 72 Q55 66 66 72" fill="none" stroke="#1a3566" strokeWidth="1.5"/>
            <ellipse cx="48" cy="80" rx="7" ry="3.5" fill="#C89A2E" opacity="0.85"/>
            <rect x="41" y="76" width="14" height="4" fill="#C89A2E" opacity="0.85"/>
            <ellipse cx="48" cy="76" rx="7" ry="3.5" fill="#e6b93a" opacity="0.9"/>
            <ellipse cx="57" cy="80" rx="7" ry="3.5" fill="#C89A2E" opacity="0.85"/>
            <rect x="50" y="76" width="14" height="4" fill="#C89A2E" opacity="0.85"/>
            <ellipse cx="57" cy="76" rx="7" ry="3.5" fill="#e6b93a" opacity="0.9"/>
            <text x="48" y="78.5" textAnchor="middle" fontSize="4" fill="#7a5c00" fontWeight="700">$</text>
            <text x="57" y="78.5" textAnchor="middle" fontSize="4" fill="#7a5c00" fontWeight="700">$</text>
            <polygon points="55,88 56.2,91.5 60,91.5 57,93.5 58.2,97 55,95 51.8,97 53,93.5 50,91.5 53.8,91.5" fill="#C89A2E"/>
          </svg>

          <div className="text-[22px] font-bold text-[#1a3566] tracking-[-0.5px] mt-2.5">
            MiCurso<span className="text-[#378ADD]">Al</span>Día
          </div>
          <div className="text-[12px] text-[#6b85a8] mt-[3px] mb-5">
            — Cuentas claras, comunidades unidas. —
          </div>
          <div className="w-full h-[0.5px] bg-[#d0d8e4] mb-5"></div>
          
          <div className="text-[15px] font-medium text-[#1a3566] self-start mb-4">
            Ingresa a tu cuenta
          </div>

          <div className="w-full mb-3.5">
            <label className="flex items-center gap-1.5 text-[11px] text-[#6b85a8] font-medium tracking-wide uppercase mb-1.5">
              <Lock className="w-3.5 h-3.5" /> Correo electrónico
            </label>
            <input 
              type="email" 
              placeholder="usuario@ejemplo.com"
              className="w-full h-[42px] border border-[#c5d0de] rounded-[10px] px-3.5 text-[14px] text-[#1a3566] bg-[#f7fafd] outline-none transition-colors focus:border-[#378ADD] focus:bg-white"
            />
          </div>

          <div className="w-full mb-3.5">
            <label className="flex items-center gap-1.5 text-[11px] text-[#6b85a8] font-medium tracking-wide uppercase mb-1.5">
              <Lock className="w-3.5 h-3.5" /> Contraseña
            </label>
            <input 
              type="password" 
              placeholder="••••••••"
              className="w-full h-[42px] border border-[#c5d0de] rounded-[10px] px-3.5 text-[14px] text-[#1a3566] bg-[#f7fafd] outline-none transition-colors focus:border-[#378ADD] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#6b85a8] font-medium tracking-wide uppercase mb-2 self-start">
            <GraduationCap className="w-3.5 h-3.5" /> Perfil de acceso
          </div>
          <div className="flex flex-wrap gap-2 w-full mb-4">
            {['Apoderado', 'Tesorero', 'Presidente', 'Secretario', 'Vicepresidente'].map(role => (
              <div 
                key={role} 
                onClick={() => setSelectedRole(role)}
                className={`px-3 py-1.5 rounded-full border text-[12px] font-medium cursor-pointer transition-all ${
                  selectedRole === role 
                    ? 'bg-[#1a3566] text-white border-[#1a3566]' 
                    : 'border-[#c5d0de] text-[#4a6080] bg-[#f0f4f8] hover:border-[#378ADD] hover:text-[#1a3566]'
                }`}
              >
                {role}
              </div>
            ))}
          </div>

          <div className="text-[12px] text-[#378ADD] self-end cursor-pointer hover:underline mb-4 mt-[-4px]">
            ¿Olvidaste tu contraseña?
          </div>

          <button 
            className="w-full h-[44px] bg-[#1a3566] hover:bg-[#22448a] text-white rounded-xl text-[15px] font-medium flex items-center justify-center gap-2 transition-colors mb-4"
            onClick={() => alert("La autenticación por correo está en desarrollo. Por favor usa 'Ingresar con Google'.")}
          >
            <Lock className="w-4 h-4" /> Ingresar con Contraseña
          </button>

          <div className="relative w-full flex items-center justify-center mb-4">
            <div className="absolute w-full h-[0.5px] bg-[#d0d8e4]"></div>
            <div className="relative bg-white px-2 text-[#6b85a8] text-[11px] font-medium uppercase">O ingresa con</div>
          </div>

          <div className="w-full mt-2 mb-2">
            <GoogleSignInButton text="Ingresar con Google" />
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
