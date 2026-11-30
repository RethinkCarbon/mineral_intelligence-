/** Illustrative Punjab investigation estimate — uses Phase 1 charge records only. */

import {
  PUNJAB_CHARGES,
  ROYALTY_MINERALS,
  filterPunjabCharges,
  PUNJAB_CHECKED
} from './punjab-charges.js';
import { getOpportunity } from './punjab-opportunities.js';

export const ESTIMATE_AS_OF = PUNJAB_CHECKED;

const UNKNOWN = 'unknown';

function fmt(n) {
  if (n == null || Number.isNaN(n)) return UNKNOWN;
  return 'Rs ' + Number(n).toLocaleString('en-PK');
}

function line(partial) {
  return {
    group: '',
    label: '',
    amount: null,
    amountDisplay: UNKNOWN,
    unit: '',
    kind: 'published', // published | user | security | missing | refused
    formula: '',
    sourceTitle: '',
    sourceDate: '',
    sourceUrl: '',
    warning: '',
    ...partial
  };
}

function chargeSource(c) {
  return {
    sourceTitle: c.sourceTitle,
    sourceDate: `Published ${c.notificationDate}; effective ${c.effectiveDate}`,
    sourceUrl: c.sourceUrl
  };
}

function findRoyaltyMineral(name) {
  return ROYALTY_MINERALS.find((m) => m.mineral.toLowerCase() === String(name || '').toLowerCase());
}

function royaltyRatePkr(mineral, scale, limestoneRoute) {
  const m = findRoyaltyMineral(mineral);
  if (!m) return { ok: false, reason: 'No published per-tonne royalty mineral match in Phase 1 data.' };
  if (m.mineral === 'Potash brine') {
    return { ok: false, reason: 'Potash brine is 2% of sale price — provide a sale-price assumption; never treat 2% as Rs/tonne.', needsSalePrice: true, ratePct: 0.02, chargeId: 'pb-roy-potash-brine' };
  }
  if (m.mineral === 'Limestone' || m.mineral === 'Argillaceous clay') {
    if (!limestoneRoute || limestoneRoute === 'choose') {
      return { ok: false, reason: 'Choose ordinary per-tonne limestone/clay royalty or the cement-title 6% route before estimating.', needsRoute: true };
    }
    if (limestoneRoute === 'cement') {
      return { ok: false, reason: 'Cement-title royalty is 6% of ex-factory sale price of cement/clinker — provide sale-price assumption; ordinary per-tonne rate is not used.', needsSalePrice: true, ratePct: 0.06, cement: true, chargeId: 'pb-roy-cement-limestone-clay' };
    }
  }
  if (m.amountSmall != null) {
    if (scale !== 'small' && scale !== 'large') {
      return { ok: false, reason: 'This mineral has different small- and large-scale royalty rates. Select a scale.' };
    }
    const amount = scale === 'small' ? m.amountSmall : m.amountLarge;
    return { ok: true, amount, unit: 'per metric tonne', chargeId: scale === 'small' ? `pb-roy-${slug(m.mineral)}-small` : `pb-roy-${slug(m.mineral)}-large` };
  }
  return { ok: true, amount: m.amount, unit: 'per metric tonne', chargeId: `pb-roy-${slug(m.mineral)}` };
}

function slug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function getCharge(id) {
  return PUNJAB_CHARGES.find((c) => c.id === id);
}

/** Map UI licence stage to charge workflow helpers */
export const LICENCE_OPTIONS = [
  { id: 'recon', label: 'Large-scale reconnaissance', scale: 'large', stageHint: 0 },
  { id: 'exploration', label: 'Large-scale exploration', scale: 'large', stageHint: 0 },
  { id: 'retention', label: 'Mineral deposit retention', scale: 'large', stageHint: 2 },
  { id: 'mining_lease_large', label: 'Large-scale mining lease', scale: 'large', stageHint: 2 },
  { id: 'prospecting_licence', label: 'Small-scale prospecting licence', scale: 'small', stageHint: 0 },
  { id: 'mining_lease', label: 'Small-scale mining lease', scale: 'small', stageHint: 2 },
  { id: 'minor_mineral_lease', label: 'Minor-mineral / ordinary sand style title', scale: 'small', stageHint: 2 }
];

