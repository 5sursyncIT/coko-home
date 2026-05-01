/* global React, ReactDOM, Icon, fcfa, WAButton, Logo, CATEGORIES, PRODUCTS, getProduct, popularProducts, useToast, TweaksPanel, useTweaks, TweakSection, TweakColor, TweakRadio, TweakToggle, TweakButton */

const { useState: uS, useEffect: uE, useMemo: uM } = React;

const TWEAK_DEFAULS = /*EDITMODE-BEGIN*/{
  "primaryColor": "#C7501C",
  "darkMode": false
}/*EDITMODE-END*/;

// ─── Header ────────────────────────────────────────────────
function Header({ route, go, onWA }) {
  const items = [
    ['home', 'Accueil'], ['catalog', 'Catalogue'],
    ['quote', 'Devis'], ['contact', 'Contact'],
  ];
  return (
    <>
      <div className="web-utility">
        <div className="web-utility-inner">
          <div style={{ display: 'flex', gap: 24 }}>
            <span className="ucell">{Icon.pin(13)} <strong>Sacré-Cœur 3</strong>, Dakar</span>
            <span className="ucell hide-sm">{Icon.phone(13)} <strong>+221 33 824 00 00</strong></span>
            <span className="ucell hide-sm">{Icon.bolt(13)} Réponse {'<'} 1h</span>
          </div>
          <div style={{ display: 'flex', gap: 18 }}>
            <span className="ucell hide-sm">FR · FCFA</span>
            <span className="ucell" style={{ color: 'var(--ck-ocre)' }}>// 312 RÉFÉRENCES EN STOCK</span>
          </div>
        </div>
      </div>
      <header className="web-header">
        <div className="web-header-inner">
          <a onClick={() => go('home')} style={{ cursor: 'pointer' }}><Logo size="lg" /></a>
          <nav className="web-nav">
            {items.map(([id, l]) => (
              <button key={id} onClick={() => go(id)} className={route === id ? 'active' : ''}>{l}</button>
            ))}
          </nav>
          <div className="web-search-bar">
            {Icon.search(16)}
            <input placeholder="Rechercher : porte, carrelage, mitigeur…" onFocus={() => go('catalog')} />
          </div>
          <button onClick={() => onWA('Bonjour Coko-Home')} className="ck-btn ck-btn-wa">
            {Icon.whatsapp(16)} WhatsApp
          </button>
        </div>
      </header>
    </>
  );
}

