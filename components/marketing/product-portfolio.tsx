'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { initiatives, portfolioStep, STAGES, type Initiative } from './portfolio-data';

const motionPreference = '(prefers-reduced-motion: reduce)';
const subscribe = (fn: () => void) => {
  const media = window.matchMedia(motionPreference);
  media.addEventListener('change', fn);
  return () => media.removeEventListener('change', fn);
};
const readMotionPreference = () => window.matchMedia(motionPreference).matches;
const readServerMotionPreference = () => true;

function ProductMark({ product, large = false }: { product: Initiative; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  const brand = product.brand;
  return <span className={`er-portfolio-mark${large ? ' er-portfolio-mark-large' : ''}`} data-brand={brand.kind === 'native' ? brand.mark : brand.kind} aria-hidden="true">
    {brand.kind === 'image' && !failed ? <img src={brand.src} alt="" width={large ? 96 : 44} height={large ? 96 : 44} onError={() => setFailed(true)} loading="lazy"/> :
      brand.kind === 'native' ? brand.mark === 'foodify' ? <span className="er-native-foodify">✿</span> :
        brand.mark === 'boss' ? <span className="er-native-boss">B<span>O</span>SS</span> : <span className="er-native-medlink">M</span> :
        <span className="er-portfolio-text-name">{product.name}</span>}
  </span>;
}

export function ProductPortfolio({ onRequest }: { onRequest: (name: string) => void }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const [hovered, setHovered] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const reduced = useSyncExternalStore(subscribe, readMotionPreference, readServerMotionPreference);
  const activeProduct = initiatives[active];
  const isRotating = playing && visible && !hovered && !reduced && documentVisible;

  useEffect(() => {
    if (!section.current) return;
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      const inView = entries.some(e => e.isIntersecting);
      setVisible(inView);
      if (inView) setEntered(true);
    }, { rootMargin: '0px', threshold: 0 });
    // Observe only the spotlight, not the tall card gallery.
    const target = section.current.querySelector('.er-portfolio-spotlight');
    if (target) observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!section.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      const shown = entries.filter(entry => entry.isIntersecting);
      if (!shown.length) return;
      setRevealed(previous => {
        const next = new Set(previous);
        shown.forEach(entry => { const id = (entry.target as HTMLElement).dataset.portfolioProduct; if (id) next.add(id); });
        return next;
      });
      shown.forEach(entry => observer.unobserve(entry.target));
    }, { threshold: 0.12 });
    section.current.querySelectorAll('[data-portfolio-product]').forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handler = () => setDocumentVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  useEffect(() => {
    if (!isRotating || active === initiatives.length - 1) return;
    const timeout = window.setTimeout(() => {
      setActive(portfolioStep(active, 1));
      if (active + 1 === initiatives.length - 1) setPlaying(false);
    }, 6200);
    return () => window.clearTimeout(timeout);
  }, [isRotating, active]);

  function select(index: number, focusSpotlight = false) {
    setPlaying(false);
    setActive(index);
    if (focusSpotlight) {
      window.requestAnimationFrame(() => {
        title.current?.focus({preventScroll:true});
        title.current?.scrollIntoView({block:'center',behavior:reduced?'auto':'smooth'});
      });
    }
  }

  function togglePlayback() {
    if (playing) { setPlaying(false); return; }
    if (active === initiatives.length - 1) setActive(0);
    setPlaying(true);
  }

  return <section ref={section} id="portfolio" className={`er-section er-portfolio${entered ? ' er-portfolio-entered' : ''}`} aria-labelledby="er-portfolio-title">
    <div className="er-container">
      <div className="er-section-heading">
        <div><p className="er-eyebrow">PRODUCT INNOVATION</p><h2 id="er-portfolio-title">Ideas into action.<br/><em>Products with purpose.</em></h2></div>
        <p>Explore EduRadius initiatives across AI, business operations, mobility, social impact and learning.</p>
      </div>
      <div className="er-portfolio-spotlight" role="region" aria-roledescription="carousel" aria-label="Product portfolio spotlight" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={e=>{if (e.target.matches(':focus-visible') && !e.currentTarget.contains(e.relatedTarget)) setPlaying(false);}}>
        <div className="er-portfolio-spot-content" key={activeProduct.id} data-product-id={activeProduct.id}>
          <div className="er-portfolio-brand-panel">
            <ProductMark key={activeProduct.id} product={activeProduct} large/>
            <span className="er-portfolio-spot-brand-name">{activeProduct.brand.kind === 'text' ? activeProduct.sector : activeProduct.name}</span>
          </div>
          <div className="er-portfolio-spot-copy">
            <div className="er-portfolio-topline"><span>{activeProduct.sector}</span><span className="er-portfolio-stage" data-stage={activeProduct.stage}>{activeProduct.stage}</span></div>
            <h3 id="er-portfolio-current" ref={title} tabIndex={-1}>{activeProduct.name}</h3>
            <p>{activeProduct.description}</p>
            <p className="er-portfolio-focus">{activeProduct.focus}</p>
            <button className="er-button er-button-dark" onClick={()=>{setPlaying(false);onRequest(activeProduct.name);}}>Discuss this initiative <ArrowUpRight size={16}/></button>
          </div>
        </div>
        <div className="er-portfolio-stream">
          <div className="er-portfolio-stream-track" aria-hidden="true">{initiatives.map((item,i)=><span key={item.id} className={i<=active?'is-reached':''} data-current={i===active}/>)}</div>
          <div className="er-portfolio-controls">
            <div className="er-portfolio-control-buttons">
              {!reduced && <button type="button" onClick={togglePlayback} className="er-portfolio-play" aria-label={playing?'Pause product rotation':'Play product rotation'}>{playing?<Pause size={15}/>:<Play size={15}/>}<span>{playing?'Pause':'Play'}</span></button>}
              <button type="button" aria-label="Previous product" disabled={active===0} onClick={()=>select(portfolioStep(active,-1))}><ArrowLeft size={18}/></button>
              <button type="button" aria-label="Next product" disabled={active===initiatives.length-1} onClick={()=>select(portfolioStep(active,1))}><ArrowRight size={18}/></button>
            </div>
            <span data-portfolio-count aria-live={isRotating?'off':'polite'}>{String(active+1).padStart(2,'0')} / {initiatives.length}</span>
          </div>
        </div>
      </div>
      <div className="er-portfolio-gallery-head"><h3>Explore the portfolio</h3><p>Choose an initiative to view its focus.</p></div>
      <div className="er-portfolio-grid" onFocusCapture={()=>setPlaying(false)}>
        {initiatives.map((product,i)=><button key={product.id} type="button" className={`er-portfolio-card${active===i?' is-selected':''}${revealed.has(product.id)?' er-portfolio-card-revealed':''}`} style={{'--portfolio-delay':`${(i%4)*65}ms`} as CSSProperties} aria-pressed={active===i} aria-controls="er-portfolio-current" data-portfolio-product={product.id} onClick={()=>select(i,true)}>
          <span className="er-portfolio-card-top"><ProductMark product={product}/><span className="er-portfolio-stage" data-stage={product.stage}>{product.stage}</span></span>
          <span className="er-portfolio-card-copy"><span className="er-portfolio-card-sector">{product.sector}</span><span className="er-portfolio-card-title">{product.name}</span><span className="er-portfolio-card-description">{product.description}</span></span>
          <span className="er-portfolio-card-link">Explore initiative <ArrowUpRight size={15}/></span>
        </button>)}
      </div>
      <div className="er-portfolio-legend" aria-label="Portfolio development stages">{STAGES.map(stage=><span key={stage} className="er-portfolio-stage" data-stage={stage}>{stage}</span>)}<p className="er-fine-print">Development and demonstration status does not indicate production availability, commercial commitments or customer adoption.</p></div>
    </div>
  </section>;
}
