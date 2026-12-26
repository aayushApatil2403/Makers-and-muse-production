import React from 'react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  const icon =
    toast.tone === 'error' ? (
      <AlertCircle className="w-4 h-4 text-[#8B4429]" />
    ) : toast.tone === 'neutral' ? (
      <Info className="w-4 h-4 text-brown-warm" />
    ) : (
      <CheckCircle2 className="w-4 h-4 text-sage-deep" />
    );

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-fade-up">
      <div className="flex items-center gap-2.5 rounded-full bg-[#FFFDF9] border border-sand px-4 py-2.5 shadow-elevated text-sm text-brown-dark">
        {icon}
        <span className="font-medium">{toast.message}</span>
      </div>
    </div>
  );
}
