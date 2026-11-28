import React from 'react';
import { useApp } from '../../contexts/AppContext';
import { CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toast } = useApp();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-[#606439] shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-[#E87916] shrink-0" />,
    error: <XCircle className="w-5 h-5 text-rose-600 shrink-0" />,
    info: <Info className="w-5 h-5 text-[#963C08] shrink-0" />,
  };

  const borderColors = {
    success: 'border-[#606439]/40 bg-[#FFF8EC] text-[#382619]',
    warning: 'border-[#E87916]/40 bg-[#FFF8EC] text-[#382619]',
    error: 'border-rose-300 bg-[#FFF8EC] text-[#382619]',
    info: 'border-[#963C08]/40 bg-[#FFF8EC] text-[#382619]',
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce-in max-w-sm">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border ${borderColors[toast.type]} backdrop-blur-sm`}
      >
        {icons[toast.type]}
        <p className="text-xs font-bold leading-snug">{toast.message}</p>
      </div>
    </div>
  );
};
