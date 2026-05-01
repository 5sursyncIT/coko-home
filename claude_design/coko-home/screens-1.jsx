/* global React, Icon, fcfa, WAButton, WAFab, Logo, CATEGORIES, PRODUCTS, getProduct, getProductsByCat, popularProducts */
// Coko-Home — Screens

const { useState, useEffect, useMemo, useRef } = React;

// ─────────────────────────────────────────────────────────────
// HEADER
// ─────────────────────────────────────────────────────────────
function MobileHeader({ title, onBack, onMenu, onCart, dark = false, transparent = false }) {
  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '10px 14px', height: 56,
      background: transparent ? 'transparent' : (dark ? 'var(--ck-charcoal)' : 'var(--ck-white)'),
      color: dark ? 'var(--ck-paper)' : 'var(--ck-charcoal),',
      borderBottom: transparent ? 'none' : '1px solid var(--ck-paper-2)',
      flex: '0 0 auto', position: 'relative', zIndex: 4,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 40 }}>
        {onBack ? (
          <button onClick={onBack} style={{ background: 'none', border: 'none', padding: 8, cursor: 'pointer', color: 'inherit', display: 'flex' }}>
            {Icon.back(22)}
          </button>
        ) : onMenu ? (
          <button onClick={onMenu} style={{ background: 'none', border: 'none', padding: 8, cursor: 'pointer', color: 'inherit', display: 'flex' }}>
            {Icon.menu(22)}
          </button>
        ) : null}
      </div>
      {title ? (
        <div style={{ fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: 16, textTransform: 'uppercase', letterSpacing: '-0.01em' }}>
          {title}
        </div>
      ) : <Logo size="sm" inverse={dark} />}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 40, justifyContent: 'flex-end', color: 'inherit' }}>
        {onCart ? (
          <button onClick={onCart} style={{ background: 'none', border: 'none', padding: 8, cursor: 'pointer', color: 'inherit', display: 'flex', position: 'relative' }}>
            {Icon.cart(22)}
          </button>
        ) : null}
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────
// HOME
// ─────────────────────────────────────────────────────────────
function ScreenHome({ go, tweaks, onWA, toast }) {
  const [scrollY, setScrollY] = useState(0);
  const ref = useRef();
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const fn = () => setScrollY(el.scrollTop);
    el.addEventListener('scroll', fn);
    return () => el.removeEventListener('scroll', fn);
  }, []);

  const heroVariant = tweaks.heroVariant || 'photo';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--ck-paper)' }}>
      <MobileHeader onMenu={() => toast('Menu')} onCart={() => go('quote')} transparent={scrollY < 30 && heroVariant !== 'minimal'} dark={scrollY < 30 && heroVariant === 'photo'} />
      <div ref={ref} className="ck-scroll" style={{ flex: 1, position: 'relative', marginTop: -56 }}>
        {/* HERO */}
        {heroVariant === 'photo' && <HeroPhoto go={go} onWA={onWA} />}
        {heroVariant === 'split' && <HeroSplit go={go} onWA={onWA} />}
        {heroVariant === 'minimal' && <HeroMinimal go={go} onWA={onWA} />}

        {/* TRUST STRIP */}
        <div style={{ background: 'var(--ck-charcoal)', color: 'var(--ck-paper)', padding: '14px 16px', display: 'flex', gap: 16, alignItems: 'center', overflowX: 'auto' }} className="ck-no-scroll-bar">
          {[
            { i: 'shield', t: 'Importé qualité' },
            { i: 'bolt',   t: 'Réponse < 1h' },
            { i: 'truck',  t: 'Livraison Dakar' },
            { i: 'check',  t: 'Devis gratuit' },
          ].map((it, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', fontSize: 12, fontWeight: 500 }}>
              <span style={{ color: 'var(--ck-ocre)' }}>{Icon[it.i](16)}</span>
              {it.t}
            </div>
          ))}
        </div>

        {/* CATEGORIES */}
        <section style={{ padding: '28px 16px 8px' }}>
          <SectionTitle num="01" title="Catégories" subtitle="Tout pour le second œuvre" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 16 }}>
            {CATEGORIES.map(c => (
              <button key={c.id} onClick={() => go('catalog', { cat: c.id })} className="ck-card" style={{
                padding: 16, textAlign: 'left', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                aspectRatio: '1 / 1.05', background: 'var(--ck-white)', border: '1px solid var(--ck-paper-2)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className="ck-stamp">{c.ref}</span>
                  <span style={{ color: 'var(--ck-ocre)' }}>{Icon[c.icon](32)}</span>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: 20, textTransform: 'uppercase', letterSpacing: '-0.01em' }}>
                    {c.label}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--ck-steel)', fontFamily: 'var(--ck-font-mono)', marginTop: 4 }}>
                    {c.count} réf.
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* POPULAR */}
        <section style={{ padding: '28px 0 8px' }}>
          <div style={{ padding: '0 16px' }}>
            <SectionTitle num="02" title="Produits populaires" subtitle="Les plus demandés ce mois" />
          </div>
          <div className="ck-no-scroll-bar" style={{ display: 'flex', gap: 12, padding: '16px 16px', overflowX: 'auto' }}>
            {popularProducts().map(p => (
              <ProductCardCompact key={p.id} p={p} go={go} onWA={onWA} cardStyle={tweaks.cardStyle} />
            ))}
          </div>
        </section>

        {/* ARGUMENTAIRE */}
        <section style={{ padding: '20px 16px 28px' }}>
          <SectionTitle num="03" title="Pourquoi Coko-Home" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1, marginTop: 16, background: 'var(--ck-paper-3)', border: '1px solid var(--ck-paper-3)', borderRadius: 8, overflow: 'hidden' }}>
            {[
              { n: '01', t: 'Importation directe', d: 'Turquie · Italie · Espagne · Chine. Pas d\'intermédiaire, prix d\'usine.' },
              { n: '02', t: 'Stock disponible à Dakar', d: 'Plus de 300 références prêtes à livrer depuis notre entrepôt.' },
              { n: '03', t: 'Devis sur WhatsApp en 1h', d: 'Réponse rapide, photos et conseil technique inclus.' },
              { n: '04', t: 'Livraison chantier', d: 'Dakar et région. Devis livraison sur demande.' },
            ].map(r => (
              <div key={r.n} style={{ background: 'var(--ck-white)', padding: '18px 16px', display: 'flex', gap: 14 }}>
                <div className="ck-mono" style={{ color: 'var(--ck-ocre)', fontWeight: 600, fontSize: 13, paddingTop: 2 }}>{r.n}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--ck-font-display)', fontWeight: 700, fontStretch: '75%', fontSize: 16, textTransform: 'uppercase', letterSpacing: '-0.01em', marginBottom: 4 }}>{r.t}</div>
                  <div style={{ fontSize: 13, color: 'var(--ck-steel)', lineHeight: 1.45 }}>{r.d}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA BIG */}
        <section style={{ padding: '0 16px 24px' }}>
          <div style={{
            background: 'var(--ck-charcoal)',
            color: 'var(--ck-paper)',
            padding: '28px 22px',
            borderRadius: 10,
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div className="ck-tape" style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
            <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)', marginTop: 8 }}>// Devis gratuit</div>
            <h2 className="ck-display" style={{ fontSize: 32, margin: '10px 0 14px', color: 'var(--ck-paper)' }}>
              Décrivez votre chantier.<br/>On chiffre tout.
            </h2>
            <div style={{ fontSize: 14, color: 'rgba(244,241,236,.7)', marginBottom: 18 }}>
              Réponse en moins d'une heure ouvrée.
            </div>
            <WAButton block onClick={() => onWA('Bonjour, je voudrais un devis pour mon chantier.')}>
              Demander un devis
            </WAButton>
          </div>
        </section>

        {/* FOOTER */}
        <footer style={{ background: 'var(--ck-charcoal)', color: 'var(--ck-paper)', padding: '24px 16px 20px' }}>
          <Logo inverse />
          <div style={{ marginTop: 14, fontSize: 12, color: 'rgba(244,241,236,.6)', lineHeight: 1.6 }}>
            Matériaux de second œuvre · Importation directe.<br/>
            Sacré-Cœur 3, Dakar · Sénégal
          </div>
          <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
            <button onClick={() => go('contact')} className="ck-btn ck-btn-sm" style={{ background: 'transparent', color: 'var(--ck-paper)', border: '1px solid rgba(244,241,236,.3)' }}>
              {Icon.phone(14)} Contact
            </button>
            <WAButton size="sm" onClick={() => onWA('Bonjour Coko-Home')}>WhatsApp</WAButton>
          </div>
          <div className="ck-mono" style={{ marginTop: 22, fontSize: 10, color: 'rgba(244,241,236,.4)', letterSpacing: '0.1em' }}>
            COKO·HOME · 2026 · DKR-SN
          </div>
        </footer>
      </div>

      <WAFab onClick={() => onWA('Bonjour Coko-Home')} />
    </div>
  );
}

