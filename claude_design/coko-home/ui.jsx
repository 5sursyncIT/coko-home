/* global React */
// Coko-Home — shared icons + small UI primitives

const Icon = {
  whatsapp: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.6 14.3c-.3-.2-1.7-.8-2-.9-.3-.1-.5-.2-.7.2-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6 0-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.7-1.7-.9-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4 0 1.4 1.1 2.8 1.2 3 .2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.5-.4zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.3 5L2 22l5.2-1.4c1.5.8 3.1 1.2 4.8 1.2 5.5 0 10-4.5 10-10S17.5 2 12 2z"/>
    </svg>
  ),
  search: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7"/>
      <path d="m20 20-3.5-3.5"/>
    </svg>
  ),
  cart: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 4h2l2.5 11h11l2-8H6"/>
      <circle cx="9" cy="20" r="1.5"/>
      <circle cx="17" cy="20" r="1.5"/>
    </svg>
  ),
  menu: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M4 7h16M4 12h16M4 17h16"/>
    </svg>
  ),
  close: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6l-12 12"/>
    </svg>
  ),
  back: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 6l-6 6 6 6"/>
    </svg>
  ),
  arrow: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 5l7 7-7 7"/>
    </svg>
  ),
  filter: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M3 6h18M6 12h12M10 18h4"/>
    </svg>
  ),
  phone: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.33 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  ),
  pin: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  ),
  check: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5"/>
    </svg>
  ),
  truck: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 3h13v13H1zM14 8h4l3 3v5h-7"/>
      <circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>
    </svg>
  ),
  shield: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2 4 5v7c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V5z"/>
      <path d="m9 12 2 2 4-4"/>
    </svg>
  ),
  bolt: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor">
      <path d="M13 2 4 14h7l-1 8 9-12h-7z"/>
    </svg>
  ),
  star: (s = 14) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor">
      <path d="m12 2 3.1 6.3 7 1-5 4.9 1.2 7-6.3-3.3L5.7 21l1.2-7L2 9.3l7-1z"/>
    </svg>
  ),
  plus: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M12 5v14M5 12h14"/>
    </svg>
  ),
  minus: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M5 12h14"/>
    </svg>
  ),
  zoom: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6"/>
    </svg>
  ),
  share: (s = 18) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
      <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>
    </svg>
  ),
  heart: (s = 18, fill = false) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
  ),
  // Categories
  door: (s = 28) => (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <rect x="7" y="3" width="18" height="26" rx="1"/>
      <rect x="10" y="6" width="12" height="9"/>
      <rect x="10" y="17" width="12" height="9"/>
      <circle cx="20" cy="17" r=".8" fill="currentColor"/>
    </svg>
  ),
  window: (s = 28) => (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <rect x="4" y="5" width="24" height="22"/>
      <path d="M16 5v22M4 16h24"/>
    </svg>
  ),
  tile: (s = 28) => (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="4" y="4" width="11" height="11"/>
      <rect x="17" y="4" width="11" height="11"/>
      <rect x="4" y="17" width="11" height="11"/>
      <rect x="17" y="17" width="11" height="11"/>
    </svg>
  ),
  bath: (s = 28) => (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 17h24v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/>
      <path d="M8 17v-7a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3"/>
      <path d="M6 24l-1 4M26 24l1 4"/>
    </svg>
  ),
  electric: (s = 28) => (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="4" width="20" height="24" rx="2"/>
      <circle cx="13" cy="13" r="1.5" fill="currentColor"/>
      <circle cx="19" cy="13" r="1.5" fill="currentColor"/>
      <path d="M11 22h10"/>
    </svg>
  ),
  pipe: (s = 28) => (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M4 8h10a4 4 0 0 1 4 4v8a4 4 0 0 0 4 4h6"/>
      <path d="M4 6v4M4 6h4M28 22v4M28 26h-4"/>
    </svg>
  ),
};

// FCFA formatter
const fcfa = (n) => n.toLocaleString('fr-FR').replace(/\s/g, ' ') + ' F';

// WhatsApp button
function WAButton({ size = 'md', block = false, children = 'Commander sur WhatsApp', onClick }) {
  return (
    <button
      className={`ck-btn ck-btn-wa ${block ? 'ck-btn-block' : ''} ${size === 'sm' ? 'ck-btn-sm' : ''}`}
      onClick={onClick}
    >
      {Icon.whatsapp(size === 'sm' ? 14 : 18)}
      <span>{children}</span>
    </button>
  );
}

// Floating WA bubble
function WAFab({ onClick }) {
  return (
    <button className="ck-fab ck-wa-pulse" onClick={onClick} aria-label="WhatsApp">
      {Icon.whatsapp(26)}
    </button>
  );
}

// Logo
function Logo({ inverse = false, size = 'md' }) {
  const fs = size === 'lg' ? 22 : size === 'sm' ? 14 : 18;
  const color = inverse ? '#F4F1EC' : '#0E0E0E';
  const accent = '#C7501C';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: fs + 4, height: fs + 4,
        background: accent,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: 3,
      }}>
        <span style={{ color: 'white', fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: fs - 2, lineHeight: 1 }}>C</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 2, fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: fs, color, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
        <span>Coko</span>
        <span style={{ color: accent }}>·</span>
        <span>Home</span>
      </div>
    </div>
  );
}

// Toast manager (simple)
function useToast() {
  const [msg, setMsg] = React.useState(null);
  const show = (text, ms = 1800) => {
    setMsg(text);
    setTimeout(() => setMsg(null), ms);
  };
  const node = msg ? <div className="ck-toast ck-fade-up">{msg}</div> : null;
  return [show, node];
}

Object.assign(window, { Icon, fcfa, WAButton, WAFab, Logo, useToast });
