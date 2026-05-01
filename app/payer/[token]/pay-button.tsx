'use client';

import { useState } from 'react';

export function PayButton({ token }: { token: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handle = async () => {
    setPending(true);
    setError(null);
    try {
      const res = await fetch('/api/payment/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (!data.ok || !data.data?.redirectUrl) {
        setError(data.error?.message ?? "Impossible d'initier le paiement.");
        setPending(false);
        return;
      }
      window.location.href = data.data.redirectUrl;
    } catch {
      setError('Erreur réseau. Réessaye dans un instant.');
      setPending(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handle}
        disabled={pending}
        className="inline-flex w-full items-center justify-center h-14 px-6 rounded-lg bg-ocre-deep text-white font-bold text-base hover:bg-ocre transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {pending ? 'Redirection…' : 'Payer maintenant'}
      </button>
      {error && (
        <p className="rounded-lg bg-ocre-soft px-4 py-2.5 text-[13px] text-ocre-deep" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
