'use client';

import { Check, X } from 'lucide-react';

export interface ToastState {
  id: number;
  ok: boolean;
  message: string;
  code?: string;
  meta?: string;
}

export function Toast({ toast }: { toast: ToastState | null }) {
  if (!toast) return null;
  return (
    <div className={`xf-toast${toast.ok ? '' : ' is-error'}`} role="status" aria-live="polite">
      <span className="toast-tick" aria-hidden="true">
        {toast.ok ? <Check className="icon" /> : <X className="icon" />}
      </span>
      <span>{toast.message}</span>
      {toast.code && <code>{toast.code}</code>}
      {toast.meta && <span className="toast-meta">{toast.meta}</span>}
    </div>
  );
}