function SectionTitle({ num, title, subtitle }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
        {num && <span className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// {num}</span>}
        {subtitle && <span className="ck-eyebrow">{subtitle}</span>}
      </div>
      <h2 className="ck-display" style={{ fontSize: 28, margin: 0, color: 'var(--ck-charcoal)' }}>{title}</h2>
    </div>
  );
}

// ─── Hero variants ──────────────────────────────────────────
function HeroPhoto({ go, onWA }) {
  return (
    <div style={{ position: 'relative', height: 540, color: 'white', overflow: 'hidden' }}>
      {/* Photo placeholder — construction site */}
      <div className="ck-ph ck-ph-dark" style={{ position: 'absolute', inset: 0, fontSize: 11 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,.2) 35%, rgba(0,0,0,.85) 100%)' }} />
        <div style={{ position: 'absolute', top: 16, right: 16, fontFamily: 'var(--ck-font-mono)', fontSize: 9, opacity: .5 }}>[ HERO · CHANTIER · 1080×1440 ]</div>
      </div>
      <div className="ck-tape" style={{ position: 'absolute', top: 56, left: 0, right: 0 }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0 18px 28px' }}>
        <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)', marginBottom: 10 }}>// 312 références en stock</div>
        <h1 className="ck-display" style={{ fontSize: 46, color: 'white', margin: 0 }}>
          Tout pour<br/>votre second<br/><span style={{ color: 'var(--ck-ocre)' }}>œuvre.</span>
        </h1>
        <div style={{ fontSize: 14, color: 'rgba(255,255,255,.8)', marginTop: 14, maxWidth: 320 }}>
          Portes, fenêtres, carrelage, sanitaires.<br/>Importation directe au meilleur prix.
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 22 }}>
          <button onClick={() => go('catalog')} className="ck-btn ck-btn-ocre" style={{ flex: 1 }}>
            Voir les produits {Icon.arrow(16)}
          </button>
          <button onClick={() => onWA('Bonjour Coko-Home')} className="ck-btn ck-btn-wa" style={{ flex: 1 }}>
            {Icon.whatsapp(16)} WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}

