import React, { useMemo, useState } from 'react';
import {
  PUNJAB_CHARGES,
  PUNJAB_CHECKED,
  PUNJAB_FAQ,
  PUNJAB_AUCTIONS,
  CHARGE_CATEGORIES,
  STAGE_COST_MAP,
  UNKNOWN_FOR_PROJECT,
  GYPSUM_WALKTHROUGH,
  TERMS,
  filterPunjabCharges,
  mineralOptionsFromCharges
} from './punjab-charges';
import './punjab-costs.css';

function TermTip({ id, children }) {
  const text = TERMS[id];
  if (!text) return children;
  return (
    <details className="pc-term">
      <summary>{children}</summary>
      <p>{text}</p>
    </details>
  );
}

function Money({ charge }) {
  return (
    <div className="pc-money">
      <strong>{charge.amountDisplay}</strong>
      {charge.unit && <span>{charge.unit}</span>}
      {charge.amountNote && <small>{charge.amountNote}</small>}
    </div>
  );
}

function ChargeCard({ charge, open, onToggle }) {
  const scaleLabel = charge.miningScale === 'both' ? 'Small & large scale' : charge.miningScale === 'large' ? 'Large-scale' : 'Small-scale';
  return (
    <article className={'pc-card' + (open ? ' open' : '') + (charge.isSecurity ? ' security' : '')}>
      <button type="button" className="pc-card-head" onClick={onToggle} aria-expanded={open}>
        <div>
          <span className="pc-badge">{scaleLabel}</span>
          {charge.isSecurity && <span className="pc-badge amber">Security deposit</span>}
          <h3>{charge.title}</h3>
        </div>
        <Money charge={charge} />
      </button>
      {open && (
        <div className="pc-card-body">
          <p>{charge.explanation}</p>
          {charge.exception && <p className="pc-callout"><strong>Applicability:</strong> {charge.exception}</p>}
          {charge.mineralNote && <p className="pc-callout">{charge.mineralNote}</p>}
          {charge.ambiguity && <p className="pc-warn">{charge.ambiguity}</p>}
          {charge.bands && (
            <table className="pc-table">
              <caption>Published bands (not a calculated project total)</caption>
              <thead><tr><th>Band</th><th>Rate</th><th>Unit</th></tr></thead>
              <tbody>
                {charge.bands.map((b) => (
                  <tr key={b.label}><td>{b.label}</td><td>{b.rate}</td><td>{b.unit}</td></tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="pc-source">
            <span>Published {charge.notificationDate}; checked {PUNJAB_CHECKED}</span>
            <span>Effective {charge.effectiveDate}</span>
            <span>{charge.statusNote}</span>
            <a href={charge.sourceUrl} target="_blank" rel="noreferrer">View official source ↗</a>
          </div>
        </div>
      )}
    </article>
  );
}

function Group({ title, items, openId, setOpenId }) {
  if (!items.length) return null;
  return (
    <div className="pc-group">
      <h3>{title}</h3>
      <div className="pc-stack">
        {items.map((c) => (
          <ChargeCard key={c.id} charge={c} open={openId === c.id} onToggle={() => setOpenId(openId === c.id ? null : c.id)} />
        ))}
      </div>
    </div>
  );
}

function UnknownCard({ compact = false }) {
  return (
    <aside className={'pc-unknown' + (compact ? ' pc-unknown-inline' : '')}>
      <div className="pc-unknown-copy">
        <span className="source-eyebrow">PROJECT-SPECIFIC</span>
        <h3>What is still unknown for this project?</h3>
        <p>These depend on a particular block, land agreement or quotation — not on a missing provincial schedule.</p>
      </div>
      <ul>{UNKNOWN_FOR_PROJECT.map((x) => <li key={x}>{x}</li>)}</ul>
      <div className="pc-unknown-links">
        <a href={PUNJAB_AUCTIONS} target="_blank" rel="noreferrer">Open auction notice index ↗</a>
        <a href={PUNJAB_FAQ} target="_blank" rel="noreferrer">Department FAQ (surface rent & dead rent) ↗</a>
      </div>
    </aside>
  );
}

function Walkthrough() {
  return (
    <details className="pc-walk">
      <summary>Illustrative walkthrough — a company interested in gypsum in Punjab</summary>
      <p className="pc-illust">Illustrative only. Do not add unrelated charges into a single “project total.”</p>
      <ol>{GYPSUM_WALKTHROUGH.map((s) => <li key={s}>{s}</li>)}</ol>
      <p>Gypsum royalty published rate: <strong>Rs 200</strong> <span>per metric tonne</span> (1 July 2024 schedule).</p>
    </details>
  );
}

function Filters({ scale, setScale, mineral, setMineral, category, setCategory, minerals }) {
  return (
    <div className="pc-filters">
      <label>Mining scale
        <select aria-label="Mining scale" value={scale} onChange={(e) => setScale(e.target.value)}>
          <option>All scales</option>
          <option value="small">Small-scale</option>
          <option value="large">Large-scale</option>
        </select>
      </label>
      <label>Mineral
        <select aria-label="Mineral filter" value={mineral} onChange={(e) => setMineral(e.target.value)}>
          {minerals.map((m) => <option key={m}>{m}</option>)}
        </select>
      </label>
      <label>Charge type
        <select aria-label="Charge type" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>All types</option>
          {CHARGE_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </label>
    </div>
  );
}

/** Full Punjab costs desk — atlas / explorer / stage embedding. */
export function PunjabCostsDesk({
  mode = 'full',
  stageId = null,
  initialMineral = 'All minerals',
  initialScale = 'All scales',
  compact = false
}) {
  const [scale, setScale] = useState(initialScale);
  const [mineral, setMineral] = useState(initialMineral);
  const [category, setCategory] = useState('All types');
  const [openId, setOpenId] = useState(null);
  const minerals = useMemo(() => mineralOptionsFromCharges(), []);

  const stageMeta = stageId != null ? STAGE_COST_MAP[stageId] : null;
  const primary = filterPunjabCharges(PUNJAB_CHARGES, {
    scale, mineral, category, stageId: stageId != null && STAGE_COST_MAP[stageId] ? stageId : null, includeOtherAdmin: false
  });
  const otherAdmin = filterPunjabCharges(PUNJAB_CHARGES, {
    scale, mineral, category: category === 'All types' ? 'other_admin' : category, stageId: stageId != null && STAGE_COST_MAP[stageId] ? stageId : null, includeOtherAdmin: true
  }).filter((c) => c.otherAdmin);

  const byCat = (id) => primary.filter((c) => c.chargeCategory === id);

  if (mode === 'overview') {
    return (
      <section className="pc-overview">
        <div className="pc-overview-copy">
          <span className="source-eyebrow">COSTS & REQUIREMENTS · PUNJAB</span>
          <h3>What payments may arise?</h3>
          <p>Published application fees, annual holding charges, production royalty and EPA review fees — with source dates. Paying a fee does not grant a mining right.</p>
          <div className="pc-term-row">
            <TermTip id="royalty">Royalty</TermTip>
            <TermTip id="deadRent">Dead rent</TermTip>
            <TermTip id="annualFee">Annual fee</TermTip>
            <TermTip id="annualRent">Annual rent</TermTip>
            <TermTip id="security">Security</TermTip>
            <TermTip id="iee">IEE</TermTip>
            <TermTip id="eia">EIA</TermTip>
          </div>
        </div>
        <div className="pc-overview-actions">
          <a href="#stage/2?province=Punjab">Open title / permitting charges →</a>
          <a href="#stage/0?province=Punjab">Exploration charges →</a>
          <a href="#stage/5?province=Punjab">Royalty & operations →</a>
          <a href="#stage/4?province=Punjab">Environmental review fees →</a>
          <small>Published schedules reviewed {PUNJAB_CHECKED}. Not a live government fee API.</small>
        </div>
      </section>
    );
  }

  return (
    <section className={'pc-desk' + (compact ? ' compact' : '')}>
      {!compact && (
        <div className="pc-hero">
          <div>
            <span className="source-eyebrow">COSTS & REQUIREMENTS · PUNJAB</span>
            <h2>{stageMeta ? stageMeta.label : 'Published charges for exploring or mining'}</h2>
            <p>{stageMeta ? stageMeta.blurb : 'See which published amount applies to which licence, mineral and stage — and what still depends on your block.'}</p>
            <p className="pc-disclaimer">These are published rates found in official notifications. They are not a guaranteed current payable amount for every file. Paying a fee does not grant a mining right.</p>
          </div>
          {scale === 'All scales' ? (
            <div className="pc-scale-note">No scale selected — <strong>small</strong> and <strong>large</strong> charges are both shown clearly.</div>
          ) : (
            <div className="pc-scale-note">Showing <strong>{scale}-scale</strong> charges (plus items that apply to both).</div>
          )}
        </div>
      )}

      {compact && (
        <p className="pc-compact-note">
          {scale === 'All scales'
            ? 'Showing small- and large-scale published rates. Paying a fee does not grant a mining right.'
            : `Showing ${scale}-scale published rates (plus items that apply to both). Paying a fee does not grant a mining right.`}
        </p>
      )}

      <div className="pc-term-row">
        <TermTip id="royalty">Royalty</TermTip>
        <TermTip id="deadRent">Dead rent</TermTip>
        <TermTip id="annualFee">Annual fee</TermTip>
        <TermTip id="annualRent">Annual rent</TermTip>
        <TermTip id="security">Security</TermTip>
        <TermTip id="iee">IEE</TermTip>
        <TermTip id="eia">EIA</TermTip>
      </div>

      <Filters scale={scale} setScale={setScale} mineral={mineral} setMineral={setMineral} category={category} setCategory={setCategory} minerals={minerals} />

      {compact && <UnknownCard compact />}

      <div className={'pc-layout' + (compact ? ' pc-layout-stack' : '')}>
        <div className="pc-main">
          {(category === 'All types' || category === 'application') && <Group title="Application / administration" items={byCat('application')} openId={openId} setOpenId={setOpenId} />}
          {(category === 'All types' || category === 'annual') && <Group title="Annual holding costs" items={byCat('annual')} openId={openId} setOpenId={setOpenId} />}
          {(category === 'All types' || category === 'production') && <Group title="Production-linked payments" items={byCat('production')} openId={openId} setOpenId={setOpenId} />}
          {(category === 'All types' || category === 'environmental') && <Group title="Environmental review" items={byCat('environmental')} openId={openId} setOpenId={setOpenId} />}
          {(category === 'All types' || category === 'site_specific') && <Group title="Block / land / project-specific" items={byCat('site_specific')} openId={openId} setOpenId={setOpenId} />}

          {!!otherAdmin.length && category === 'All types' && (
            <details className="pc-other">
              <summary>Other administrative charges ({otherAdmin.length}) — not every applicant pays these</summary>
              <div className="pc-stack">
                {otherAdmin.map((c) => (
                  <ChargeCard key={c.id} charge={c} open={openId === c.id} onToggle={() => setOpenId(openId === c.id ? null : c.id)} />
                ))}
              </div>
            </details>
          )}

          {!primary.length && !otherAdmin.length && (
            <div className="pc-empty">
              <h3>No published charges match these filters.</h3>
              <p>Try another scale, mineral or charge type. Missing results do not mean a charge does not exist for your file.</p>
              <button type="button" onClick={() => { setScale('All scales'); setMineral('All minerals'); setCategory('All types'); }}>Reset filters</button>
            </div>
          )}

          {(!stageId || stageId === 2) && !compact && <Walkthrough />}
          {(!stageId || stageId === 2) && compact && mineral.toLowerCase().includes('gypsum') && <Walkthrough />}
        </div>
        {!compact && <UnknownCard />}
      </div>
    </section>
  );
}