export function buildInvestigationEstimate(input) {
  const {
    mineral = 'Gypsum',
    scale = 'small',
    licence = 'mining_lease',
    acres = null,
    explorationYear = 1,
    tonnes = null,
    limestoneRoute = 'choose', // ordinary | cement | choose
    salePrice = null,
    includeEpa = false,
    epaType = 'IEE', // IEE | EIA
    projectCost = null,
    blockId = null,
    userCosts = {},
    annualFeeYears = 1
  } = input;

  const groups = { A: [], B: [], C: [], D: [], E: [], F: [], G: [] };
  const assumptions = [];
  const missing = [];
  const asOf = ESTIMATE_AS_OF;

  assumptions.push(`Mineral: ${mineral}`);
  assumptions.push(`Scale: ${scale}`);
  assumptions.push(`Licence / stage: ${licence}`);
  if (acres != null && acres !== '') assumptions.push(`Proposed area: ${acres} acres`);
  if (tonnes != null && tonnes !== '') assumptions.push(`Assumed annual dispatched tonnes: ${tonnes}`);
  assumptions.push(`Estimate as of: ${asOf}`);

  const lic = LICENCE_OPTIONS.find((l) => l.id === licence);
  const effectiveScale = scale || lic?.scale || 'small';

  // --- A: application / admin (non-security) ---
  const appCharges = filterPunjabCharges(PUNJAB_CHARGES, {
    scale: effectiveScale,
    mineral,
    category: 'application',
    includeOtherAdmin: false
  }).filter((c) => !c.isSecurity);

  const wantedAppIds = [];
  if (licence === 'recon') wantedAppIds.push('pb-ls-recon-app');
  if (licence === 'exploration') wantedAppIds.push('pb-ls-expl-app');
  if (licence === 'retention') wantedAppIds.push('pb-ls-ret-app');
  if (licence === 'mining_lease_large') wantedAppIds.push('pb-ls-ml-app');
  if (licence === 'prospecting_licence') {
    /* security shown in E/security; application may be small-scale app fees */
  }
  if (licence === 'mining_lease' || licence === 'minor_mineral_lease' || licence === 'prospecting_licence') {
    const coalSaltIron = ['coal', 'rock salt', 'iron ore'].includes(mineral.toLowerCase());
    wantedAppIds.push(coalSaltIron ? 'pb-ss-app-coal-salt-iron' : 'pb-ss-app-other');
    if (licence !== 'prospecting_licence') wantedAppIds.push('pb-ss-plan');
  }

  const selectedApps = appCharges.filter((c) => wantedAppIds.includes(c.id));
  for (const c of selectedApps) {
    groups.A.push(line({
      group: 'A',
      label: c.title,
      amount: c.amount,
      amountDisplay: c.amountDisplay,
      unit: c.unit,
      kind: 'published',
      formula: `${c.amountDisplay} ${c.unit}`,
      warning: c.exception || '',
      ...chargeSource(c)
    }));
  }
  if (!selectedApps.length) {
    groups.G.push(line({ group: 'G', label: 'No matching published application fee for this licence selection', kind: 'missing', amountDisplay: UNKNOWN }));
  }

  // Securities (cash required, not expense)
  const securities = filterPunjabCharges(PUNJAB_CHARGES, {
    scale: effectiveScale,
    mineral,
    category: 'application',
    includeOtherAdmin: false
  }).filter((c) => c.isSecurity);
  let secIds = [];
  if (licence === 'prospecting_licence') secIds = ['pb-pl-security'];
  if (licence === 'mining_lease' || licence === 'minor_mineral_lease') {
    const coalSalt = ['coal', 'rock salt'].includes(mineral.toLowerCase());
    secIds = [coalSalt ? 'pb-ml-security-coal-salt' : 'pb-ml-security-other'];
  }
  for (const c of securities.filter((s) => secIds.includes(s.id))) {
    groups.E.push(line({
      group: 'E',
      label: c.title + ' (security deposit — cash required, not an expense total)',
      amount: c.amount,
      amountDisplay: c.amountDisplay,
      unit: c.unit,
      kind: 'security',
      formula: c.amountDisplay,
      warning: 'Not added to expense subtotal. Refund depends on applicable terms.',
      ...chargeSource(c)
    }));
  }

  // --- B: annual ---
  const acresNum = acres === '' || acres == null ? null : Number(acres);
  if (effectiveScale === 'large' && licence === 'exploration' && acresNum != null && !Number.isNaN(acresNum)) {
    const year = Number(explorationYear) || 1;
    let rentId = 'pb-ls-rent-expl-1-3';
    let rate = 100;
    if (year === 1 || year === 2 || year === 3) { rentId = 'pb-ls-rent-expl-1-3'; rate = 100; }
    else if (year >= 4 && year <= 9) {
      const map = { 4: 200, 5: 300, 6: 400, 7: 500, 8: 600, 9: 700 };
      rate = map[year];
      rentId = `pb-ls-rent-expl-${year}`;
    }
    const c = getCharge(rentId) || getCharge('pb-ls-rent-expl-1-3');
    const total = rate * acresNum;
    groups.B.push(line({
      group: 'B',
      label: `Large-scale exploration annual rent (year ${year})`,
      amount: total,
      amountDisplay: fmt(total),
      unit: 'for stated acres · one year',
      kind: 'published',
      formula: `${fmt(rate)} per acre × ${acresNum} acres`,
      warning: '',
      ...chargeSource(c)
    }));
  } else if (effectiveScale === 'large' && licence === 'recon' && acresNum != null) {
    const c = getCharge('pb-ls-rent-recon-y1');
    const total = 50 * acresNum;
    groups.B.push(line({
      group: 'B',
      label: c.title,
      amount: total,
      amountDisplay: fmt(total),
      unit: 'for stated acres · year 1',
      kind: 'published',
      formula: `Rs 50 per acre × ${acresNum} acres`,
      ...chargeSource(c)
    }));
  } else if (effectiveScale === 'large' && (licence === 'mining_lease_large')) {
    const c = getCharge('pb-ls-rent-ml-bands');
    groups.B.push(line({
      group: 'B',
      label: c.title,
      amount: null,
      amountDisplay: UNKNOWN,
      unit: 'per acre per year (bands)',
      kind: 'refused',
      formula: 'Not calculated',
      warning: 'Calculation needs clarification — published area bands overlap in wording. Bands are shown; no definitive annual-rent total is invented.',
      ...chargeSource(c)
    }));
    missing.push('Large-scale mining-lease annual rent total (overlapping bands)');
  } else if (effectiveScale === 'small' && acresNum != null && !Number.isNaN(acresNum)) {
    const c = getCharge('pb-ss-annual-fee');
    const years = Math.max(1, Math.min(10, Number(annualFeeYears) || 1));
    let fee = 200 * acresNum;
    const parts = [];
    for (let y = 1; y <= years; y++) {
      parts.push({ year: y, fee });
      fee = fee * 1.5;
    }
    groups.B.push(line({
      group: 'B',
      label: `Small-scale annual fee (starting year)`,
      amount: parts[0].fee,
      amountDisplay: fmt(parts[0].fee),
      unit: 'year 1 · payable in advance',
      kind: 'published',
      formula: `Rs 200 per acre × ${acresNum} acres`,
      warning: 'Notification: fee increases 50% over the last fee paid each year.',
      ...chargeSource(c)
    }));
    if (years > 1) {
      groups.B.push(line({
        group: 'B',
        label: `Small-scale annual fee projection (${years} years)`,
        amount: parts.reduce((s, p) => s + p.fee, 0),
        amountDisplay: fmt(parts.reduce((s, p) => s + p.fee, 0)),
        unit: 'sum of projected years',
        kind: 'published',
        formula: parts.map((p) => `Y${p.year}: ${fmt(p.fee)}`).join(' → ') + ' (each year = prior × 1.5)',
        warning: 'Illustrative escalation from the starting calculated fee; confirm how the department applies “last fee paid”.',
        ...chargeSource(c)
      }));
    }
  } else if (acresNum == null && ['mining_lease', 'mining_lease_large', 'exploration', 'recon', 'prospecting_licence'].includes(licence)) {
    missing.push('Area in acres (needed for annual holding estimates)');
  }

  // --- C: royalty / dead rent ---
  const tonnesNum = tonnes === '' || tonnes == null ? null : Number(tonnes);
  const roy = royaltyRatePkr(mineral, effectiveScale, limestoneRoute);
  let royaltyAmount = null;
  if (roy.needsRoute) {
    groups.C.push(line({
      group: 'C',
      label: 'Royalty route not selected',
      amount: null,
      amountDisplay: UNKNOWN,
      kind: 'missing',
      formula: '',
      warning: roy.reason
    }));
    missing.push('Limestone/clay royalty route (ordinary vs cement title)');
  } else if (roy.needsSalePrice) {
    const sale = salePrice === '' || salePrice == null ? null : Number(salePrice);
    const c = getCharge(roy.chargeId);
    if (sale == null || Number.isNaN(sale)) {
      groups.C.push(line({
        group: 'C',
        label: roy.cement ? 'Cement-title royalty (6% of sale price)' : 'Potash brine royalty (2% of sale price)',
        amount: null,
        amountDisplay: UNKNOWN,
        kind: 'missing',
        formula: '',
        warning: roy.reason,
        ...chargeSource(c || { sourceTitle: '', notificationDate: '', effectiveDate: '', sourceUrl: '' })
      }));
      missing.push('Sale-price assumption for percentage royalty');
    } else {
      royaltyAmount = sale * roy.ratePct;
      groups.C.push(line({
        group: 'C',
        label: roy.cement ? 'Possible cement-title royalty (illustrative)' : 'Possible potash-brine royalty (illustrative)',
        amount: royaltyAmount,
        amountDisplay: fmt(royaltyAmount),
        unit: 'from assumed sale price',
        kind: 'published',
        formula: `${(roy.ratePct * 100)}% × ${fmt(sale)}`,
        warning: 'Depends on your sale-price assumption — not a fixed Rs/tonne rate.',
        ...chargeSource(c)
      }));
    }
  } else if (!roy.ok) {
    groups.C.push(line({ group: 'C', label: 'Royalty', amount: null, amountDisplay: UNKNOWN, kind: 'missing', warning: roy.reason }));
    missing.push(roy.reason);
  } else if (tonnesNum == null || Number.isNaN(tonnesNum)) {
    const c = getCharge(roy.chargeId);
    groups.C.push(line({
      group: 'C',
      label: `Published royalty rate — ${mineral}`,
      amount: roy.amount,
      amountDisplay: fmt(roy.amount),
      unit: roy.unit,
      kind: 'published',
      formula: 'Rate only — enter assumed dispatched tonnes to estimate a payment',
      warning: '',
      ...chargeSource(c)
    }));
    missing.push('Assumed annual dispatched tonnes (for royalty estimate)');
  } else {
    const c = getCharge(roy.chargeId);
    royaltyAmount = roy.amount * tonnesNum;
    groups.C.push(line({
      group: 'C',
      label: `Possible production royalty — ${mineral}`,
      amount: royaltyAmount,
      amountDisplay: fmt(royaltyAmount),
      unit: 'for assumed tonnes · one year',
      kind: 'published',
      formula: `${fmt(roy.amount)} per tonne × ${tonnesNum} tonnes`,
      warning: 'Illustrative only — not proof of production capability.',
      ...chargeSource(c)
    }));
  }

  // Dead rent vs royalty for small-scale mining lease
  if (effectiveScale === 'small' && licence === 'mining_lease' && acresNum != null && !Number.isNaN(acresNum)) {
    const coalSalt = ['coal', 'rock salt'].includes(mineral.toLowerCase());
    const dr = getCharge(coalSalt ? 'pb-ss-dead-rent-coal-salt' : 'pb-ss-dead-rent-other');
    const dead = (dr.amount || 0) * acresNum;
    groups.C.push(line({
      group: 'C',
      label: dr.title,
      amount: dead,
      amountDisplay: fmt(dead),
      unit: 'per year for stated acres',
      kind: 'published',
      formula: `${dr.amountDisplay} × ${acresNum} acres`,
      warning: 'Compare with royalty — do not add both as mandatory.',
      ...chargeSource(dr)
    }));
    if (royaltyAmount != null) {
      const higher = Math.max(royaltyAmount, dead);
      const which = royaltyAmount >= dead ? 'royalty' : 'dead rent';
      groups.C.push(line({
        group: 'C',
        label: 'Higher of royalty or dead rent (FAQ comparison)',
        amount: higher,
        amountDisplay: fmt(higher),
        unit: 'illustrative annual production payment',
        kind: 'published',
        formula: `max(royalty ${fmt(royaltyAmount)}, dead rent ${fmt(dead)}) → ${which}`,
        warning: 'Department FAQ: lessee pays royalty OR dead rent, whichever is higher. Not summed.',
        sourceTitle: 'Punjab Mines & Minerals FAQs + 2021 dead rent / 2024 royalty schedules',
        sourceDate: asOf,
        sourceUrl: 'https://mnm.punjab.gov.pk/faqs'
      }));
    } else {
      missing.push('Royalty tonne assumption (to complete royalty vs dead-rent comparison)');
    }
  }

  // --- D: EPA ---
  if (includeEpa) {
    const c = getCharge('pb-epa-iee-eia-bands');
    const cost = projectCost === '' || projectCost == null ? null : Number(projectCost);
    if (cost == null || Number.isNaN(cost)) {
      groups.D.push(line({
        group: 'D',
        label: 'EPA review fee',
        amount: null,
        amountDisplay: UNKNOWN,
        kind: 'missing',
        warning: 'Enter estimated project cost to map Schedule III review fees. This tool does not decide whether IEE or EIA is legally required.',
        ...chargeSource(c)
      }));
      missing.push('Project cost for EPA review-fee band');
    } else {
      let fee = 0;
      let band = '';
      if (cost <= 5000000) { fee = 0; band = 'up to Rs 5 million'; }
      else if (cost <= 10000000) { fee = epaType === 'EIA' ? 15000 : 10000; band = 'Rs 5,000,001–10 million'; }
      else { fee = epaType === 'EIA' ? 30000 : 15000; band = 'above Rs 10 million'; }
      groups.D.push(line({
        group: 'D',
        label: `EPA ${epaType} review fee (${band})`,
        amount: fee,
        amountDisplay: fee === 0 ? 'Rs 0 (nil review fee)' : fmt(fee),
        unit: 'review fee only',
        kind: 'published',
        formula: `Schedule III band for project cost ${fmt(cost)} · user-selected ${epaType}`,
        warning: 'Nil review fee does not mean assessment is unnecessary. Report preparation costs are separate. Tool does not determine legal assessment type.',
        ...chargeSource(c)
      }));
    }
  }

  // --- E: block-specific ---
  const block = blockId ? getOpportunity(blockId) : null;
  if (block) {
    const obs = block.observedStatus?.code || 'unverified';
    if (obs === 'closed' || obs === 'unverified') {
      groups.E.push(line({
        group: 'E',
        label: `Block ${block.officialId} status`,
        amount: null,
        amountDisplay: UNKNOWN,
        kind: 'missing',
        warning: `Observed status: ${obs}. Closed or status-unverified blocks are not treated as currently available opportunities. Historical notice figures may still be shown for research.`
      }));
    }
    if (block.calculationExcluded || block.reviewState === 'needs_clarification') {
      groups.E.push(line({
        group: 'E',
        label: 'Block reserve / uncertain figures',
        amount: null,
        amountDisplay: UNKNOWN,
        kind: 'refused',
        warning: 'Needs source review — uncertain amounts are not used in calculations.'
      }));
      missing.push('Verified block reserve price (OCR/source review outstanding)');
    } else if (block.reservePrice?.usableInCalc && block.reservePrice.amount != null) {
      groups.E.push(line({
        group: 'E',
        label: 'Published reserve price (bidding reference — not winning bid or automatic fee)',
        amount: block.reservePrice.amount,
        amountDisplay: block.reservePrice.amountDisplay,
        unit: 'bidding reference',
        kind: 'published',
        formula: 'From reviewed notice',
        warning: block.reservePrice.note,
        sourceTitle: block.documents?.[0]?.label || 'Block notice',
        sourceDate: block.statusCheckedAt,
        sourceUrl: block.documents?.[0]?.url || ''
      }));
    }
    if (block.registrationPayment?.usableInCalc && block.registrationPayment.amount != null) {
      groups.E.push(line({
        group: 'E',
        label: 'Notice registration / participation security',
        amount: block.registrationPayment.amount,
        amountDisplay: block.registrationPayment.amountDisplay,
        unit: 'security / deposit per notice',
        kind: 'security',
        formula: block.registrationPayment.amountDisplay,
        warning: 'Shown as cash/security per notice — not merged into expense subtotal as a spent fee.',
        sourceTitle: block.documents?.[0]?.label || 'Block notice',
        sourceDate: block.statusCheckedAt,
        sourceUrl: block.documents?.[0]?.url || ''
      }));
    }
    if (block.notices?.length > 1) {
      for (const n of block.notices) {
        groups.E.push(line({
          group: 'E',
          label: `Notice history — ${n.label}`,
          amount: n.reservePrice?.needsSourceReview ? null : n.reservePrice?.amount,
          amountDisplay: n.reservePrice?.needsSourceReview ? UNKNOWN : (n.reservePrice?.amountDisplay || UNKNOWN),
          unit: 'dated notice reserve',
          kind: n.reservePrice?.needsSourceReview ? 'refused' : 'published',
          formula: n.published,
          warning: n.note || (n.reservePrice?.needsSourceReview ? 'Needs source review' : ''),
          sourceTitle: n.label,
          sourceDate: n.published,
          sourceUrl: n.url
        }));
      }
    }
  }

  // --- F: user estimates ---
  const userKeys = [
    ['drilling', 'Drilling / studies (user estimate)'],
    ['consultants', 'Consultants / technical reports (user estimate)'],
    ['landRent', 'Private-land rent (user estimate)'],
    ['equipment', 'Equipment (user estimate)'],
    ['power', 'Power connection (user estimate)'],
    ['other', 'Other project costs (user estimate)']
  ];
  for (const [key, label] of userKeys) {
    const v = userCosts[key];
    if (v === '' || v == null) continue;
    const n = Number(v);
    if (Number.isNaN(n)) continue;
    groups.F.push(line({
      group: 'F',
      label,
      amount: n,
      amountDisplay: fmt(n),
      unit: 'user assumption',
      kind: 'user',
      formula: 'Entered by user — not an official rate',
      warning: 'Assumption, not a published government charge.',
      sourceTitle: 'User scenario input',
      sourceDate: asOf,
      sourceUrl: ''
    }));
  }

  // --- G: missing ---
  for (const m of [...new Set(missing)]) {
    if (!groups.G.some((g) => g.label === m)) {
      groups.G.push(line({ group: 'G', label: m, amount: null, amountDisplay: UNKNOWN, kind: 'missing' }));
    }
  }
  groups.G.push(line({
    group: 'G',
    label: 'Items that usually still need quotations',
    amount: null,
    amountDisplay: UNKNOWN,
    kind: 'missing',
    warning: 'Drilling, consultants, private-land rent, equipment, power, financing and award-specific payments are typically site-specific.'
  }));

  const expenseLines = [...groups.A, ...groups.B, ...groups.C, ...groups.D, ...groups.F].filter(
    (l) => l.kind === 'published' || l.kind === 'user'
  ).filter((l) => l.amount != null && !Number.isNaN(l.amount));

  // Compatible subtotal: application + unambiguous annual starting fee + EPA review + user — exclude royalty/dead-rent comparison double count
  const subtotalLines = expenseLines.filter((l) => {
    if (l.label.includes('Higher of royalty or dead rent')) return true;
    if (l.label.includes('Possible production royalty') && groups.C.some((x) => x.label.includes('Higher of royalty'))) return false;
    if (l.label.includes('Dead rent') && groups.C.some((x) => x.label.includes('Higher of royalty'))) return false;
    if (l.kind === 'refused' || l.amount == null) return false;
    if (l.label.includes('projection')) return false;
    if (l.label.includes('Published royalty rate —') && l.unit === 'per metric tonne' && !String(l.formula).includes('×')) return false;
    return true;
  });

  const subtotal = subtotalLines.reduce((s, l) => s + l.amount, 0);
  const securityTotal = [...groups.E].filter((l) => l.kind === 'security' && l.amount != null).reduce((s, l) => s + l.amount, 0);
  const excluded = [
    ...groups.B.filter((l) => l.kind === 'refused').map((l) => l.label),
    ...groups.E.filter((l) => l.kind === 'refused' || l.kind === 'missing').map((l) => l.label),
    ...groups.G.map((l) => l.label),
    'Winning bid (unknown)',
    'Approval timelines / investment return (not calculated)'
  ];

  return {
    title: 'Illustrative investigation estimate',
    asOf,
    assumptions,
    input: { mineral, scale: effectiveScale, licence, acres: acresNum, explorationYear, tonnes: tonnesNum, limestoneRoute, salePrice, includeEpa, epaType, projectCost, blockId, userCosts, annualFeeYears },
    groups,
    subtotal: {
      amount: subtotal,
      amountDisplay: fmt(subtotal),
      label: 'Subtotal of compatible known expense lines in this scenario (same illustrative period)',
      included: subtotalLines.map((l) => l.label),
      excluded
    },
    securityCash: {
      amount: securityTotal,
      amountDisplay: securityTotal ? fmt(securityTotal) : UNKNOWN,
      label: 'Potential cash / security requirements (not added to expense subtotal)'
    },
    disclaimer: 'This is not a total cost to mine, not an investment return, and not a government quote. Paying a fee does not grant a mining right.'
  };
}

