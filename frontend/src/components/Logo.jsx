import React from 'react';
import { BrainCircuit } from 'lucide-react';

export default function Logo({ light = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white shadow-soft`}
      >
        <BrainCircuit className="h-5 w-5" />
      </div>
      <div className="leading-tight">
        <span className={`${textSize} font-extrabold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
          Intern<span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">AI</span>
        </span>
        <span className={`block text-[10px] font-medium uppercase tracking-wider ${light ? 'text-indigo-200' : 'text-slate-400'}`}>
          Skill Match Demo
        </span>
      </div>
    </div>
  );
}
