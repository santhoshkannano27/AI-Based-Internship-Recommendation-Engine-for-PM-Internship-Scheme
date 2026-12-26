import React from 'react';
import { Sparkles } from 'lucide-react';

export default function LoadingSpinner({ fullScreen = false, label = 'Loading...' }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="relative flex h-12 w-12 items-center justify-center">
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
        <Sparkles className="h-5 w-5 text-purple-600" />
      </div>
      <p className="text-sm font-medium text-slate-600">{label}</p>
    </div>
  );

  if (fullScreen) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-50">{content}</div>;
  }
  return content;
}