export function estimateToCsvRows(result) {
  const rows = [
    ['Section', 'Label', 'Amount PKR', 'Display', 'Unit', 'Kind', 'Formula', 'Source title', 'Source date', 'Source URL', 'Warning']
  ];
  rows.push(['Meta', 'As of', '', result.asOf, '', 'meta', '', '', '', '', '']);
  rows.push(['Meta', 'Title', '', result.title, '', 'meta', '', '', '', '', result.disclaimer]);
  for (const a of result.assumptions) rows.push(['Assumption', a, '', '', '', 'assumption', '', '', '', '', '']);
  for (const g of ['A', 'B', 'C', 'D', 'E', 'F', 'G']) {
    for (const l of result.groups[g]) {
      rows.push([
        g,
        l.label,
        l.amount == null ? 'unknown' : String(l.amount),
        l.amountDisplay || 'unknown',
        l.unit || '',
        l.kind,
        l.formula || '',
        l.sourceTitle || '',
        l.sourceDate || '',
        l.sourceUrl || '',
        l.warning || ''
      ]);
    }
  }
  rows.push(['Subtotal', result.subtotal.label, result.subtotal.amount == null ? 'unknown' : String(result.subtotal.amount), result.subtotal.amountDisplay, '', 'subtotal', '', '', '', '', 'Excluded: ' + result.subtotal.excluded.join('; ')]);
  rows.push(['Security', result.securityCash.label, result.securityCash.amount == null ? 'unknown' : String(result.securityCash.amount), result.securityCash.amountDisplay, '', 'security', '', '', '', '', '']);
  return rows;
}
