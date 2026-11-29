'use client';
import { useState } from 'react';

type Status = 'idle' | 'submitting' | 'success' | 'error';

// Posts a form's data as JSON to one of the /api form routes, adding the
// honeypot and load-time fields every route uses for spam checks.
export function useFormSubmit(endpoint: string) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [loadedAt] = useState(() => Date.now());

  const submit = async (data: Record<string, unknown>) => {
    setStatus('submitting');
    setError('');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, website: honeypot, loadedAt }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Something went wrong.');
        setStatus('error');
        return false;
      }
      setStatus('success');
      return true;
    } catch {
      setError('Something went wrong. Please try again or contact us directly.');
      setStatus('error');
      return false;
    }
  };

  return { status, error, submit, honeypot, setHoneypot };
}
