'use client';

import { Database, CheckCircle2 } from 'lucide-react';
import { PROJECT_ID, SERVICE_ID } from '@/lib/dataconnect-client';

export function EmulatorStatusBadge() {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-medium backdrop-blur-sm">
      <Database className="w-3.5 h-3.5 text-sky-400" />
      <span className="text-slate-300 hidden sm:inline">DataConnect:</span>
      <span className="text-slate-400 font-mono text-[11px] truncate max-w-[120px]" title={`${SERVICE_ID} (${PROJECT_ID})`}>
        {SERVICE_ID}
      </span>
      <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
        <CheckCircle2 className="w-3 h-3" />
        <span className="font-semibold text-[10px]">Cloud Active</span>
      </span>
    </div>
  );
}
