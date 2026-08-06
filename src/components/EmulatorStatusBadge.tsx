'use client';

import { useEffect, useState } from 'react';
import { checkEmulatorHealth, DATACONNECT_EMULATOR_HOST } from '@/lib/dataconnect-client';
import { Database, CheckCircle2, AlertTriangle } from 'lucide-react';

export function EmulatorStatusBadge() {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  const verify = async () => {
    const online = await checkEmulatorHealth();
    setIsOnline(online);
  };

  useEffect(() => {
    verify();
    const interval = setInterval(verify, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-medium">
      <Database className="w-3.5 h-3.5 text-sky-400" />
      <span className="text-slate-400 font-mono text-[11px]" title={DATACONNECT_EMULATOR_HOST}>
        {DATACONNECT_EMULATOR_HOST.replace('http://', '')}
      </span>
      {isOnline ? (
        <span className="flex items-center gap-1 text-emerald-400 font-bold text-[10px]">
          <CheckCircle2 className="w-3 h-3" />
          Conectado
        </span>
      ) : (
        <span className="flex items-center gap-1 text-slate-400 text-[10px]">
          <AlertTriangle className="w-3 h-3 text-amber-400" />
          Local
        </span>
      )}
    </div>
  );
}