function HeroSplit({ go, onWA }) {
  return (
    <div style={{ paddingTop: 56 }}>
      <div style={{ background: 'var(--ck-ocre)', color: 'white', padding: '36px 18px 28px', position: 'relative' }}>
        <div className="ck-eyebrow" style={{ color: 'rgba(255,255,255,.85)', marginBottom: 10 }}>// COKO·HOME — DAKAR</div>
        <h1 className="ck-display" style={{ fontSize: 50, color: 'white', margin: 0 }}>
          Le second<br/>œuvre.<br/>Direct.
        </h1>
        <div style={{ fontSize: 14, color: 'rgba(255,255,255,.9)', marginTop: 14, maxWidth: 320 }}>
          Importation directe Turquie · Italie · Chine.<br/>Sans intermédiaire.
        </div>
      </div>
      <div className="ck-ph" style={{ height: 240, fontSize: 10 }}>[ MUR DE CARRELAGE · 1080×600 ]</div>
      <div style={{ background: 'var(--ck-charcoal)', padding: '18px 18px 22px', display: 'flex', gap: 8 }}>
        <button onClick={() => go('catalog')} className="ck-btn ck-btn-ocre" style={{ flex: 1 }}>
          Voir produits {Icon.arrow(16)}
        </button>
        <button onClick={() => onWA('Bonjour Coko-Home')} className="ck-btn ck-btn-wa" style={{ flex: 1 }}>
          {Icon.whatsapp(16)} WhatsApp
        </button>
      </div>
    </div>
  );
}

