'use client';

import { useCallback } from 'react';

const PHONE = process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER ?? '';
const GENERIC_MESSAGE = "Bonjour, j'ai une question concernant vos produits.";

type Context = 'product' | 'quote' | 'header' | 'floating' | 'footer';

interface Props {
  context: Context;
  productId?: string;
  message?: string;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}

export function WhatsappButton({
  context,
  productId,
  message,
  className,
  children,
  ariaLabel,
}: Props) {
  const text = message ?? GENERIC_MESSAGE;
  const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

  const handleClick = useCallback(() => {
    if (typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
      const body = new Blob([JSON.stringify({ context, productId })], {
        type: 'application/json',
      });
      navigator.sendBeacon('/api/track/whatsapp-click', body);
    }
  }, [context, productId]);

  return (
    <a
      href={url}
      onClick={handleClick}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={className}
    >
      {children}
    </a>
  );
}