// ─── HOME ──────────────────────────────────────────────────
function Home({ go, onWA }) {
  return (
    <>
      <section className="web-hero">
        <div className="web-hero-photo" />
        <div className="web-hero-overlay" />
        <div className="ck-tape" style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
        <div className="web-hero-inner">
          <div>
            <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// COKO·HOME — DAKAR · SÉNÉGAL</div>
            <h1>
              Tout pour<br />votre second<br /><span className="accent">œuvre.</span>
            </h1>
            <div style={{ fontSize: 17, color: 'rgba(255,255,255,.78)', marginTop: 22, maxWidth: 520, lineHeight: 1.5 }}>
              Portes, fenêtres, carrelage, sanitaires, électricité, plomberie. <br />
              Importation directe Turquie · Italie · Espagne · Chine. Au meilleur prix.
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 32, flexWrap: 'wrap' }}>
              <button onClick={() => go('catalog')} className="ck-btn ck-btn-ocre" style={{ height: 54, padding: '0 26px', fontSize: 16 }}>
                Voir les produits {Icon.arrow(18)}
              </button>
              <button onClick={() => onWA('Bonjour Coko-Home, je voudrais un devis.')} className="ck-btn ck-btn-wa" style={{ height: 54, padding: '0 26px', fontSize: 16 }}>
                {Icon.whatsapp(18)} Demander un devis
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-end' }}>
            {[
              ['312', 'Références en stock'],
              ['<1h', 'Réponse WhatsApp'],
              ['24-48h', 'Livraison Dakar'],
            ].map(([n, l]) => (
              <div key={l} style={{
                background: 'rgba(244,241,236,.08)',
                border: '1px solid rgba(244,241,236,.15)',
                borderRadius: 8, padding: '14px 18px', minWidth: 220, backdropFilter: 'blur(8px)',
              }}>
                <div style={{ fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: 36, color: 'var(--ck-ocre)', lineHeight: 1 }}>{n}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,.7)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'var(--ck-font-mono)' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <div className="web-trust">
        <div className="web-trust-inner">
          {[
            ['shield', 'Importé qualité', 'Turquie · Italie · Espagne · Chine'],
            ['bolt',   'Réponse rapide', 'WhatsApp en moins d\'une heure'],
            ['truck',  'Livraison Dakar', '24-48h sur stock'],
            ['check',  'Devis gratuit', 'Conseil technique inclus'],
          ].map(([i, t, s]) => (
            <div key={t} className="web-trust-item">
              <span className="icon">{Icon[i](32)}</span>
              <div><div className="label">{t}</div><div className="sub">{s}</div></div>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section className="web-section">
        <div className="web-section-head">
          <div>
            <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// 01 — Catégories</div>
            <h2>Tout pour le<br />second œuvre.</h2>
          </div>
          <button onClick={() => go('catalog')} className="ck-btn ck-btn-ghost">
            Voir tout le catalogue {Icon.arrow(16)}
          </button>
        </div>
        <div className="web-cats">
          {CATEGORIES.map(c => (
            <button key={c.id} onClick={() => go('catalog', { cat: c.id })} className="web-cat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span className="ck-stamp">{c.ref}</span>
                <span className="cat-icon">{Icon[c.icon](36)}</span>
              </div>
              <div>
                <div className="cat-name">{c.label}</div>
                <div style={{ fontSize: 12, color: 'var(--ck-steel)', fontFamily: 'var(--ck-font-mono)', marginTop: 4 }}>{c.count} réf.</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Popular */}
      <section className="web-section" style={{ paddingTop: 0 }}>
        <div className="web-section-head">
          <div>
            <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// 02 — Populaires</div>
            <h2>Les plus demandés.</h2>
          </div>
        </div>
        <div className="web-products-grid">
          {popularProducts().map(p => <WebProductCard key={p.id} p={p} go={go} onWA={onWA} />)}
        </div>
      </section>

      {/* Args */}
      <div className="web-args">
        <div className="web-section" style={{ padding: '0 32px' }}>
          <div className="web-section-head">
            <div>
              <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// 03 — Pourquoi nous</div>
              <h2>Pourquoi<br />Coko-Home.</h2>
            </div>
          </div>
        </div>
        <div className="web-args-grid">
          {[
            ['01', 'Importation directe', 'Turquie · Italie · Espagne · Chine. Pas d\'intermédiaire, prix d\'usine.'],
            ['02', 'Stock à Dakar', 'Plus de 300 références prêtes à livrer depuis notre entrepôt.'],
            ['03', 'Devis WhatsApp', 'Réponse en moins d\'une heure ouvrée. Photos et conseil technique inclus.'],
            ['04', 'Livraison chantier', 'Dakar et région. Devis livraison sur demande.'],
          ].map(([n, t, d]) => (
            <div key={n} className="web-arg">
              <div className="num">{n}</div>
              <div className="t">{t}</div>
              <div className="d">{d}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="web-cta-big">
        <div className="ck-tape" />
        <div className="web-cta-big-inner">
          <div>
            <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// Devis gratuit</div>
            <h2>Décrivez votre chantier.<br />On chiffre tout.</h2>
            <div style={{ fontSize: 16, color: 'rgba(244,241,236,.7)', maxWidth: 560 }}>
              Envoyez vos plans, photos ou simplement votre besoin. Notre équipe vous répond en moins d'une heure ouvrée sur WhatsApp.
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button onClick={() => onWA('Bonjour Coko-Home, je voudrais un devis pour mon chantier.')} className="ck-btn ck-btn-wa" style={{ height: 56, fontSize: 16 }}>
              {Icon.whatsapp(20)} Demander un devis WhatsApp
            </button>
            <button onClick={() => go('quote')} className="ck-btn ck-btn-ghost" style={{ height: 56, fontSize: 16, borderColor: 'rgba(244,241,236,.4)', color: 'var(--ck-paper)' }}>
              Formulaire détaillé
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function WebProductCard({ p, go, onWA }) {
  return (
    <div className="web-product" onClick={() => go('product', { id: p.id })}>
      <div className="web-product-img">
        [ {p.ref} ]
        <span className={`ck-tag ${p.stock === 'in' ? 'ck-tag-stock' : 'ck-tag-low'}`} style={{ position: 'absolute', top: 12, left: 12 }}>
          ● {p.stock === 'in' ? 'En stock' : 'Stock faible'}
        </span>
        <span className="ck-tag ck-tag-import" style={{ position: 'absolute', top: 12, right: 12 }}>{p.origin}</span>
      </div>
      <div className="web-product-info">
        <div className="web-product-meta">
          <span>{p.ref}</span><span>{p.dim}</span>
        </div>
        <div className="web-product-name">{p.name}</div>
        <div className="web-product-price">{fcfa(p.price)}<small>{p.unit || ''}</small></div>
        <button onClick={e => { e.stopPropagation(); onWA(`Bonjour, je suis intéressé par ${p.name} (${p.ref}).`); }}
          className="ck-btn ck-btn-wa">
          {Icon.whatsapp(16)} Commander
        </button>
      </div>
    </div>
  );
}

// ─── CATALOG ───────────────────────────────────────────────
function Catalog({ go, params, onWA }) {
  const [cat, setCat] = uS(params?.cat || 'all');
  const [query, setQuery] = uS('');
  const [origin, setOrigin] = uS('all');
  const [stockOnly, setStockOnly] = uS(false);
  const [sort, setSort] = uS('pop');

  const filtered = uM(() => {
    let l = PRODUCTS;
    if (cat !== 'all') l = l.filter(p => p.cat === cat);
    if (query.trim()) {
      const q = query.toLowerCase();
      l = l.filter(p => p.name.toLowerCase().includes(q) || p.ref.toLowerCase().includes(q));
    }
    if (origin !== 'all') l = l.filter(p => p.origin === origin);
    if (stockOnly) l = l.filter(p => p.stock === 'in');
    if (sort === 'price-asc') l = [...l].sort((a,b) => a.price - b.price);
    if (sort === 'price-desc') l = [...l].sort((a,b) => b.price - a.price);
    return l;
  }, [cat, query, origin, stockOnly, sort]);

  const origins = ['all', ...new Set(PRODUCTS.map(p => p.origin))];

  return (
    <div className="web-catalog-shell">
      <aside className="web-filters">
        <h3>Catégorie</h3>
        <div className="web-filter-list">
          <button className={`web-filter-item ${cat === 'all' ? 'active' : ''}`} onClick={() => setCat('all')}>
            <span>Toutes</span><span className="count">{PRODUCTS.length}</span>
          </button>
          {CATEGORIES.map(c => (
            <button key={c.id} className={`web-filter-item ${cat === c.id ? 'active' : ''}`} onClick={() => setCat(c.id)}>
              <span>{c.label}</span><span className="count">{c.count}</span>
            </button>
          ))}
        </div>

        <hr className="ck-rule" style={{ margin: '22px 0' }} />
        <h3 style={{ marginTop: 0, marginBottom: 10 }}>Origine</h3>
        <div className="web-filter-list">
          {origins.map(o => (
            <button key={o} className={`web-filter-item ${origin === o ? 'active' : ''}`} onClick={() => setOrigin(o)}>
              {o === 'all' ? 'Toutes' : o}
            </button>
          ))}
        </div>

        <hr className="ck-rule" style={{ margin: '22px 0' }} />
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
          <input type="checkbox" checked={stockOnly} onChange={e => setStockOnly(e.target.checked)} style={{ accentColor: 'var(--ck-ocre)', width: 16, height: 16 }} />
          En stock uniquement
        </label>
      </aside>

      <main className="web-catalog-main">
        <div style={{ marginBottom: 18 }}>
          <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// Catalogue</div>
          <h1 style={{ fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: 44, margin: '6px 0 0', textTransform: 'uppercase', letterSpacing: '-0.02em' }}>
            {cat === 'all' ? 'Tous les produits' : CATEGORIES.find(c => c.id === cat).label}
          </h1>
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          <div className="web-search-bar" style={{ flex: 1, maxWidth: 'none' }}>
            {Icon.search(16)}
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher une référence…" />
          </div>
        </div>

        <div className="web-catalog-toolbar">
          <div className="web-catalog-results">{filtered.length} RÉF.</div>
          <select className="ck-select" style={{ width: 'auto', height: 38, fontSize: 13 }} value={sort} onChange={e => setSort(e.target.value)}>
            <option value="pop">Pertinence</option>
            <option value="price-asc">Prix ↑</option>
            <option value="price-desc">Prix ↓</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: 80, textAlign: 'center', color: 'var(--ck-steel)' }}>
            <div className="ck-eyebrow">// Aucun résultat</div>
            <div style={{ marginTop: 8 }}>Essayez d'élargir vos filtres.</div>
          </div>
        ) : (
          <div className="web-products-grid">
            {filtered.map(p => <WebProductCard key={p.id} p={p} go={go} onWA={onWA} />)}
          </div>
        )}
      </main>
    </div>
  );
}

// ─── PRODUCT ───────────────────────────────────────────────
function Product({ go, params, onWA, addToQuote, toast }) {
  const p = getProduct(params?.id) || PRODUCTS[0];
  const [img, setImg] = uS(0);
  const [qty, setQty] = uS(1);
  const cat = CATEGORIES.find(c => c.id === p.cat);

  return (
    <div className="web-product-shell">
      <div className="web-product-breadcrumb">
        <a onClick={() => go('home')}>Accueil</a> / <a onClick={() => go('catalog')}>Catalogue</a> / <a onClick={() => go('catalog', { cat: p.cat })}>{cat.label}</a> / <span style={{ color: 'var(--ck-charcoal)' }}>{p.name}</span>
      </div>

      <div className="web-product-detail">
        <div className="web-product-gallery">
          <div className="main-img">
            [ {p.ref} · IMAGE {img + 1}/4 ]
            <span className="ck-tag ck-tag-import" style={{ position: 'absolute', top: 18, left: 18 }}>IMPORTÉ · {p.origin.toUpperCase()}</span>
          </div>
          <div className="thumbs">
            {[0,1,2,3].map(i => (
              <div key={i} onClick={() => setImg(i)} className={`thumb ${img === i ? 'active' : ''}`}>{i + 1}</div>
            ))}
          </div>
        </div>

        <div className="web-product-side">
          <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// {p.ref}</div>
          <h1>{p.name}</h1>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 18 }}>
            <span className="price">{fcfa(p.price)}<small style={{ fontSize: 16, color: 'var(--ck-steel)', fontWeight: 500 }}>{p.unit || ''}</small></span>
            <span className={`ck-tag ${p.stock === 'in' ? 'ck-tag-stock' : 'ck-tag-low'}`}>● {p.stock === 'in' ? 'En stock' : 'Stock faible'}</span>
          </div>
          <p style={{ color: 'var(--ck-graphite)', lineHeight: 1.6, fontSize: 15 }}>{p.desc}</p>

          <div className="web-specs" style={{ marginTop: 22 }}>
            {p.specs.map(([k, v]) => (
              <div key={k} className="row"><span className="k">{k}</span><span className="v">{v}</span></div>
            ))}
          </div>

          <div style={{ marginTop: 22 }}>
            <div className="ck-label">Quantité</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--ck-white)', border: '1.5px solid var(--ck-paper-3)', borderRadius: 8, width: 'fit-content', padding: 4 }}>
              <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 40, height: 40, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.minus(16)}</button>
              <span className="ck-mono" style={{ minWidth: 40, textAlign: 'center', fontWeight: 600 }}>{qty}</span>
              <button onClick={() => setQty(qty + 1)} style={{ width: 40, height: 40, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.plus(16)}</button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
            <button onClick={() => onWA(`Bonjour, je commande : ${p.name} (${p.ref}) × ${qty}`)} className="ck-btn ck-btn-wa" style={{ flex: 1, height: 56, fontSize: 16 }}>
              {Icon.whatsapp(18)} Commander · {fcfa(p.price * qty)}
            </button>
            <button onClick={() => { addToQuote(p, qty); toast('Ajouté au devis'); }} className="ck-btn ck-btn-ghost" style={{ height: 56, padding: '0 22px' }}>
              {Icon.plus(18)} Devis
            </button>
          </div>

          <div style={{ marginTop: 24, display: 'flex', gap: 22, fontSize: 13, color: 'var(--ck-steel)', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{Icon.truck(14)} Livraison 24-48h Dakar</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{Icon.shield(14)} Garantie 2 ans</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{Icon.bolt(14)} Réponse {'<'} 1h</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── QUOTE ─────────────────────────────────────────────────
function Quote({ go, onWA, quote, removeFromQuote, updateQuoteQty, toast }) {
  const [name, setName] = uS('');
  const [phone, setPhone] = uS('');
  const [city, setCity] = uS('');
  const [need, setNeed] = uS('');
  const [errs, setErrs] = uS({});

  const total = quote.reduce((s, q) => s + q.p.price * q.qty, 0);

  const submit = () => {
    const e = {};
    if (!name.trim()) e.name = true;
    if (!phone.trim() || phone.replace(/\D/g, '').length < 8) e.phone = true;
    if (!city.trim()) e.city = true;
    if (!need.trim() && quote.length === 0) e.need = true;
    setErrs(e);
    if (Object.keys(e).length) return;
    const msg = [`Bonjour Coko-Home,`, ``, `Demande de devis :`, `Nom : ${name}`, `Téléphone : ${phone}`, `Ville : ${city}`, need ? `Besoin : ${need}` : '', ``, quote.length ? `Produits :` : '', ...quote.map(q => `• ${q.p.name} (${q.p.ref}) × ${q.qty} — ${fcfa(q.p.price * q.qty)}`), total ? `\nTotal indicatif : ${fcfa(total)}` : ''].filter(Boolean).join('\n');
    onWA(msg);
    toast('Envoyé sur WhatsApp');
  };

  return (
    <div className="web-narrow">
      <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// Devis gratuit · Réponse {'<'} 1h</div>
      <h1>Parlons de votre chantier.</h1>
      <p style={{ color: 'var(--ck-steel)', fontSize: 16 }}>Décrivez votre besoin. Nous vous répondons en moins d'une heure ouvrée sur WhatsApp.</p>

      {quote.length > 0 && (
        <div className="ck-card" style={{ marginTop: 30, padding: 0 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--ck-paper-2)', display: 'flex', justifyContent: 'space-between' }}>
            <div className="ck-eyebrow">// Sélection</div>
            <div className="ck-mono" style={{ fontSize: 11, color: 'var(--ck-steel)' }}>{quote.length} ARTICLE{quote.length > 1 ? 'S' : ''}</div>
          </div>
          {quote.map(q => (
            <div key={q.p.id} style={{ display: 'flex', gap: 14, padding: 16, borderTop: '1px solid var(--ck-paper-2)' }}>
              <div className="ck-ph" style={{ width: 70, height: 70, fontSize: 9, flex: '0 0 auto' }}>{q.p.ref}</div>
              <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{q.p.name}</div>
                  <div className="ck-mono" style={{ fontSize: 11, color: 'var(--ck-steel)', marginTop: 4 }}>{q.p.ref} · {fcfa(q.p.price)}{q.p.unit || ''}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button onClick={() => updateQuoteQty(q.p.id, q.qty - 1)} style={{ width: 30, height: 30, borderRadius: 4, border: '1px solid var(--ck-paper-3)', background: 'white', cursor: 'pointer' }}>−</button>
                  <span className="ck-mono" style={{ width: 28, textAlign: 'center' }}>{q.qty}</span>
                  <button onClick={() => updateQuoteQty(q.p.id, q.qty + 1)} style={{ width: 30, height: 30, borderRadius: 4, border: '1px solid var(--ck-paper-3)', background: 'white', cursor: 'pointer' }}>+</button>
                  <div style={{ minWidth: 110, textAlign: 'right', fontFamily: 'var(--ck-font-mono)', fontWeight: 600 }}>{fcfa(q.p.price * q.qty)}</div>
                  <button onClick={() => removeFromQuote(q.p.id)} style={{ background: 'none', border: 'none', color: 'var(--ck-steel)', cursor: 'pointer', padding: 6 }}>{Icon.close(14)}</button>
                </div>
              </div>
            </div>
          ))}
          <div style={{ padding: '16px 20px', borderTop: '2px solid var(--ck-charcoal)', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div className="ck-eyebrow">Total indicatif</div>
            <div style={{ fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: 28 }}>{fcfa(total)}</div>
          </div>
        </div>
      )}

      <div style={{ marginTop: 30, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Field label="Nom complet" req err={errs.name}>
          <input className={`ck-input ${errs.name ? 'ck-error' : ''}`} value={name} onChange={e => setName(e.target.value)} placeholder="Mamadou Diop" />
        </Field>
        <Field label="Téléphone" req err={errs.phone}>
          <input className={`ck-input ${errs.phone ? 'ck-error' : ''}`} value={phone} onChange={e => setPhone(e.target.value)} placeholder="+221 77 000 00 00" />
        </Field>
        <Field label="Ville / Chantier" req err={errs.city}>
          <input className={`ck-input ${errs.city ? 'ck-error' : ''}`} value={city} onChange={e => setCity(e.target.value)} placeholder="Dakar — Almadies" />
        </Field>
        <Field label="Délai souhaité">
          <select className="ck-select"><option>Pas pressé</option><option>Cette semaine</option><option>Ce mois</option><option>Urgent</option></select>
        </Field>
      </div>
      <div style={{ marginTop: 16 }}>
        <Field label={quote.length ? 'Précisions (facultatif)' : 'Description du besoin'} req={quote.length === 0} err={errs.need}>
          <textarea className={`ck-textarea ${errs.need ? 'ck-error' : ''}`} value={need} onChange={e => setNeed(e.target.value)} placeholder="Ex. : 4 portes intérieures + 2 fenêtres, livraison Almadies, pose souhaitée fin du mois." />
        </Field>
      </div>

      <button onClick={submit} className="ck-btn ck-btn-wa" style={{ marginTop: 20, height: 56, fontSize: 16, padding: '0 28px' }}>
        {Icon.whatsapp(20)} Envoyer via WhatsApp
      </button>
    </div>
  );
}

function Field({ label, req, err, children }) {
  return (
    <div>
      <label className="ck-label">
        {label} {req && <span style={{ color: 'var(--ck-ocre)' }}>*</span>}
        {err && <span style={{ marginLeft: 8, color: 'var(--ck-ocre)', textTransform: 'none', letterSpacing: 0 }}>requis</span>}
      </label>
      {children}
    </div>
  );
}

// ─── CONTACT ───────────────────────────────────────────────
function Contact({ onWA }) {
  return (
    <div className="web-narrow">
      <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// Showroom · Dakar</div>
      <h1>On vous écoute.</h1>
      <p style={{ color: 'var(--ck-steel)', fontSize: 16 }}>Passez au showroom, appelez-nous, ou écrivez-nous sur WhatsApp.</p>

      <div className="ck-ph" style={{ height: 280, marginTop: 30, borderRadius: 8, position: 'relative' }}>
        [ CARTE · DAKAR · SACRÉ-CŒUR 3 ]
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -100%)', color: 'var(--ck-ocre)' }}>
          {Icon.pin(44)}
        </div>
      </div>

      <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        {[
          { i: 'pin', l: 'Adresse', v: 'Sacré-Cœur 3, Villa N°8412\nDakar, Sénégal' },
          { i: 'phone', l: 'Téléphone', v: '+221 33 824 00 00' },
          { i: 'whatsapp', l: 'WhatsApp', v: '+221 77 000 00 00', cta: () => onWA('Bonjour Coko-Home') },
        ].map(r => (
          <div key={r.l} className="ck-card" style={{ padding: 22 }}>
            <span style={{ color: 'var(--ck-ocre)' }}>{Icon[r.i](24)}</span>
            <div className="ck-eyebrow" style={{ marginTop: 14 }}>{r.l}</div>
            <div style={{ fontSize: 15, fontWeight: 500, marginTop: 4, whiteSpace: 'pre-line' }}>{r.v}</div>
            {r.cta && <button onClick={r.cta} className="ck-btn ck-btn-wa ck-btn-sm" style={{ marginTop: 14 }}>{Icon.whatsapp(14)} Écrire</button>}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 28 }}>
        <div className="ck-eyebrow" style={{ marginBottom: 10 }}>// Horaires</div>
        <div className="ck-card" style={{ padding: 0 }}>
          {[['Lundi – Vendredi', '08:30 – 18:30'], ['Samedi', '09:00 – 16:00'], ['Dimanche', 'Fermé']].map(([d, h], i) => (
            <div key={d} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 22px', borderTop: i ? '1px solid var(--ck-paper-2)' : 'none', fontSize: 15 }}>
              <span style={{ color: 'var(--ck-steel)' }}>{d}</span>
              <span className="ck-mono" style={{ fontWeight: 500 }}>{h}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Footer ────────────────────────────────────────────────
function Footer({ go, onWA }) {
  return (
    <footer className="web-footer">
      <div className="web-footer-inner">
        <div>
          <Logo inverse size="lg" />
          <div style={{ marginTop: 16, fontSize: 13, lineHeight: 1.6, maxWidth: 320 }}>
            Plateforme d'importation et de distribution de matériaux de second œuvre.
            Importation directe Turquie · Italie · Espagne · Chine.
          </div>
          <div style={{ marginTop: 18, display: 'flex', gap: 8 }}>
            <button onClick={() => onWA('Bonjour Coko-Home')} className="ck-btn ck-btn-wa ck-btn-sm">{Icon.whatsapp(14)} WhatsApp</button>
          </div>
        </div>
        <div>
          <h4>Catalogue</h4>
          <ul>
            {CATEGORIES.map(c => <li key={c.id}><a onClick={() => go('catalog', { cat: c.id })}>{c.label}</a></li>)}
          </ul>
        </div>
        <div>
          <h4>Service</h4>
          <ul>
            <li><a onClick={() => go('quote')}>Demander un devis</a></li>
            <li><a onClick={() => go('contact')}>Contact</a></li>
            <li><a>Livraison</a></li>
            <li><a>Garantie</a></li>
          </ul>
        </div>
        <div>
          <h4>Contact</h4>
          <ul>
            <li>Sacré-Cœur 3</li>
            <li>Dakar, Sénégal</li>
            <li>+221 33 824 00 00</li>
            <li>+221 77 000 00 00</li>
          </ul>
        </div>
      </div>
      <div className="web-footer-bottom">
        <span>COKO·HOME — DAKAR · 2026</span>
        <span>// SECOND ŒUVRE · IMPORTATION DIRECTE</span>
      </div>
    </footer>
  );
}

// ─── App ───────────────────────────────────────────────────
function WebApp() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULS);
  const [route, setRoute] = uS({ name: 'home', params: {} });
  const [quote, setQuote] = uS([]);
  const [showToast, toastNode] = useToast();

  uE(() => {
    document.documentElement.style.setProperty('--ck-ocre', tweaks.primaryColor);
    if (tweaks.darkMode) document.body.classList.add('ck-dark');
    else document.body.classList.remove('ck-dark');
  }, [tweaks.primaryColor, tweaks.darkMode]);

  const go = (name, params = {}) => {
    setRoute({ name, params });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const onWA = (msg) => showToast('Ouverture de WhatsApp…');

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

  const props = { go, onWA, params: route.params, quote, addToQuote, removeFromQuote, updateQuoteQty, toast: showToast };

  let Page;
  if (route.name === 'home') Page = <Home {...props} />;
  else if (route.name === 'catalog') Page = <Catalog {...props} />;
  else if (route.name === 'product') Page = <Product {...props} />;
  else if (route.name === 'quote') Page = <Quote {...props} />;
  else if (route.name === 'contact') Page = <Contact {...props} />;
  else Page = <Home {...props} />;

  return (
    <div className="web-shell">
      <Header route={route.name} go={go} onWA={onWA} />
      <main data-screen-label={route.name} style={{ flex: 1 }}>{Page}</main>
      <Footer go={go} onWA={onWA} />

      <button className="web-fab ck-wa-pulse" onClick={() => onWA('Bonjour Coko-Home')}>
        {Icon.whatsapp(28)}
      </button>

      {toastNode && <div style={{ position: 'fixed', bottom: 100, left: '50%', transform: 'translateX(-50%)', zIndex: 100 }}>{toastNode}</div>}

      <TweaksPanel title="Tweaks">
        <TweakSection title="Direction visuelle">
          <TweakColor label="Couleur principale" value={tweaks.primaryColor} onChange={v => setTweak('primaryColor', v)} />
          <TweakToggle label="Mode sombre" value={tweaks.darkMode} onChange={v => setTweak('darkMode', v)} />
          <TweakButton label="Ocre profond" onClick={() => setTweak('primaryColor', '#9E3D14')} secondary />
          <TweakButton label="Ocre jaune" onClick={() => setTweak('primaryColor', '#E8A317')} secondary />
          <TweakButton label="↺ Réinitialiser" onClick={() => setTweak({ primaryColor: '#C7501C', darkMode: false })} />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<WebApp />);