function HeroMinimal({ go, onWA }) {
  return (
    <div style={{ background: 'var(--ck-paper)', padding: '80px 18px 30px' }}>
      <div className="ck-eyebrow" style={{ color: 'var(--ck-ocre)' }}>// 01 — DAKAR</div>
      <h1 className="ck-display" style={{ fontSize: 56, color: 'var(--ck-charcoal)', margin: '12px 0 18px' }}>
        Matériaux<br/>second œuvre<br/><span style={{ color: 'var(--ck-ocre)' }}>au meilleur prix.</span>
      </h1>
      <div style={{ fontSize: 15, color: 'var(--ck-steel)', maxWidth: 320, lineHeight: 1.5 }}>
        Portes · Fenêtres · Carrelage · Sanitaires · Électricité · Plomberie.
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 26 }}>
        <button onClick={() => go('catalog')} className="ck-btn ck-btn-primary" style={{ flex: 1 }}>
          Voir produits
        </button>
        <button onClick={() => onWA('Bonjour Coko-Home')} className="ck-btn ck-btn-wa" style={{ flex: 1 }}>
          {Icon.whatsapp(16)} WhatsApp
        </button>
      </div>
      <hr className="ck-rule" style={{ margin: '28px 0 0' }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Product card
// ─────────────────────────────────────────────────────────────
function ProductCardCompact({ p, go, onWA, cardStyle = 'tile' }) {
  return (
    <div className="ck-card" style={{ width: 200, flex: '0 0 auto', cursor: 'pointer' }} onClick={() => go('product', { id: p.id })}>
      <div className="ck-ph" style={{ height: 140, position: 'relative', fontSize: 9 }}>
        [ {p.ref} ]
        {p.stock === 'low' && <span className="ck-tag ck-tag-low" style={{ position: 'absolute', top: 8, left: 8 }}>● Stock faible</span>}
      </div>
      <div style={{ padding: 12 }}>
        <div className="ck-mono" style={{ fontSize: 10, color: 'var(--ck-steel)', letterSpacing: '0.05em' }}>{p.ref}</div>
        <div style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.25, marginTop: 4, color: 'var(--ck-charcoal)', height: 36, overflow: 'hidden' }}>{p.name}</div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 8 }}>
          <div style={{ fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: 16, color: 'var(--ck-charcoal)' }}>
            {fcfa(p.price)}<span style={{ fontSize: 10, color: 'var(--ck-steel)' }}>{p.unit || ''}</span>
          </div>
        </div>
        <button onClick={(e) => { e.stopPropagation(); onWA(`Bonjour, je suis intéressé par ${p.name} (${p.ref}).`); }}
          className="ck-btn ck-btn-wa ck-btn-sm ck-btn-block" style={{ marginTop: 10 }}>
          {Icon.whatsapp(14)} Commander
        </button>
      </div>
    </div>
  );
}

