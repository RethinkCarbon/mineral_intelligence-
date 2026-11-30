import React, { useEffect, useMemo, useState } from 'react';
import {
  buildInvestigationEstimate,
  estimateToCsvRows,
  LICENCE_OPTIONS
} from './punjab-estimate-engine';
import { mineralOptionsFromCharges } from './punjab-charges';
import { getOpportunity, blockPrefillForEstimate, allOpportunities } from './punjab-opportunities';
import { JURISDICTION_COVERAGE, COVERAGE_CHECKED } from './jurisdiction-coverage';
import './punjab-estimate.css';

const STORAGE_KEY = 'strataiq-estimate-scenarios-v1';

function readScenarios() {
  try {
    const a = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(a) ? a.slice(0, 3) : [];
  } catch {
    return [];
  }
}

function saveScenarios(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 3)));
}

function downloadCsv(filename, rows) {
  const csv = rows.map((r) => r.map((v) => '"' + String(v ?? 'unknown').replaceAll('"', '""') + '"').join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function parseEstimateHash() {
  const raw = location.hash.replace(/^#/, '');
  const [path, qs] = raw.split('?');
  const params = new URLSearchParams(qs || '');
  return {
    view: path.split('/')[0],
    blockId: params.get('block') || '',
    mineral: params.get('mineral') || '',
    compare: path === 'compare'
  };
}

const GROUP_META = [
  { key: 'A', title: 'Application fees' },
  { key: 'B', title: 'Annual charges' },
  { key: 'C', title: 'Royalty / dead rent' },
  { key: 'D', title: 'EPA review' },
  { key: 'E', title: 'Auction / securities' },
  { key: 'F', title: 'Your estimates' },
  { key: 'G', title: 'Unknown / missing' }
];

function LineTable({ title, lines }) {
  if (!lines?.length) return null;
  return (
    <section className="pe-group">
      <h3>{title}</h3>
      <div className="pe-lines">
        {lines.map((l, i) => (
          <article key={i} className={'pe-line pe-' + l.kind}>
            <div className="pe-line-main">
              <strong>{l.label}</strong>
              {l.formula && <small className="pe-formula">{l.formula}</small>}
              {l.warning && <p className="pe-warn">{l.warning}</p>}
              {(l.sourceTitle || l.sourceUrl) && (
                <details className="pe-src-details">
                  <summary>Source</summary>
                  <p className="pe-src">
                    {l.sourceTitle}
                    {l.sourceDate ? ` · ${l.sourceDate}` : ''}
                    {l.sourceUrl && (
                      <>
                        {' · '}
                        <a href={l.sourceUrl} target="_blank" rel="noreferrer">Official ↗</a>
                      </>
                    )}
                  </p>
                </details>
              )}
            </div>
            <div className="pe-amt">
              <b>{l.amountDisplay || 'unknown'}</b>
              {l.unit && <span>{l.unit}</span>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ResultView({ result, onSave, savedCount }) {
  return (
    <div className="pe-result print-area" id="pe-print">
      <header className="pe-result-head">
        <div>
          <span className="source-eyebrow">LIVE ILLUSTRATIVE ESTIMATE</span>
          <h2>Updates as you change inputs</h2>
          <p className="pe-result-note">As of {result.asOf}. Not a government quote or total project cost.</p>
        </div>
        <div className="pe-actions">
          <button type="button" onClick={onSave} disabled={savedCount >= 3}>
            Save ({savedCount}/3)
          </button>
          <button type="button" onClick={() => downloadCsv('StrataIQ-estimate.csv', estimateToCsvRows(result))}>
            CSV
          </button>
          <button type="button" onClick={() => window.print()}>
            Print
          </button>
          <a href="#compare">Compare →</a>
        </div>
      </header>

      <aside className="pe-subtotal pe-subtotal-top">
        <div>
          <span className="pe-subtotal-label">Compatible known lines</span>
          <p className="pe-big">{result.subtotal.amountDisplay}</p>
        </div>
        <div className="pe-subtotal-meta">
          {result.securityCash.amount ? (
            <p>
              Securities (not in subtotal): <strong>{result.securityCash.amountDisplay}</strong>
            </p>
          ) : null}
          <p className="pe-subtotal-hint">Illustrative only — not a “total cost to mine”.</p>
        </div>
      </aside>

      {GROUP_META.map(({ key, title }) => (
        <LineTable key={key} title={title} lines={result.groups[key]} />
      ))}

      <details className="pe-assumptions">
        <summary>Scenario snapshot</summary>
        <ul>
          {result.assumptions.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        <p className="pe-result-note">{result.disclaimer}</p>
      </details>
    </div>
  );
}

export function PunjabEstimateTeaser({ mineral, blockId }) {
  const q = new URLSearchParams();
  if (mineral) q.set('mineral', mineral);
  if (blockId) q.set('block', blockId);
  return (
    <a className="pe-teaser-btn" href={`#estimate${q.toString() ? '?' + q.toString() : ''}`}>
      Estimate investigation costs →
    </a>
  );
}

export function PunjabEstimateView() {
  const hash = parseEstimateHash();
  const block = hash.blockId ? getOpportunity(hash.blockId) : null;
  const prefill = blockPrefillForEstimate(block);
  const minerals = useMemo(() => mineralOptionsFromCharges().filter((m) => m !== 'All minerals'), []);

  const [mineral, setMineral] = useState(prefill.fields.mineral || hash.mineral || 'Gypsum');
  const [scale, setScale] = useState(prefill.fields.scale || 'small');
  const [licence, setLicence] = useState(prefill.fields.licenceStage === 'prospecting_licence' ? 'prospecting_licence' : prefill.fields.licenceStage === 'mining_lease' ? 'mining_lease' : prefill.fields.licenceStage === 'minor_mineral_lease' ? 'minor_mineral_lease' : 'mining_lease');
  const [acres, setAcres] = useState(prefill.fields.acres != null ? String(prefill.fields.acres) : '');
  const [explorationYear, setExplorationYear] = useState('1');
  const [tonnes, setTonnes] = useState('');
  const [limestoneRoute, setLimestoneRoute] = useState('choose');
  const [salePrice, setSalePrice] = useState('');
  const [includeEpa, setIncludeEpa] = useState(false);
  const [epaType, setEpaType] = useState('IEE');
  const [projectCost, setProjectCost] = useState('');
  const [annualFeeYears, setAnnualFeeYears] = useState('1');
  const [userCosts, setUserCosts] = useState({ drilling: '', consultants: '', landRent: '', equipment: '', power: '', other: '' });
  const [blockId, setBlockId] = useState(prefill.fields.blockId || '');
  const [scenarios, setScenarios] = useState(readScenarios);

  useEffect(() => {
    const h = parseEstimateHash();
    if (h.blockId) {
      const b = getOpportunity(h.blockId);
      const p = blockPrefillForEstimate(b);
      if (p.fields.mineral) setMineral(p.fields.mineral);
      if (p.fields.scale) setScale(p.fields.scale);
      if (p.fields.acres != null) setAcres(String(p.fields.acres));
      setBlockId(h.blockId);
      if (p.fields.licenceStage === 'prospecting_licence') setLicence('prospecting_licence');
      if (p.fields.licenceStage === 'mining_lease') setLicence('mining_lease');
    } else if (h.mineral) setMineral(h.mineral);
  }, []);

  const result = useMemo(
    () =>
      buildInvestigationEstimate({
        mineral,
        scale,
        licence,
        acres,
        explorationYear,
        tonnes,
        limestoneRoute,
        salePrice,
        includeEpa,
        epaType,
        projectCost,
        blockId: blockId || null,
        userCosts,
        annualFeeYears
      }),
    [
      mineral,
      scale,
      licence,
      acres,
      explorationYear,
      tonnes,
      limestoneRoute,
      salePrice,
      includeEpa,
      epaType,
      projectCost,
      blockId,
      userCosts,
      annualFeeYears
    ]
  );

  function saveScenario() {
    if (!result || scenarios.length >= 3) return;
    const next = [
      ...scenarios,
      {
        id: 'sc-' + Date.now(),
        name: `${mineral} · ${scale} · ${licence}`,
        savedAt: new Date().toISOString(),
        result
      }
    ].slice(0, 3);
    setScenarios(next);
    saveScenarios(next);
  }

  const needsLimestoneRoute = ['Limestone', 'Argillaceous clay'].includes(mineral);
  const needsSale = limestoneRoute === 'cement' || mineral === 'Potash brine';

  return (
    <section className="pe-desk">
      <div className="pe-hero">
        <div>
          <span className="source-eyebrow">PUNJAB · LIVE ESTIMATOR</span>
          <h2>Investigation cost scenario</h2>
          <p>Published Punjab rates, updated as you edit. Illustrative only — not a quote or investment return.</p>
        </div>
        <a href="#coverage">Coverage →</a>
      </div>

      {!!prefill.provenance?.length && (
        <div className="pe-prefill">
          <strong>Pre-filled from block</strong>
          <ul>
            {prefill.provenance.map((p) => (
              <li key={p.field}>
                <em>{p.field}</em>: {String(p.value)}
              </li>
            ))}
          </ul>
          {prefill.fields.calculationExcluded && (
            <p className="pe-warn">Needs source review — uncertain reserve amounts are not calculated.</p>
          )}
        </div>
      )}

      <div className="pe-layout">
        <aside className="pe-inputs">
          <h3>Inputs</h3>
          <div className="pe-form pe-form-stack">
            <label>
              Mineral
              <select value={mineral} onChange={(e) => setMineral(e.target.value)} aria-label="Mineral">
                {minerals.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            <label>
              Scale
              <select value={scale} onChange={(e) => setScale(e.target.value)} aria-label="Scale">
                <option value="small">Small-scale</option>
                <option value="large">Large-scale</option>
              </select>
            </label>
            <label>
              Licence / stage
              <select value={licence} onChange={(e) => setLicence(e.target.value)} aria-label="Licence">
                {LICENCE_OPTIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Area (acres)
              <input
                inputMode="decimal"
                value={acres}
                onChange={(e) => setAcres(e.target.value)}
                placeholder="e.g. 80"
                aria-label="Acres"
              />
            </label>
            {licence === 'exploration' && (
              <label>
                Exploration year (1–9)
                <input
                  inputMode="numeric"
                  value={explorationYear}
                  onChange={(e) => setExplorationYear(e.target.value)}
                  aria-label="Exploration year"
                />
              </label>
            )}
            {scale === 'small' && (
              <label>
                Annual-fee years
                <input
                  inputMode="numeric"
                  value={annualFeeYears}
                  onChange={(e) => setAnnualFeeYears(e.target.value)}
                  aria-label="Annual fee years"
                />
              </label>
            )}
            <label>
              Annual tonnes (royalty)
              <input
                inputMode="decimal"
                value={tonnes}
                onChange={(e) => setTonnes(e.target.value)}
                placeholder="optional"
                aria-label="Tonnes"
              />
            </label>
            {needsLimestoneRoute && (
              <label>
                Royalty route
                <select
                  value={limestoneRoute}
                  onChange={(e) => setLimestoneRoute(e.target.value)}
                  aria-label="Limestone route"
                >
                  <option value="choose">Choose route</option>
                  <option value="ordinary">Ordinary per-tonne</option>
                  <option value="cement">Cement 6% of sale price</option>
                </select>
              </label>
            )}
            {needsSale && (
              <label>
                Sale price (PKR)
                <input
                  inputMode="decimal"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  aria-label="Sale price"
                />
              </label>
            )}
            <label className="pe-check">
              <input type="checkbox" checked={includeEpa} onChange={(e) => setIncludeEpa(e.target.checked)} />
              Include EPA review fee
            </label>
            {includeEpa && (
              <>
                <label>
                  Assessment type
                  <select value={epaType} onChange={(e) => setEpaType(e.target.value)}>
                    <option>IEE</option>
                    <option>EIA</option>
                  </select>
                </label>
                <label>
                  Project cost (PKR)
                  <input
                    inputMode="decimal"
                    value={projectCost}
                    onChange={(e) => setProjectCost(e.target.value)}
                  />
                </label>
              </>
            )}
            <label>
              Linked block
              <select value={blockId} onChange={(e) => setBlockId(e.target.value)} aria-label="Block">
                <option value="">None</option>
                {allOpportunities().map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.officialId} ({o.observedStatus.label})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <details className="pe-user">
            <summary>Optional quotes (PKR)</summary>
            <div className="pe-form pe-form-stack">
              {[
                ['drilling', 'Drilling / studies'],
                ['consultants', 'Consultants'],
                ['landRent', 'Land rent'],
                ['equipment', 'Equipment'],
                ['power', 'Power'],
                ['other', 'Other']
              ].map(([k, lab]) => (
                <label key={k}>
                  {lab}
                  <input
                    inputMode="decimal"
                    value={userCosts[k]}
                    onChange={(e) => setUserCosts({ ...userCosts, [k]: e.target.value })}
                  />
                </label>
              ))}
            </div>
          </details>
        </aside>

        <ResultView result={result} onSave={saveScenario} savedCount={scenarios.length} />
      </div>
    </section>
  );
}

export function CompareScenariosView() {
  const [scenarios, setScenarios] = useState(readScenarios);

  function clear() {
    setScenarios([]);
    saveScenarios([]);
  }

  function exportAll() {
    const rows = [['Scenario', 'Field', 'Value']];
    scenarios.forEach((s, idx) => {
      rows.push([s.name, 'Saved at', s.savedAt]);
      rows.push([s.name, 'As of', s.result.asOf]);
      s.result.assumptions.forEach((a) => rows.push([s.name, 'Assumption', a]));
      rows.push([s.name, 'Expense subtotal', s.result.subtotal.amount == null ? 'unknown' : String(s.result.subtotal.amount)]);
      rows.push([s.name, 'Security cash', s.result.securityCash.amount == null ? 'unknown' : String(s.result.securityCash.amount)]);
      rows.push([s.name, 'Excluded', s.result.subtotal.excluded.join(' | ')]);
      for (const g of ['A', 'B', 'C', 'D', 'E', 'F', 'G']) {
        for (const l of s.result.groups[g]) {
          rows.push([s.name, `${g}: ${l.label}`, l.amount == null ? 'unknown' : String(l.amount)]);
          if (l.warning) rows.push([s.name, `${g} warning`, l.warning]);
        }
      }
      rows.push([s.name, 'Evidence note', idx === 0 ? 'Compare evidence quality as well as price' : '']);
    });
    downloadCsv('StrataIQ-scenario-compare.csv', rows);
  }

  if (!scenarios.length) {
    return (
      <section className="pe-desk">
        <h2>Compare scenarios</h2>
        <p>Save up to three illustrative estimates from the estimator, then compare them here. Stored in this browser only.</p>
        <a href="#estimate">Open estimator →</a>
      </section>
    );
  }

  return (
    <section className="pe-desk print-area">
      <div className="pe-hero">
        <div>
          <span className="source-eyebrow">COMPARE · LOCAL SCENARIOS</span>
          <h2>Side-by-side investigation scenarios</h2>
          <p>Differences in evidence quality matter as much as differences in price. As of {ESTIMATE_AS_OF}.</p>
        </div>
        <div className="pe-actions">
          <button type="button" onClick={exportAll}>Export comparison CSV</button>
          <button type="button" onClick={() => window.print()}>Print / PDF</button>
          <button type="button" onClick={clear}>Clear saved</button>
        </div>
      </div>
      <div className={'pe-compare cols-' + scenarios.length}>
        {scenarios.map((s) => (
          <article key={s.id} className="pe-compare-card">
            <h3>{s.name}</h3>
            <small>Saved {s.savedAt.slice(0, 10)} · As of {s.result.asOf}</small>
            <ul>
              {s.result.assumptions.map((a) => <li key={a}>{a}</li>)}
            </ul>
            <p><strong>Expense subtotal:</strong> {s.result.subtotal.amountDisplay}</p>
            <p><strong>Security cash:</strong> {s.result.securityCash.amountDisplay}</p>
            <p className="pe-warn"><strong>Missing / excluded:</strong> {s.result.subtotal.excluded.slice(0, 6).join('; ')}…</p>
            <p><strong>Source-review flags in lines:</strong> {s.result.groups.E.filter((l) => l.kind === 'refused').length ? 'Yes — uncertain block figures present' : 'No refused block figures'}</p>
            <details>
              <summary>Line detail</summary>
              {[...s.result.groups.A, ...s.result.groups.B, ...s.result.groups.C, ...s.result.groups.D, ...s.result.groups.E, ...s.result.groups.F].map((l, i) => (
                <p key={i}><em>{l.label}</em>: {l.amountDisplay}{l.warning ? ` — ${l.warning}` : ''}</p>
              ))}
            </details>
          </article>
        ))}
      </div>
    </section>
  );
}

export function CoverageView() {
  return (
    <section className="pe-desk">
      <div className="pe-hero">
        <div>
          <span className="source-eyebrow">PAKISTAN COVERAGE</span>
          <h2>What has been reviewed — and what has not</h2>
          <p>StrataIQ aims to cover Pakistan. In this implementation, source-backed charge schedules and the opportunity registry are Punjab-specific. Checked {COVERAGE_CHECKED}.</p>
        </div>
        <a href="#opportunities">Punjab opportunities →</a>
      </div>
      <div className="pe-coverage">
        {JURISDICTION_COVERAGE.map((j) => (
          <article key={j.id} className={'pe-cov' + (j.reviewedCharges ? ' ready' : '')}>
            <h3>{j.id}</h3>
            <p>
              Charges: <strong>{j.reviewedCharges ? 'Reviewed' : 'Not reviewed'}</strong>
              {' · '}
              Opportunities: <strong>{j.reviewedOpportunities ? 'Reviewed sample registry' : 'Not reviewed'}</strong>
            </p>
            <p>{j.notes}</p>
            <ul>{j.gaps.map((g) => <li key={g}>{g}</li>)}</ul>
            {j.authorityUrl ? (
              <a href={j.authorityUrl} target="_blank" rel="noreferrer">{j.authorityName} ↗</a>
            ) : (
              <span className="pe-warn">No verified authority fee table linked.</span>
            )}
          </article>
        ))}
      </div>
      <p className="pe-note">Jurisdiction-specific schedules can be added later without copying Punjab rates into other provinces.</p>
    </section>
  );
}
