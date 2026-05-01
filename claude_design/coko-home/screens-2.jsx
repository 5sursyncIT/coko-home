/* global React, Icon, fcfa, WAButton, WAFab, Logo, CATEGORIES, PRODUCTS, getProduct, MobileHeader, ProductCardCompact */
// Coko-Home — Product detail, Quote, Payment, Contact

const { useState: useState2, useEffect: useEffect2, useMemo: useMemo2 } = React;

// ─────────────────────────────────────────────────────────────
// PRODUCT
// ─────────────────────────────────────────────────────────────
function ScreenProduct({ go, params, onWA, toast, addToQuote }) {
  const p = getProduct(params?.id) || PRODUCTS[0];
  const [activeImg, setActiveImg] = useState2(0);
  const [zoomOpen, setZoomOpen] = useState2(false);
  const [qty, setQty] = useState2(1);
  const [tab, setTab] = useState2('desc');

  const related = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--ck-paper)' }}>
      <MobileHeader onBack={() => go('catalog')} onCart={() => go('quote')} transparent />

      <div className="ck-scroll" style={{ flex: 1, marginTop: -56 }}>
        {/* Gallery */}
        <div style={{ position: 'relative', background: 'var(--ck-paper-2)' }}>
          <div className="ck-ph" style={{ height: 380, position: 'relative', fontSize: 11 }}>
            [ {p.ref} · IMAGE {activeImg + 1}/4 ]
            <button onClick={() => setZoomOpen(true)} style={{
              position: 'absolute', bottom: 14, right: 14, width: 40, height: 40, borderRadius: 20,
              background: 'rgba(255,255,255,.95)', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(0,0,0,.1)',
            }}>{Icon.zoom(18)}</button>
            <span className="ck-tag ck-tag-import" style={{ position: 'absolute', top: 70, left: 14 }}>
              IMPORTÉ · {p.origin.toUpperCase()}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, padding: 12, overflowX: 'auto' }} className="ck-no-scroll-bar">
            {[0,1,2,3].map(i => (
              <button key={i} onClick={() => setActiveImg(i)} className="ck-ph" style={{
                width: 64, height: 64, flex: '0 0 auto', cursor: 'pointer', fontSize: 8,
                border: activeImg === i ? '2px solid var(--ck-charcoal)' : '2px solid transparent',
                borderRadius: 4,
              }}>{i + 1}</button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div style={{ padding: '20px 16px 12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="ck-mono" style={{ fontSize: 11, color: 'var(--ck-steel)' }}>RÉF. {p.ref}</div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button style={{ background: 'none', border: '1px solid var(--ck-paper-3)', borderRadius: 6, padding: 6, cursor: 'pointer' }}>{Icon.heart(16)}</button>
              <button onClick={() => toast('Lien copié')} style={{ background: 'none', border: '1px solid var(--ck-paper-3)', borderRadius: 6, padding: 6, cursor: 'pointer' }}>{Icon.share(16)}</button>
            </div>
          </div>
          <h1 className="ck-display" style={{ fontSize: 30, margin: '6px 0 12px', color: 'var(--ck-charcoal)' }}>{p.name}</h1>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: 32, color: 'var(--ck-charcoal)' }}>
              {fcfa(p.price)}<span style={{ fontSize: 14, color: 'var(--ck-steel)', fontWeight: 500 }}>{p.unit || ''}</span>
            </div>
            {p.stock === 'in'
              ? <span className="ck-tag ck-tag-stock">● En stock</span>
              : <span className="ck-tag ck-tag-low">● Stock faible</span>}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 14, flexWrap: 'wrap' }}>
            <span className="ck-tag">{Icon.pin(11)} Dakar — Sacré-Cœur</span>
            <span className="ck-tag">{Icon.truck(11)} Livraison 24-48h</span>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ borderBottom: '1px solid var(--ck-paper-2)', display: 'flex', padding: '0 16px', marginTop: 8 }}>
          {[['desc','Description'],['specs','Caractéristiques'],['ship','Livraison']].map(([id, l]) => (
            <button key={id} onClick={() => setTab(id)} style={{
              border: 'none', background: 'none', padding: '12px 14px 12px 0', marginRight: 18,
              fontWeight: 600, fontSize: 13, cursor: 'pointer',
              color: tab === id ? 'var(--ck-charcoal)' : 'var(--ck-steel)',
              borderBottom: tab === id ? '2px solid var(--ck-ocre)' : '2px solid transparent',
              marginBottom: -1,
            }}>{l}</button>
          ))}
        </div>

        <div style={{ padding: '18px 16px' }}>
          {tab === 'desc' && (
            <div style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--ck-graphite)' }}>{p.desc}</div>
          )}
          {tab === 'specs' && (
            <div style={{ background: 'var(--ck-white)', border: '1px solid var(--ck-paper-2)', borderRadius: 8 }}>
              {p.specs.map(([k, v], i) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 14px', borderTop: i ? '1px solid var(--ck-paper-2)' : 'none' }}>
                  <span style={{ fontSize: 13, color: 'var(--ck-steel)' }}>{k}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>
          )}
          {tab === 'ship' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                ['truck', 'Livraison Dakar', 'Sous 24-48h ouvrées. Devis sur mesure pour la région.'],
                ['shield', 'Garantie 2 ans', 'Pièces et main-d\'œuvre sur défauts d\'usine.'],
                ['phone', 'Support technique', 'Pose et installation par nos partenaires.'],
              ].map(([i, t, d]) => (
                <div key={t} style={{ display: 'flex', gap: 12 }}>
                  <span style={{ color: 'var(--ck-ocre)', flex: '0 0 auto', paddingTop: 1 }}>{Icon[i](18)}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{t}</div>
                    <div style={{ fontSize: 13, color: 'var(--ck-steel)', marginTop: 2 }}>{d}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quantity */}
        <div style={{ padding: '0 16px 18px' }}>
          <label className="ck-label">Quantité</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--ck-white)', border: '1.5px solid var(--ck-paper-3)', borderRadius: 8, width: 'fit-content', padding: 4 }}>
            <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 36, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.minus(16)}</button>
            <span className="ck-mono" style={{ minWidth: 32, textAlign: 'center', fontWeight: 600 }}>{qty}</span>
            <button onClick={() => setQty(qty + 1)} style={{ width: 36, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.plus(16)}</button>
          </div>
        </div>

        {/* Related */}
        <div style={{ padding: '8px 0 100px' }}>
          <div style={{ padding: '0 16px', marginBottom: 12 }}>
            <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// Voir aussi</div>
            <h2 className="ck-display" style={{ fontSize: 22, margin: '4px 0 0' }}>Produits similaires</h2>
          </div>
          <div className="ck-no-scroll-bar" style={{ display: 'flex', gap: 10, padding: '4px 16px', overflowX: 'auto' }}>
            {related.map(r => <ProductCardCompact key={r.id} p={r} go={go} onWA={onWA} />)}
          </div>
        </div>
      </div>

      {/* Sticky bottom */}
      <div className="ck-bottom-bar">
        <button onClick={() => { addToQuote(p, qty); toast('Ajouté au devis'); }} className="ck-btn ck-btn-ghost" style={{ flex: '0 0 auto', width: 48, padding: 0 }}>
          {Icon.plus(20)}
        </button>
        <button onClick={() => onWA(`Bonjour, je commande : ${p.name} (${p.ref}) × ${qty}`)} className="ck-btn ck-btn-wa" style={{ flex: 1 }}>
          {Icon.whatsapp(18)} Commander · {fcfa(p.price * qty)}
        </button>
      </div>

      {/* Zoom modal */}
      {zoomOpen && (
        <div onClick={() => setZoomOpen(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.92)', zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="ck-ph ck-ph-dark" style={{ width: '92%', height: 460, fontSize: 11 }}>
            [ {p.ref} · ZOOM ]
          </div>
          <button onClick={() => setZoomOpen(false)} style={{ position: 'absolute', top: 60, right: 16, background: 'rgba(255,255,255,.15)', border: 'none', borderRadius: 20, width: 40, height: 40, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.close(18)}</button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// QUOTE / DEVIS
// ─────────────────────────────────────────────────────────────
function ScreenQuote({ go, onWA, toast, quote, removeFromQuote, updateQuoteQty }) {
  const [name, setName] = useState2('');
  const [phone, setPhone] = useState2('');
  const [city, setCity] = useState2('');
  const [need, setNeed] = useState2('');
  const [errors, setErrors] = useState2({});
  const [sent, setSent] = useState2(false);

  const total = useMemo2(() => quote.reduce((s, q) => s + q.p.price * q.qty, 0), [quote]);

  const submit = () => {
    const e = {};
    if (!name.trim()) e.name = true;
    if (!phone.trim() || phone.replace(/\D/g, '').length < 8) e.phone = true;
    if (!city.trim()) e.city = true;
    if (!need.trim() && quote.length === 0) e.need = true;
    setErrors(e);
    if (Object.keys(e).length) return;

    const msg = [
      `Bonjour Coko-Home,`,
      ``,
      `Je souhaite un devis :`,
      `Nom : ${name}`,
      `Téléphone : ${phone}`,
      `Ville : ${city}`,
      need ? `Besoin : ${need}` : '',
      ``,
      quote.length ? `Produits sélectionnés :` : '',
      ...quote.map(q => `• ${q.p.name} (${q.p.ref}) × ${q.qty} — ${fcfa(q.p.price * q.qty)}`),
      total ? `\nTotal indicatif : ${fcfa(total)}` : '',
    ].filter(Boolean).join('\n');

    onWA(msg);
    setSent(true);
    setTimeout(() => setSent(false), 2400);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <MobileHeader title="Demande de devis" onBack={() => go('home')} />
      <div className="ck-scroll" style={{ flex: 1, padding: '18px 16px 110px' }}>
        <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// Devis gratuit · Réponse {'<'} 1h</div>
        <h2 className="ck-display" style={{ fontSize: 28, margin: '6px 0 4px' }}>Parlons de votre chantier.</h2>
        <p style={{ color: 'var(--ck-steel)', fontSize: 14, marginTop: 6 }}>Tous les champs sont nécessaires. Réponse par WhatsApp.</p>

        {/* Quote items */}
        {quote.length > 0 && (
          <div style={{ background: 'var(--ck-white)', border: '1px solid var(--ck-paper-2)', borderRadius: 8, marginTop: 18, marginBottom: 6 }}>
            <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--ck-paper-2)', display: 'flex', justifyContent: 'space-between' }}>
              <div className="ck-eyebrow">// Sélection</div>
              <div className="ck-mono" style={{ fontSize: 11, color: 'var(--ck-steel)' }}>{quote.length} ARTICLE{quote.length > 1 ? 'S' : ''}</div>
            </div>
            {quote.map(q => (
              <div key={q.p.id} style={{ display: 'flex', gap: 10, padding: 12, borderTop: '1px solid var(--ck-paper-2)' }}>
                <div className="ck-ph" style={{ width: 56, height: 56, fontSize: 8, flex: '0 0 auto' }}>{q.p.ref}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>{q.p.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                    <div className="ck-mono" style={{ fontSize: 12, color: 'var(--ck-charcoal)', fontWeight: 600 }}>{fcfa(q.p.price * q.qty)}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <button onClick={() => updateQuoteQty(q.p.id, q.qty - 1)} style={{ width: 26, height: 26, borderRadius: 4, border: '1px solid var(--ck-paper-3)', background: 'white', cursor: 'pointer' }}>−</button>
                      <span className="ck-mono" style={{ width: 22, textAlign: 'center', fontSize: 12 }}>{q.qty}</span>
                      <button onClick={() => updateQuoteQty(q.p.id, q.qty + 1)} style={{ width: 26, height: 26, borderRadius: 4, border: '1px solid var(--ck-paper-3)', background: 'white', cursor: 'pointer' }}>+</button>
                      <button onClick={() => removeFromQuote(q.p.id)} style={{ marginLeft: 4, background: 'none', border: 'none', color: 'var(--ck-steel)', cursor: 'pointer', padding: 4 }}>{Icon.close(14)}</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div style={{ padding: '12px 14px', borderTop: '1px solid var(--ck-paper-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <div className="ck-eyebrow">Total indicatif</div>
              <div style={{ fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: 22 }}>{fcfa(total)}</div>
            </div>
          </div>
        )}

        {/* Form */}
        <div style={{ marginTop: 18 }}>
          <FormField label="Nom complet" required error={errors.name}>
            <input className={`ck-input ${errors.name ? 'ck-error' : ''}`} value={name} onChange={e => setName(e.target.value)} placeholder="Mamadou Diop" />
          </FormField>
          <FormField label="Téléphone" required error={errors.phone}>
            <input className={`ck-input ${errors.phone ? 'ck-error' : ''}`} value={phone} onChange={e => setPhone(e.target.value)} placeholder="+221 77 000 00 00" />
          </FormField>
          <FormField label="Ville / Chantier" required error={errors.city}>
            <input className={`ck-input ${errors.city ? 'ck-error' : ''}`} value={city} onChange={e => setCity(e.target.value)} placeholder="Dakar — Almadies" />
          </FormField>
          <FormField label={quote.length ? 'Précisions (facultatif)' : 'Description du besoin'} required={quote.length === 0} error={errors.need}>
            <textarea className={`ck-textarea ${errors.need ? 'ck-error' : ''}`} value={need} onChange={e => setNeed(e.target.value)} placeholder="Ex. : 4 portes intérieures + 2 fenêtres, livraison Almadies, pose souhaitée fin du mois." />
          </FormField>
        </div>
      </div>

      <div className="ck-bottom-bar">
        <button onClick={submit} className="ck-btn ck-btn-wa ck-btn-block">
          {Icon.whatsapp(18)} Envoyer via WhatsApp
        </button>
      </div>

      {sent && <div className="ck-toast ck-fade-up" style={{ background: 'var(--ck-wa)' }}>{Icon.check(14)} Envoyé sur WhatsApp</div>}
    </div>
  );
}

function FormField({ label, required, error, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label className="ck-label">
        {label} {required && <span style={{ color: 'var(--ck-ocre)' }}>*</span>}
        {error && <span style={{ marginLeft: 8, color: 'var(--ck-ocre)', textTransform: 'none', letterSpacing: 0 }}>requis</span>}
      </label>
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PAYMENT
// ─────────────────────────────────────────────────────────────
function ScreenPayment({ go, toast, quote }) {
  const [method, setMethod] = useState2('orange');
  const [phone, setPhone] = useState2('');
  const [step, setStep] = useState2('choose'); // choose | confirm | success
  const total = (quote || []).reduce((s, q) => s + q.p.price * q.qty, 0) || 145000;
  const fees = Math.round(total * 0.005);
  const grand = total + fees;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <MobileHeader title="Paiement" onBack={() => step === 'choose' ? go('quote') : setStep('choose')} />

      {step === 'success' ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px', textAlign: 'center' }}>
          <div style={{ width: 80, height: 80, borderRadius: 40, background: 'var(--ck-wa)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', marginBottom: 22 }}>{Icon.check(36)}</div>
          <h2 className="ck-display" style={{ fontSize: 32, margin: 0 }}>Paiement reçu.</h2>
          <p style={{ color: 'var(--ck-steel)', marginTop: 10, fontSize: 14 }}>Référence : <span className="ck-mono" style={{ color: 'var(--ck-charcoal)' }}>CK-26-04812</span></p>
          <div className="ck-card" style={{ width: '100%', maxWidth: 320, padding: 16, marginTop: 26, textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--ck-steel)' }}>Montant</span>
              <span className="ck-mono" style={{ fontWeight: 600 }}>{fcfa(grand)}</span>
            </div>
            <hr className="ck-rule" style={{ margin: '10px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--ck-steel)' }}>Méthode</span>
              <span style={{ fontWeight: 600 }}>{method === 'orange' ? 'Orange Money' : method === 'wave' ? 'Wave' : 'Carte bancaire'}</span>
            </div>
          </div>
          <button onClick={() => go('home')} className="ck-btn ck-btn-primary" style={{ marginTop: 28, minWidth: 200 }}>Retour à l'accueil</button>
        </div>
      ) : (
        <>
          <div className="ck-scroll" style={{ flex: 1, padding: '18px 16px 110px' }}>
            {/* Summary */}
            <div className="ck-card" style={{ padding: 16 }}>
              <div className="ck-eyebrow">// Résumé commande</div>
              <div style={{ marginTop: 10, fontSize: 13, color: 'var(--ck-graphite)' }}>
                {(quote && quote.length > 0)
                  ? quote.map(q => (
                    <div key={q.p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                      <span style={{ flex: 1, paddingRight: 10 }}>{q.p.name} <span style={{ color: 'var(--ck-steel)' }}>× {q.qty}</span></span>
                      <span className="ck-mono" style={{ fontWeight: 600 }}>{fcfa(q.p.price * q.qty)}</span>
                    </div>
                  ))
                  : <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                      <span>WC suspendu complet × 1</span><span className="ck-mono" style={{ fontWeight: 600 }}>{fcfa(145000)}</span>
                    </div>
                }
              </div>
              <hr className="ck-rule" style={{ margin: '10px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ck-steel)' }}>
                <span>Sous-total</span><span className="ck-mono">{fcfa(total)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ck-steel)', marginTop: 4 }}>
                <span>Frais service (0.5%)</span><span className="ck-mono">{fcfa(fees)}</span>
              </div>
              <hr className="ck-rule-strong" style={{ margin: '10px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div className="ck-eyebrow">Total</div>
                <div style={{ fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: 26 }}>{fcfa(grand)}</div>
              </div>
            </div>

            {/* Methods */}
            <div className="ck-eyebrow" style={{ marginTop: 22, marginBottom: 8 }}>// Méthode de paiement</div>
            {[
              { id: 'orange', name: 'Orange Money', d: '#FF6600', sub: 'Payez avec votre code secret' },
              { id: 'wave',   name: 'Wave',         d: '#1F9CFF', sub: 'Scan QR ou numéro' },
              { id: 'mtn',    name: 'MTN MoMo',     d: '#FFCC00', sub: 'Code USSD' },
              { id: 'card',   name: 'Carte bancaire', d: '#0E0E0E', sub: 'Visa · Mastercard' },
            ].map(m => (
              <button key={m.id} onClick={() => setMethod(m.id)} style={{
                width: '100%', textAlign: 'left', padding: 14, marginBottom: 8, cursor: 'pointer',
                background: 'var(--ck-white)',
                border: method === m.id ? '2px solid var(--ck-charcoal)' : '1px solid var(--ck-paper-2)',
                borderRadius: 8, display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <div style={{ width: 38, height: 38, background: m.d, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 11, flex: '0 0 auto', fontFamily: 'var(--ck-font-display)', fontStretch: '75%', textTransform: 'uppercase' }}>
                  {m.id === 'card' ? 'CB' : m.name.slice(0, 2)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{m.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--ck-steel)', marginTop: 2 }}>{m.sub}</div>
                </div>
                <div style={{
                  width: 20, height: 20, borderRadius: 10,
                  border: method === m.id ? '6px solid var(--ck-ocre)' : '2px solid var(--ck-paper-3)',
                }} />
              </button>
            ))}

            {/* Phone input */}
            {method !== 'card' && (
              <div style={{ marginTop: 14 }}>
                <label className="ck-label">Numéro {method === 'orange' ? 'Orange Money' : method === 'wave' ? 'Wave' : 'MTN MoMo'}</label>
                <input className="ck-input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+221 77 000 00 00" />
              </div>
            )}
            {method === 'card' && (
              <div style={{ marginTop: 14 }}>
                <label className="ck-label">Numéro de carte</label>
                <input className="ck-input ck-mono" placeholder="0000 0000 0000 0000" />
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <input className="ck-input ck-mono" placeholder="MM/AA" style={{ flex: 1 }} />
                  <input className="ck-input ck-mono" placeholder="CVV" style={{ flex: 1 }} />
                </div>
              </div>
            )}

            <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--ck-steel)' }}>
              {Icon.shield(14)} Paiement sécurisé · Chiffrement bout en bout
            </div>
          </div>

          <div className="ck-bottom-bar">
            <button onClick={() => setStep(step === 'choose' ? 'confirm' : 'success')} className="ck-btn ck-btn-ocre ck-btn-block">
              {step === 'choose' ? `Payer ${fcfa(grand)}` : 'Confirmer le paiement'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CONTACT
// ─────────────────────────────────────────────────────────────
function ScreenContact({ go, onWA }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <MobileHeader title="Contact" onBack={() => go('home')} />
      <div className="ck-scroll" style={{ flex: 1 }}>
        {/* Map placeholder */}
        <div className="ck-ph" style={{ height: 220, position: 'relative', fontSize: 10 }}>
          [ CARTE · DAKAR · SACRÉ-CŒUR 3 ]
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -100%)', color: 'var(--ck-ocre)' }}>
            {Icon.pin(36)}
          </div>
        </div>

        <div style={{ padding: '22px 16px' }}>
          <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// Showroom · Dakar</div>
          <h2 className="ck-display" style={{ fontSize: 28, margin: '6px 0 14px' }}>On vous écoute.</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 1, background: 'var(--ck-paper-3)', border: '1px solid var(--ck-paper-3)', borderRadius: 8, overflow: 'hidden' }}>
            {[
              { i: 'pin',   l: 'Adresse',   v: 'Sacré-Cœur 3, Villa N°8412\nDakar, Sénégal' },
              { i: 'phone', l: 'Téléphone', v: '+221 33 824 00 00', cta: () => window.open('tel:+221338240000') },
              { i: 'whatsapp', l: 'WhatsApp', v: '+221 77 000 00 00', cta: () => onWA('Bonjour Coko-Home') },
            ].map(r => (
              <div key={r.l} style={{ background: 'var(--ck-white)', padding: '16px 14px', display: 'flex', gap: 12 }}>
                <span style={{ color: 'var(--ck-ocre)', flex: '0 0 auto', paddingTop: 2 }}>{Icon[r.i](20)}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="ck-eyebrow" style={{ marginBottom: 2 }}>{r.l}</div>
                  <div style={{ fontSize: 14, color: 'var(--ck-charcoal)', whiteSpace: 'pre-line', fontWeight: 500 }}>{r.v}</div>
                </div>
                {r.cta && (
                  <button onClick={r.cta} className="ck-btn ck-btn-sm" style={{ background: 'var(--ck-charcoal)', color: 'var(--ck-paper)', alignSelf: 'center' }}>
                    {r.l === 'WhatsApp' ? 'Écrire' : 'Appeler'}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: 22 }}>
            <div className="ck-eyebrow" style={{ marginBottom: 8 }}>// Horaires</div>
            <div style={{ background: 'var(--ck-white)', padding: 14, border: '1px solid var(--ck-paper-2)', borderRadius: 8 }}>
              {[['Lun – Ven', '08:30 – 18:30'], ['Samedi', '09:00 – 16:00'], ['Dimanche', 'Fermé']].map(([d, h]) => (
                <div key={d} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13 }}>
                  <span style={{ color: 'var(--ck-steel)' }}>{d}</span>
                  <span className="ck-mono">{h}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 24, padding: '20px 18px', background: 'var(--ck-charcoal)', color: 'var(--ck-paper)', borderRadius: 10, position: 'relative', overflow: 'hidden' }}>
            <div className="ck-tape" style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
            <h3 className="ck-display" style={{ fontSize: 22, margin: '6px 0 8px' }}>Réponse rapide ?</h3>
            <p style={{ fontSize: 13, color: 'rgba(244,241,236,.7)', marginTop: 0 }}>Le plus efficace : WhatsApp. {'<'} 1h en moyenne.</p>
            <WAButton block onClick={() => onWA('Bonjour Coko-Home')}>Écrire sur WhatsApp</WAButton>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ScreenProduct, ScreenQuote, ScreenPayment, ScreenContact });