function ProductCardGrid({ p, go, onWA }) {
  return (
    <div className="ck-card" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column' }} onClick={() => go('product', { id: p.id })}>
      <div className="ck-ph" style={{ height: 130, position: 'relative', fontSize: 9 }}>
        [ {p.ref} ]
        {p.stock === 'low' && <span className="ck-tag ck-tag-low" style={{ position: 'absolute', top: 8, left: 8 }}>● Stock faible</span>}
        {p.stock === 'in' && <span className="ck-tag ck-tag-stock" style={{ position: 'absolute', top: 8, left: 8 }}>● En stock</span>}
      </div>
      <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div className="ck-mono" style={{ fontSize: 10, color: 'var(--ck-steel)' }}>{p.ref}</div>
          <div className="ck-mono" style={{ fontSize: 10, color: 'var(--ck-steel)' }}>{p.origin}</div>
        </div>
        <div style={{ fontWeight: 600, fontSize: 13, lineHeight: 1.3, color: 'var(--ck-charcoal)', minHeight: 34 }}>{p.name}</div>
        <div style={{ fontFamily: 'var(--ck-font-display)', fontWeight: 800, fontStretch: '75%', fontSize: 17, color: 'var(--ck-charcoal)' }}>
          {fcfa(p.price)}<span style={{ fontSize: 10, color: 'var(--ck-steel)' }}>{p.unit || ''}</span>
        </div>
        <button onClick={(e) => { e.stopPropagation(); onWA(`Bonjour, je suis intéressé par ${p.name} (${p.ref}).`); }}
          className="ck-btn ck-btn-wa ck-btn-sm ck-btn-block" style={{ marginTop: 4 }}>
          {Icon.whatsapp(14)} Commander
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CATALOG
// ─────────────────────────────────────────────────────────────
function ScreenCatalog({ go, params, onWA, toast }) {
  const [cat, setCat] = useState(params?.cat || 'all');
  const [query, setQuery] = useState('');
  const [priceMax, setPriceMax] = useState(300000);
  const [origin, setOrigin] = useState('all');
  const [stockOnly, setStockOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState('pop');

  const filtered = useMemo(() => {
    let list = PRODUCTS;
    if (cat !== 'all') list = list.filter(p => p.cat === cat);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.ref.toLowerCase().includes(q));
    }
    list = list.filter(p => p.price <= priceMax);
    if (origin !== 'all') list = list.filter(p => p.origin === origin);
    if (stockOnly) list = list.filter(p => p.stock === 'in');
    if (sort === 'price-asc') list = [...list].sort((a,b) => a.price - b.price);
    if (sort === 'price-desc') list = [...list].sort((a,b) => b.price - a.price);
    return list;
  }, [cat, query, priceMax, origin, stockOnly, sort]);

  const origins = ['all', ...new Set(PRODUCTS.map(p => p.origin))];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <MobileHeader title="Catalogue" onBack={() => go('home')} onCart={() => go('quote')} />

      {/* Search + filter */}
      <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--ck-paper-2)', background: 'var(--ck-white)' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ck-steel)' }}>{Icon.search(16)}</span>
            <input className="ck-input" placeholder="Rechercher une référence…" style={{ paddingLeft: 36, height: 42 }} value={query} onChange={e => setQuery(e.target.value)} />
          </div>
          <button onClick={() => setFiltersOpen(true)} className="ck-btn ck-btn-ghost" style={{ height: 42, width: 42, padding: 0 }}>
            {Icon.filter(18)}
          </button>
        </div>
      </div>

      {/* Category chips */}
      <div className="ck-no-scroll-bar" style={{ display: 'flex', gap: 8, padding: '12px 14px', overflowX: 'auto', background: 'var(--ck-white)', borderBottom: '1px solid var(--ck-paper-2)' }}>
        {[{ id: 'all', label: 'Tout' }, ...CATEGORIES].map(c => (
          <button key={c.id} onClick={() => setCat(c.id)} style={{
            border: 'none', padding: '8px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
            background: cat === c.id ? 'var(--ck-charcoal)' : 'var(--ck-paper-2)',
            color: cat === c.id ? 'var(--ck-paper)' : 'var(--ck-charcoal)',
            cursor: 'pointer', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.03em',
          }}>{c.label}</button>
        ))}
      </div>

      {/* Result count + sort */}
      <div style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--ck-paper)' }}>
        <div className="ck-mono" style={{ fontSize: 11, color: 'var(--ck-steel)', letterSpacing: '0.05em' }}>
          {filtered.length} RÉF.
        </div>
        <select className="ck-select" style={{ height: 32, width: 'auto', fontSize: 12, padding: '0 10px' }} value={sort} onChange={e => setSort(e.target.value)}>
          <option value="pop">Pertinence</option>
          <option value="price-asc">Prix ↑</option>
          <option value="price-desc">Prix ↓</option>
        </select>
      </div>

      {/* Grid */}
      <div className="ck-scroll" style={{ flex: 1, padding: '4px 14px 90px' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--ck-steel)' }}>
            <div className="ck-eyebrow">// Aucun résultat</div>
            <div style={{ marginTop: 8, fontSize: 14 }}>Essayez d'élargir vos filtres.</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, paddingTop: 6 }}>
            {filtered.map(p => <ProductCardGrid key={p.id} p={p} go={go} onWA={onWA} />)}
          </div>
        )}
      </div>

      {/* Filter sheet */}
      {filtersOpen && (
        <div onClick={() => setFiltersOpen(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.4)', zIndex: 20 }}>
          <div onClick={e => e.stopPropagation()} className="ck-fade-up" style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            background: 'var(--ck-white)', borderRadius: '14px 14px 0 0', padding: 20, maxHeight: '80%', overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 className="ck-display" style={{ fontSize: 22, margin: 0 }}>Filtres</h3>
              <button onClick={() => setFiltersOpen(false)} style={{ background: 'none', border: 'none', padding: 4, cursor: 'pointer' }}>{Icon.close(20)}</button>
            </div>

            <label className="ck-label">Prix maximum</label>
            <input type="range" min={5000} max={300000} step={5000} value={priceMax} onChange={e => setPriceMax(+e.target.value)} style={{ width: '100%', accentColor: 'var(--ck-ocre)' }} />
            <div className="ck-mono" style={{ fontSize: 12, color: 'var(--ck-charcoal)', marginTop: 4 }}>≤ {fcfa(priceMax)}</div>

            <label className="ck-label" style={{ marginTop: 18 }}>Origine</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {origins.map(o => (
                <button key={o} onClick={() => setOrigin(o)} style={{
                  border: 'none', padding: '8px 12px', borderRadius: 6, fontSize: 12, fontWeight: 600,
                  background: origin === o ? 'var(--ck-charcoal)' : 'var(--ck-paper-2)',
                  color: origin === o ? 'var(--ck-paper)' : 'var(--ck-charcoal)', cursor: 'pointer',
                }}>{o === 'all' ? 'Toutes' : o}</button>
              ))}
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 18, cursor: 'pointer' }}>
              <input type="checkbox" checked={stockOnly} onChange={e => setStockOnly(e.target.checked)} style={{ accentColor: 'var(--ck-ocre)', width: 18, height: 18 }} />
              <span style={{ fontSize: 14, fontWeight: 500 }}>En stock uniquement</span>
            </label>

            <button onClick={() => setFiltersOpen(false)} className="ck-btn ck-btn-primary ck-btn-block" style={{ marginTop: 20 }}>
              Appliquer ({filtered.length})
            </button>
          </div>
        </div>
      )}

      <WAFab onClick={() => onWA('Bonjour Coko-Home')} />
    </div>
  );
}

Object.assign(window, { ScreenHome, ScreenCatalog, MobileHeader, ProductCardGrid, ProductCardCompact });
