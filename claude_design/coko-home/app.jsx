/* global React, ReactDOM, IOSDevice, ScreenHome, ScreenCatalog, ScreenProduct, ScreenQuote, ScreenPayment, ScreenContact, useToast, TweaksPanel, useTweaks, TweakSection, TweakSelect, TweakColor, TweakRadio, TweakToggle */

const { useState, useEffect } = React;

const TWEAK_DEFAULS = /*EDITMODE-BEGIN*/{
  "primaryColor": "#C7501C",
  "heroVariant": "photo",
  "cardStyle": "tile",
  "waPlacement": "fab",
  "darkMode": false,
  "deviceFrame": "iphone"
}/*EDITMODE-END*/;

function App() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULS);
  const [route, setRoute] = useState({ name: 'home', params: {} });
  const [history, setHistory] = useState(['home']);
  const [quote, setQuote] = useState([]);
  const [showToast, toastNode] = useToast();

  useEffect(() => {
    document.documentElement.style.setProperty('--ck-ocre', tweaks.primaryColor);
  }, [tweaks.primaryColor]);

  const go = (name, params = {}) => {
    setRoute({ name, params });
    setHistory(h => [...h, name]);
  };

  const onWA = (msg) => {
    showToast('Ouverture de WhatsApp…');
    // In real app: window.open(`https://wa.me/221770000000?text=${encodeURIComponent(msg)}`)
  };

  const addToQuote = (p, qty = 1) => {
    setQuote(q => {
      const ex = q.find(x => x.p.id === p.id);
      if (ex) return q.map(x => x.p.id === p.id ? { ...x, qty: x.qty + qty } : x);
      return [...q, { p, qty }];
    });
  };
  const removeFromQuote = (id) => setQuote(q => q.filter(x => x.p.id !== id));
  const updateQuoteQty = (id, qty) => {
    if (qty < 1) return removeFromQuote(id);
    setQuote(q => q.map(x => x.p.id === id ? { ...x, qty } : x));
  };

  const screenProps = { go, onWA, toast: showToast, params: route.params, tweaks, addToQuote, removeFromQuote, updateQuoteQty, quote };

  let Screen;
  switch (route.name) {
    case 'home': Screen = <ScreenHome {...screenProps} />; break;
    case 'catalog': Screen = <ScreenCatalog {...screenProps} />; break;
    case 'product': Screen = <ScreenProduct {...screenProps} />; break;
    case 'quote': Screen = <ScreenQuote {...screenProps} />; break;
    case 'payment': Screen = <ScreenPayment {...screenProps} />; break;
    case 'contact': Screen = <ScreenContact {...screenProps} />; break;
    default: Screen = <ScreenHome {...screenProps} />;
  }

  // Screen labels for comments
  const labels = {
    home: '01 Accueil', catalog: '02 Catalogue', product: '03 Fiche produit',
    quote: '04 Devis', payment: '05 Paiement', contact: '06 Contact',
  };

  return (
    <div className={tweaks.darkMode ? 'ck-dark' : ''} style={{
      minHeight: '100vh',
      background: tweaks.darkMode ? '#0a0a0a' : 'var(--ck-paper-2)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px',
      transition: 'background .2s',
    }}>
      {/* Top nav rail (preview-only) */}
      <div style={{
        display: 'flex', gap: 4, marginBottom: 28, padding: 5,
        background: tweaks.darkMode ? '#1a1a1a' : 'var(--ck-white)',
        borderRadius: 999,
        boxShadow: '0 2px 10px rgba(0,0,0,.06)',
        flexWrap: 'wrap', justifyContent: 'center', maxWidth: 600,
      }}>
        {Object.entries(labels).map(([id, l]) => (
          <button key={id} onClick={() => go(id)} style={{
            border: 'none',
            background: route.name === id ? 'var(--ck-charcoal)' : 'transparent',
            color: route.name === id ? 'var(--ck-paper)' : (tweaks.darkMode ? '#ccc' : 'var(--ck-graphite)'),
            padding: '8px 14px', borderRadius: 999, cursor: 'pointer',
            fontFamily: 'var(--ck-font-mono)', fontSize: 11, fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase',
          }}>{l}</button>
        ))}
      </div>

      <div data-screen-label={labels[route.name]}>
        <IOSDevice width={390} height={812}>
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
            {Screen}
            {toastNode}
          </div>
        </IOSDevice>
      </div>

      <div style={{
        marginTop: 18,
        fontFamily: 'var(--ck-font-mono)', fontSize: 10,
        color: tweaks.darkMode ? '#666' : 'var(--ck-steel)',
        letterSpacing: '0.1em', textTransform: 'uppercase',
      }}>
        COKO·HOME — DAKAR · 2026 · {labels[route.name]}
      </div>

      <TweaksPanel title="Tweaks">
        <TweakSection title="Direction visuelle">
          <TweakColor label="Couleur principale (ocre)" value={tweaks.primaryColor} onChange={v => setTweak('primaryColor', v)} />
          <TweakRadio label="Hero" value={tweaks.heroVariant} options={[
            { value: 'photo', label: 'Photo' }, { value: 'split', label: 'Split' }, { value: 'minimal', label: 'Minimal' }
          ]} onChange={v => setTweak('heroVariant', v)} />
          <TweakToggle label="Mode sombre" value={tweaks.darkMode} onChange={v => setTweak('darkMode', v)} />
        </TweakSection>
        <TweakSection title="Conseils rapides">
          <TweakButton label="↺ Réinitialiser" onClick={() => setTweak({ primaryColor: '#C7501C', heroVariant: 'photo', darkMode: false })} />
          <TweakButton label="Ocre profond" onClick={() => setTweak('primaryColor', '#9E3D14')} secondary />
          <TweakButton label="Ocre jaune" onClick={() => setTweak('primaryColor', '#E8A317')} secondary />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
