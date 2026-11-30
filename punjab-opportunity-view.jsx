import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  allOpportunities,
  getOpportunity,
  DISTRICT_ANCHORS,
  OPPORTUNITY_CHECKED,
  OPPORTUNITY_SOURCES,
  OCT_2026_SOURCE_NOTE
} from './punjab-opportunities';
import { PunjabCostsDesk } from './punjab-costs';
import { PunjabEstimateTeaser } from './punjab-estimate';
import { GSP_OCCURRENCE_SOURCE } from './gsp-occurrences';
import { GSP_IMAGE_OVERLAY } from './gsp-overlay';
import {
  GSP_ROCK_SALT_DISCLAIMER,
  rockSaltPilotById,
  rockSaltPilotMapped,
  rockSaltPilotSummary,
  rockSaltPilotUnresolved
} from './gsp-rock-salt-pilot';
import {
  BASEMAP_OPTIONS,
  HAS_MAPTILER,
  MAX_ZOOM,
  basemapNote,
  createBasemapLayer
} from './map-basemap';
import { DISTRICT_BOUNDS, PUNJAB_VIEW } from './punjab-map-highlights';
import './punjab-opportunity-view.css';

function parseOppHash() {
  const raw = location.hash.replace(/^#/, '');
  const [path, qs] = raw.split('?');
  const parts = path.split('/');
  const params = new URLSearchParams(qs || '');
  const id = parts[0] === 'opportunities' ? parts[1] || null : null;
  let mode = params.get('view') || params.get('mode');
  if (mode === 'minerals' || mode === 'blocks') {
    /* ok */
  } else if (id) mode = 'blocks';
  else mode = 'minerals';
  const site = params.get('site') || null;
  return { id, mode, site };
}

function writeOppHash({ mode = 'minerals', id = null, site = null }) {
  const params = new URLSearchParams();
  if (mode === 'blocks') params.set('view', 'blocks');
  if (mode === 'minerals' && site) params.set('site', site);
  const q = params.toString();
  const path = 'opportunities' + (id && mode === 'blocks' ? '/' + id : '');
  location.hash = path + (q ? '?' + q : '');
}

function StatusPill({ obs, historical }) {
  return (
    <span className={'po-status po-' + obs.code}>
      {obs.label}{historical ? ' · Historical notice' : ''}
    </span>
  );
}

function Fact({ label, children }) {
  return (
    <div className="po-fact">
      <span>{label}</span>
      <div>{children}</div>
    </div>
  );
}

function formatNoticeWindow(record) {
  if (record.applicationOpenAt || record.applicationCloseAt) {
    return `${(record.applicationOpenAt || '—').slice(0, 10)} → ${(record.applicationCloseAt || '—').slice(0, 10)}`;
  }
  if (record.auctionStartAt || record.auctionEndAt) {
    return `${(record.auctionStartAt || '—').slice(0, 10)} → ${(record.auctionEndAt || '—').slice(0, 10)}`;
  }
  return 'Dates not established on reviewed pages';
}

function publicReserveSummary(record) {
  const rp = record.reservePrice;
  if (rp?.usableInCalc && rp.amount != null) {
    return { show: true, text: rp.amountDisplay };
  }
  return { show: false, text: 'Reserve price not established in reviewed notices' };
}

function bucketBlocks(list) {
  const open = [];
  const past = [];
  const unknown = [];
  list.forEach((o) => {
    const code = o.observedStatus?.code;
    if (code === 'open' || code === 'scheduled') open.push(o);
    else if (code === 'closed' || code === 'awarded' || code === 'cancelled') past.push(o);
    else unknown.push(o);
  });
  return { open, past, unknown };
}

function BlockProfile({ id, onBack }) {
  const record = getOpportunity(id);
  if (!record) {
    return (
      <div className="po-empty">
        <h3>Block not in the reviewed registry</h3>
        <p>Absence from StrataIQ does not mean the ground is vacant or available to lease.</p>
        <button type="button" onClick={onBack}>Back to map</button>
      </div>
    );
  }
  const hist = record.flags?.includes('historical_notice');
  const reserve = publicReserveSummary(record);
  return (
    <article className="po-profile po-profile-overlay">
      <button type="button" className="po-back" onClick={onBack}>← Back to map</button>
      <div className="po-profile-top">
        <div>
          <span className="source-eyebrow">BLOCK PROFILE · PUNJAB</span>
          <h2>{record.officialId}</h2>
          <p>{record.summary}</p>
          <StatusPill obs={record.observedStatus} historical={hist} />
          <p className="po-checked">
            Last checked {record.statusCheckedAt} ·{' '}
            <a href={record.documents[0]?.url} target="_blank" rel="noreferrer">View official notice ↗</a>
          </p>
        </div>
        <aside className="po-derived">
          <span className="source-eyebrow">WHAT THIS STATUS MEANS</span>
          <p><strong>Published wording:</strong> {record.announcedStatus}</p>
          <p><strong>Observed status:</strong> {record.observedStatus.label}</p>
          <p>{record.observedStatus.logic}</p>
        </aside>
      </div>
      <div className="po-grid">
        <Fact label="Mineral">{record.mineral}</Fact>
        <Fact label="District / locality">{record.district} · {record.locality}</Fact>
        <Fact label="Opportunity type">{record.noticeCategoryLabel}</Fact>
        <Fact label="Reserve price">
          <strong>{reserve.show ? reserve.text : 'Not shown in summary'}</strong>
          <small>{reserve.show ? record.reservePrice.note : 'Uncertain OCR figures stay in Sources & details.'}</small>
        </Fact>
        <Fact label="Dates">{formatNoticeWindow(record)}</Fact>
        <Fact label="Area">{record.areaValue != null ? `${record.areaValue} ${record.areaUnit}` : 'Not established'}</Fact>
      </div>
      <div className="po-split">
        <section>
          <h3>Sources & details</h3>
          <p>Approximate district location; block boundary unavailable.</p>
          <ul className="po-docs">
            {record.documents.map((d) => (
              <li key={d.url}><a href={d.url} target="_blank" rel="noreferrer">{d.label} ↗</a></li>
            ))}
          </ul>
          {record.notices?.length > 0 && (
            <>
              <h3>Notice history</h3>
              <ul className="po-docs">
                {record.notices.map((n) => (
                  <li key={n.id}>
                    <strong>{n.label}</strong> · {n.published}
                    {n.reservePrice?.usableInCalc && n.reservePrice?.amount != null
                      ? `: ${n.reservePrice.amountDisplay}`
                      : n.reservePrice?.needsSourceReview
                        ? ' · Amount needs source review'
                        : ''}
                    <br />
                    <a href={n.url} target="_blank" rel="noreferrer">Source document ↗</a>
                  </li>
                ))}
              </ul>
            </>
          )}
          {record.conflictNotes && <p className="po-warn">{record.conflictNotes}</p>}
        </section>
        <section>
          <h3>Next practical step</h3>
          <p>{record.nextStep.text}</p>
          <a href={`#stage/${record.nextStep.stageId}?province=Punjab`}>Open workflow · {record.nextStep.label} →</a>
          <PunjabEstimateTeaser mineral={record.mineral} blockId={record.id} />
        </section>
      </div>
      <section className="po-costs-full">
        <div className="po-costs-head">
          <div>
            <span className="source-eyebrow">PUBLISHED PUNJAB RATES · CONTEXT</span>
            <h3>Costs & requirements for this mineral</h3>
          </div>
        </div>
        <PunjabCostsDesk
          compact
          initialMineral={record.phase1Hints?.mineral || 'All minerals'}
          initialScale={record.phase1Hints?.scale === 'small' ? 'small' : record.phase1Hints?.scale === 'large' ? 'large' : 'All scales'}
        />
      </section>
    </article>
  );
}

function invalidateSoon(map) {
  if (!map) return;
  requestAnimationFrame(() => {
    map.invalidateSize({ animate: false });
    setTimeout(() => map.invalidateSize({ animate: false }), 220);
  });
}

function OpportunitiesMapShell({
  mode,
  onModeChange,
  siteId,
  onSelectSite,
  selectedBlockId,
  onSelectBlock,
  onOpenFullProfile
}) {
  const shellRef = useRef(null);
  const mapNode = useRef(null);
  const mapRef = useRef(null);
  const baseRef = useRef(null);
  const mineralLayer = useRef(null);
  const blockLayer = useRef(null);
  const gspOverlayRef = useRef(null);

  const sites = useMemo(() => rockSaltPilotMapped(), []);
  const unresolved = useMemo(() => rockSaltPilotUnresolved(), []);
  const pilotSummary = useMemo(() => rockSaltPilotSummary(), []);
  const blocks = useMemo(() => allOpportunities(), []);
  const buckets = useMemo(() => bucketBlocks(blocks), [blocks]);
  const selectedSite = siteId ? rockSaltPilotById(siteId) : null;
  const selectedMapped =
    selectedSite && selectedSite.placementStatus === 'mapped' && selectedSite.lat != null
      ? selectedSite
      : null;
  const selectedBlock = selectedBlockId ? getOpportunity(selectedBlockId) : null;

  const [query, setQuery] = useState('');
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [basemap, setBasemap] = useState('streets');
  const [showData, setShowData] = useState(true);
  const [showGspMap, setShowGspMap] = useState(false);
  const [gspOpacity, setGspOpacity] = useState(GSP_IMAGE_OVERLAY.defaultOpacity);
  const [fullscreen, setFullscreen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);

  const searchHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    if (mode === 'minerals') {
      return sites.filter((s) =>
        `${s.locality} ${s.mineral} ${s.district || ''} ${s.tableNumber}`.toLowerCase().includes(q)
      );
    }
    return blocks.filter((b) =>
      `${b.officialId} ${b.mineral} ${b.district} ${b.locality}`.toLowerCase().includes(q)
    );
  }, [query, mode, sites, blocks]);

  const resetPunjab = useCallback(() => {
    mapRef.current?.setView(PUNJAB_VIEW.center, PUNJAB_VIEW.zoom, { animate: true });
  }, []);

  const zoomToSelection = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    if (mode === 'minerals' && selectedMapped) {
      map.setView([selectedMapped.lat, selectedMapped.lng], Math.min(14, MAX_ZOOM), { animate: true });
      return;
    }
    if (mode === 'blocks' && selectedBlock) {
      const box = DISTRICT_BOUNDS[selectedBlock.district];
      if (box) {
        map.fitBounds(box, { padding: [48, 48], maxZoom: 10 });
      } else {
        const a = DISTRICT_ANCHORS[selectedBlock.district];
        if (a) map.setView([a.lat, a.lng], 8, { animate: true });
      }
    }
  }, [mode, selectedMapped, selectedBlock]);

  // Init map once
  useEffect(() => {
    if (!mapNode.current || mapRef.current) return undefined;
    const map = L.map(mapNode.current, {
      center: PUNJAB_VIEW.center,
      zoom: PUNJAB_VIEW.zoom,
      minZoom: 5,
      maxZoom: MAX_ZOOM,
      zoomControl: false,
      scrollWheelZoom: true
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);
    mapRef.current = map;
    mineralLayer.current = L.layerGroup().addTo(map);
    blockLayer.current = L.layerGroup().addTo(map);

    const { layer } = createBasemapLayer(L, 'streets');
    baseRef.current = layer.addTo(map);
    invalidateSoon(map);

    const onFs = () => {
      const el = shellRef.current;
      setFullscreen(!!(document.fullscreenElement && el && document.fullscreenElement === el));
      invalidateSoon(map);
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Basemap switch
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (baseRef.current) map.removeLayer(baseRef.current);
    const { layer, maxZoom } = createBasemapLayer(L, basemap);
    baseRef.current = layer.addTo(map);
    map.setMaxZoom(maxZoom);
    invalidateSoon(map);
  }, [basemap]);

  // GSP 2003 scanned sheet — optional image overlay (off by default)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;
    if (gspOverlayRef.current) {
      map.removeLayer(gspOverlayRef.current);
      gspOverlayRef.current = null;
    }
    if (!showGspMap) return undefined;
    const overlay = L.imageOverlay(GSP_IMAGE_OVERLAY.url, GSP_IMAGE_OVERLAY.bounds, {
      opacity: gspOpacity,
      interactive: false,
      className: 'gsp-historical-overlay',
      zIndex: 350,
      attribution: GSP_IMAGE_OVERLAY.attribution
    });
    overlay.addTo(map);
    gspOverlayRef.current = overlay;
    return () => {
      if (gspOverlayRef.current) {
        map.removeLayer(gspOverlayRef.current);
        gspOverlayRef.current = null;
      }
    };
  }, [showGspMap]);

  useEffect(() => {
    if (gspOverlayRef.current) gspOverlayRef.current.setOpacity(gspOpacity);
  }, [gspOpacity]);

  // Data layers by mode
  useEffect(() => {
    if (!mineralLayer.current || !blockLayer.current || !mapRef.current) return;
    mineralLayer.current.clearLayers();
    blockLayer.current.clearLayers();
    if (!showData) return;

    if (mode === 'minerals') {
      sites.forEach((s) => {
        const active = selectedMapped && s.id === selectedMapped.id;
        const z = mapRef.current.getZoom();
        const halo = z >= 12 ? 22 : z >= 10 ? 16 : 12;
        L.circleMarker([s.lat, s.lng], {
          radius: halo,
          color: '#8a6a1a',
          weight: 1,
          fillColor: '#c9a227',
          fillOpacity: 0.14,
          interactive: false
        }).addTo(mineralLayer.current);
        L.circleMarker([s.lat, s.lng], {
          radius: active ? 11 : 8,
          color: active ? '#5c4810' : '#7a5c12',
          weight: 2,
          fillColor: '#e0b83a',
          fillOpacity: 0.95
        })
          .bindTooltip(`${s.locality}${s.district ? ` · ${s.district}` : ''}`)
          .on('click', () => {
            onSelectSite(s.id);
            setPanelOpen(true);
          })
          .addTo(mineralLayer.current);
      });
    } else {
      const list = selectedBlock ? [selectedBlock] : [...buckets.past, ...buckets.unknown];
      list.forEach((r) => {
        const key = r.geometry?.approxDistrict || r.district;
        const anchor = DISTRICT_ANCHORS[key];
        if (!anchor) return;
        const active = selectedBlock && r.id === selectedBlock.id;
        L.circleMarker([anchor.lat, anchor.lng], {
          radius: active ? 11 : 7,
          color: active ? '#214d3f' : '#8a6a32',
          weight: 2,
          fillColor: active ? '#3f7a62' : '#d7b56a',
          fillOpacity: 0.9
        })
          .bindTooltip(`${r.officialId} · ${r.district}`)
          .on('click', () => {
            onSelectBlock(r.id);
            setPanelOpen(true);
          })
          .addTo(blockLayer.current);
      });
      if (selectedBlock) {
        const box = DISTRICT_BOUNDS[selectedBlock.district];
        if (box) mapRef.current.fitBounds(box, { padding: [40, 40], maxZoom: 10, animate: true });
      } else if (!selectedBlock) {
        /* keep current view / province */
      }
    }
  }, [mode, sites, selectedMapped, selectedBlock, buckets, showData, onSelectSite, onSelectBlock, panelOpen]);

  // Redraw mineral uncertainty halo on zoom
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'minerals') return undefined;
    const redraw = () => {
      if (!mineralLayer.current || !showData) return;
      mineralLayer.current.clearLayers();
      sites.forEach((s) => {
        const active = selectedMapped && s.id === selectedMapped.id;
        const z = map.getZoom();
        const halo = z >= 13 ? 26 : z >= 11 ? 18 : 12;
        L.circleMarker([s.lat, s.lng], {
          radius: halo,
          color: '#8a6a1a',
          weight: 1,
          fillColor: '#c9a227',
          fillOpacity: 0.14,
          interactive: false
        }).addTo(mineralLayer.current);
        L.circleMarker([s.lat, s.lng], {
          radius: active ? 11 : 8,
          color: active ? '#5c4810' : '#7a5c12',
          weight: 2,
          fillColor: '#e0b83a',
          fillOpacity: 0.95
        })
          .bindTooltip(`${s.locality}${s.district ? ` · ${s.district}` : ''}`)
          .on('click', () => {
            onSelectSite(s.id);
            setPanelOpen(true);
          })
          .addTo(mineralLayer.current);
      });
    };
    map.on('zoomend', redraw);
    return () => map.off('zoomend', redraw);
  }, [mode, sites, selectedMapped, showData, onSelectSite]);

  // Resize when panel / fullscreen / sidebar class changes
  useEffect(() => {
    invalidateSoon(mapRef.current);
  }, [panelOpen, fullscreen, mode]);

  useEffect(() => {
    const onResize = () => invalidateSoon(mapRef.current);
    window.addEventListener('resize', onResize);
    const obs = new MutationObserver(onResize);
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
    return () => {
      window.removeEventListener('resize', onResize);
      obs.disconnect();
    };
  }, []);

  async function toggleFullscreen() {
    const el = shellRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) await el.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      /* ignore */
    }
    invalidateSoon(mapRef.current);
  }

  function closePanel() {
    setPanelOpen(false);
    invalidateSoon(mapRef.current);
  }

  const reserve = selectedBlock ? publicReserveSummary(selectedBlock) : null;

  return (
    <div className={'omap-shell' + (panelOpen ? ' panel-open' : '') + (fullscreen ? ' is-fs' : '')} ref={shellRef}>
      <div className="omap-topbar">
        <div className="omap-modes" role="tablist" aria-label="Map mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'minerals'}
            className={mode === 'minerals' ? 'active' : ''}
            onClick={() => onModeChange('minerals')}
          >
            Minerals
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'blocks'}
            className={mode === 'blocks' ? 'active' : ''}
            onClick={() => onModeChange('blocks')}
          >
            Blocks & notices
          </button>
        </div>

        <label className="omap-search">
          <span className="sr-only">Search map</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={mode === 'minerals' ? 'Search mineral localities…' : 'Search blocks…'}
            aria-label="Search map"
          />
          {query && searchHits.length > 0 && (
            <ul className="omap-search-hits">
              {searchHits.slice(0, 6).map((h) => (
                <li key={h.id || h.officialId}>
                  <button
                    type="button"
                    onClick={() => {
                      if (mode === 'minerals') {
                        onSelectSite(h.id);
                      } else {
                        onSelectBlock(h.id);
                      }
                      setPanelOpen(true);
                      setQuery('');
                    }}
                  >
                    {mode === 'minerals'
                      ? `${h.locality}${h.district ? ` · ${h.district}` : ''}`
                      : `${h.officialId} · ${h.district}`}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </label>

        <div className="omap-actions">
          <div className="omap-options-wrap">
            <button
              type="button"
              className={'omap-btn' + (optionsOpen ? ' on' : '')}
              aria-expanded={optionsOpen}
              onClick={() => setOptionsOpen((v) => !v)}
            >
              Map options
            </button>
            {optionsOpen && (
              <div className="omap-options" role="dialog" aria-label="Map options">
                <p className="omap-opt-label">Base map</p>
                {BASEMAP_OPTIONS.map((b) => (
                  <label key={b.id} className="omap-check">
                    <input
                      type="radio"
                      name="basemap"
                      checked={basemap === b.id}
                      onChange={() => setBasemap(b.id)}
                    />
                    {b.label}
                  </label>
                ))}
                {!HAS_MAPTILER && (
                  <p className="omap-opt-note">Terrain / Satellite need a MapTiler key.</p>
                )}
                <p className="omap-opt-label">Layers</p>
                <label className="omap-check">
                  <input type="checkbox" checked={showData} onChange={(e) => setShowData(e.target.checked)} />
                  {mode === 'minerals' ? 'Mineral localities' : 'Block notices'}
                </label>
                <label className="omap-check">
                  <input
                    type="checkbox"
                    checked={showGspMap}
                    onChange={(e) => setShowGspMap(e.target.checked)}
                  />
                  {GSP_IMAGE_OVERLAY.title}
                </label>
                {showGspMap && (
                  <label className="omap-opacity">
                    Opacity
                    <input
                      type="range"
                      min="0.15"
                      max="1"
                      step="0.05"
                      value={gspOpacity}
                      onChange={(e) => setGspOpacity(Number(e.target.value))}
                      aria-label="Original research map opacity"
                    />
                    <span>{Math.round(gspOpacity * 100)}%</span>
                  </label>
                )}
                <p className="omap-opt-note">{GSP_IMAGE_OVERLAY.note}</p>
                <button type="button" className="omap-btn solid" onClick={() => { resetPunjab(); setOptionsOpen(false); }}>
                  Reset view to Punjab
                </button>
                <p className="omap-opt-note">{basemapNote()}</p>
              </div>
            )}
          </div>
          <button type="button" className="omap-btn" onClick={zoomToSelection}>
            Zoom to selection
          </button>
          <button type="button" className="omap-btn" onClick={resetPunjab}>
            Reset view
          </button>
          <button type="button" className="omap-btn" onClick={toggleFullscreen}>
            {fullscreen ? 'Exit full screen' : 'Full screen'}
          </button>
        </div>
      </div>

      <div className="omap-stage">
        <div className="omap-map-wrap">
          <div className="omap-legend" aria-hidden="true">
            {mode === 'minerals' ? (
              <span className="leg-known">● Rock salt locality (approximate · GSP 2003)</span>
            ) : (
              <span className="leg-block">● Block notice (district approximate)</span>
            )}
            {showGspMap && <span className="leg-gsp">▣ Original research map · GSP 2003</span>}
          </div>
          <div ref={mapNode} className="omap-canvas" aria-label="Punjab mineral exploration map" />
          <p className="omap-attrib-hint">
            {mode === 'minerals'
              ? `${pilotSummary.mappedCount} mapped · ${pilotSummary.unresolvedCount} unresolved of ${pilotSummary.tableEntries} rock-salt table entries`
              : `${blocks.length} reviewed notices · 0 currently verified open`}
          </p>
        </div>

        {panelOpen && mode === 'minerals' && selectedMapped && (
          <aside className="omap-panel" aria-label="Mineral locality details">
            <div className="omap-panel-head">
              <span className="source-eyebrow">MINERAL LOCALITY · ROCK SALT</span>
              <button type="button" className="omap-close" aria-label="Close panel" onClick={closePanel}>×</button>
            </div>
            <h2>{selectedMapped.locality}</h2>
            <p className="omap-meta">
              {selectedMapped.district
                ? `${selectedMapped.district} District, Punjab`
                : 'District not printed on sheet · Punjab'}
            </p>
            <p className="omap-tag">
              GSP Mineral Data Base #{selectedMapped.tableNumber} · approximate sheet position
            </p>
            <dl className="omap-facts">
              <div>
                <dt>Historical reserves / size</dt>
                <dd>{selectedMapped.historicalSizeDisplay}</dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>
                  {selectedMapped.sourceTitle} ({selectedMapped.publicationYear})
                </dd>
              </div>
              <div>
                <dt>Publication year</dt>
                <dd>{selectedMapped.publicationYear}</dd>
              </div>
            </dl>
            <p className="po-warn">{GSP_ROCK_SALT_DISCLAIMER}</p>
            <div className="omap-panel-actions">
              <button type="button" className="omap-btn solid" onClick={zoomToSelection}>Zoom to locality</button>
              <a href={selectedMapped.originalMapUrl} target="_blank" rel="noreferrer">
                Original map (GSP catalogue) ↗
              </a>
            </div>
            <details className="omap-details">
              <summary>Sheet match & uncertainty</summary>
              <p>{selectedMapped.mapMatchNote}</p>
              <p>{selectedMapped.uncertaintyNote}</p>
              <p>
                Approximate position {selectedMapped.lat.toFixed(4)} N, {selectedMapped.lng.toFixed(4)} E · checked{' '}
                {selectedMapped.checkedAt}
              </p>
              <p className="omap-opt-note">{selectedMapped.attribution}</p>
            </details>
            <details className="omap-details">
              <summary>View original research map</summary>
              <p>
                Turn on <strong>{GSP_IMAGE_OVERLAY.title}</strong> under Map options to compare this point with the
                georeferenced {GSP_OCCURRENCE_SOURCE.year} sheet image (off by default).
              </p>
              <p className="omap-opt-note">{GSP_IMAGE_OVERLAY.note}</p>
              <a href={GSP_OCCURRENCE_SOURCE.catalogueUrl} target="_blank" rel="noreferrer">GSP catalogue ↗</a>
            </details>
          </aside>
        )}

        {panelOpen && mode === 'minerals' && !selectedMapped && (
          <aside className="omap-panel" aria-label="Minerals browse">
            <div className="omap-panel-head">
              <span className="source-eyebrow">MINERALS · ROCK SALT PILOT</span>
              <button type="button" className="omap-close" aria-label="Close panel" onClick={closePanel}>×</button>
            </div>
            <h2>Rock salt localities</h2>
            <p className="omap-meta">
              From the GSP Mineral Map of Punjab (2003) Mineral Data Base. No locality is preselected — click a
              point for details.
            </p>
            <p className="omap-tag">
              {pilotSummary.mappedCount} mapped · {pilotSummary.unresolvedCount} unresolved of{' '}
              {pilotSummary.tableEntries} table entries
            </p>
            <div className="omap-card-stack">
              {sites.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="po-block-card"
                  onClick={() => {
                    onSelectSite(s.id);
                    setPanelOpen(true);
                  }}
                >
                  <strong>#{s.tableNumber} {s.locality}</strong>
                  <span>
                    {s.district ? `${s.district} · ` : ''}
                    {s.historicalSizeDisplay}
                  </span>
                </button>
              ))}
            </div>
            {unresolved.length > 0 && (
              <details className="omap-details" open>
                <summary>Unresolved table entries</summary>
                <ul>
                  {unresolved.map((u) => (
                    <li key={u.id}>
                      <strong>#{u.tableNumber} {u.locality}</strong>
                      {u.district ? ` · ${u.district}` : ''} — {u.historicalSizeDisplay}
                      <br />
                      <span className="omap-opt-note">{u.unresolvedReason}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <details className="omap-details">
              <summary>Source</summary>
              <p>
                {GSP_OCCURRENCE_SOURCE.title} ({GSP_OCCURRENCE_SOURCE.year}) ·{' '}
                {GSP_OCCURRENCE_SOURCE.authors}
              </p>
              <a href={GSP_OCCURRENCE_SOURCE.catalogueUrl} target="_blank" rel="noreferrer">
                Original map · GSP catalogue ↗
              </a>
            </details>
          </aside>
        )}

        {panelOpen && mode === 'blocks' && selectedBlock && (
          <aside className="omap-panel" aria-label="Block details">
            <div className="omap-panel-head">
              <span className="source-eyebrow">BLOCK NOTICE</span>
              <button type="button" className="omap-close" aria-label="Close panel" onClick={closePanel}>×</button>
            </div>
            <h2>{selectedBlock.officialId}</h2>
            <p className="omap-meta">{selectedBlock.mineral} · {selectedBlock.district}, Punjab</p>
            <StatusPill
              obs={selectedBlock.observedStatus}
              historical={selectedBlock.flags?.includes('historical_notice')}
            />
            <p className="omap-tag">Approximate district location · block boundary unavailable</p>
            <dl className="omap-facts">
              <div><dt>Notice type</dt><dd>{selectedBlock.noticeCategoryLabel}</dd></div>
              <div><dt>Dates</dt><dd>{formatNoticeWindow(selectedBlock)}</dd></div>
              <div><dt>Reserve price</dt><dd>{reserve.show ? reserve.text : 'Not established in reviewed notices'}</dd></div>
            </dl>
            <div className="omap-panel-actions">
              <a className="omap-btn solid" href={selectedBlock.documents[0]?.url} target="_blank" rel="noreferrer">
                View official notice ↗
              </a>
              <button type="button" className="omap-btn" onClick={() => onOpenFullProfile(selectedBlock.id)}>
                Full profile & costs
              </button>
            </div>
            <PunjabEstimateTeaser mineral={selectedBlock.mineral} blockId={selectedBlock.id} />
            <details className="omap-details">
              <summary>Details & sources</summary>
              <p>{selectedBlock.summary}</p>
              {selectedBlock.notices?.length > 1 && (
                <ul>
                  {selectedBlock.notices.map((n) => (
                    <li key={n.id}>
                      {n.label} ({n.published})
                      {n.reservePrice?.usableInCalc && n.reservePrice?.amount != null
                        ? ` — ${n.reservePrice.amountDisplay}`
                        : ''}
                      {' · '}
                      <a href={n.url} target="_blank" rel="noreferrer">Document ↗</a>
                    </li>
                  ))}
                </ul>
              )}
              <p>Checked {selectedBlock.statusCheckedAt}</p>
              {selectedBlock.conflictNotes && <p className="po-warn">{selectedBlock.conflictNotes}</p>}
            </details>
          </aside>
        )}

        {panelOpen && mode === 'blocks' && !selectedBlock && (
          <aside className="omap-panel" aria-label="Blocks browse">
            <div className="omap-panel-head">
              <span className="source-eyebrow">BLOCKS & NOTICES</span>
              <button type="button" className="omap-close" aria-label="Close panel" onClick={closePanel}>×</button>
            </div>
            <div className="po-status-banner">No blocks currently verified as open for application.</div>
            <p className="omap-meta">Select a marker or a card. Locations are district-level only.</p>
            <h3 className="omap-group">Past notices <small>{buckets.past.length}</small></h3>
            <div className="omap-card-stack">
              {buckets.past.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="po-block-card"
                  onClick={() => onSelectBlock(r.id)}
                >
                  <strong>{r.officialId}</strong>
                  <span>{r.mineral} · {r.district}</span>
                  <StatusPill obs={r.observedStatus} historical />
                </button>
              ))}
            </div>
            <h3 className="omap-group">Status unknown <small>{buckets.unknown.length}</small></h3>
            <div className="omap-card-stack">
              {buckets.unknown.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="po-block-card"
                  onClick={() => onSelectBlock(r.id)}
                >
                  <strong>{r.officialId}</strong>
                  <span>{r.mineral} · {r.district}</span>
                  <StatusPill obs={r.observedStatus} />
                </button>
              ))}
            </div>
            <details className="omap-details">
              <summary>Official sources</summary>
              <ul>
                {OPPORTUNITY_SOURCES.slice(0, 6).map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗</a>
                  </li>
                ))}
              </ul>
              <p className="po-note">{OCT_2026_SOURCE_NOTE.note}</p>
            </details>
          </aside>
        )}
      </div>

      {!panelOpen && (
        <button type="button" className="omap-reopen" onClick={() => setPanelOpen(true)}>
          Open details
        </button>
      )}
    </div>
  );
}

export function PunjabOpportunitiesTeaser({ mineral }) {
  const n = allOpportunities().filter(
    (o) => !mineral || mineral === 'All minerals' || o.mineral.toLowerCase() === mineral.toLowerCase()
  ).length;
  const pilot = rockSaltPilotSummary();
  return (
    <section className="po-teaser">
      <div>
        <span className="source-eyebrow">MINERAL EXPLORATION · PUNJAB</span>
        <h3>Explore the map</h3>
        <p>
          {pilot.mappedCount} mapped rock-salt localities from the GSP 2003 sheet, plus {n} reviewed notice
          records in Blocks & notices.
        </p>
      </div>
      <a href="#opportunities">Open map →</a>
    </section>
  );
}

export function PunjabOpportunitiesView() {
  const initial = parseOppHash();
  const [mode, setMode] = useState(initial.mode);
  const [siteId, setSiteId] = useState(initial.site);
  const [selectedId, setSelectedId] = useState(initial.id);
  const [fullProfile, setFullProfile] = useState(false);

  useEffect(() => {
    const sync = () => {
      const h = parseOppHash();
      setMode(h.mode);
      setSiteId(h.site);
      setSelectedId(h.id);
      if (!h.id) setFullProfile(false);
      const raw = location.hash;
      if (raw.includes('gsp=') || raw.includes('gspMineral=') || raw.includes('knownSalt=')) {
        writeOppHash({
          mode: h.mode,
          id: h.mode === 'blocks' ? h.id : null,
          site: h.mode === 'minerals' ? h.site : null
        });
      }
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  function switchMode(next) {
    setMode(next);
    setFullProfile(false);
    if (next === 'minerals') {
      setSelectedId(null);
      writeOppHash({ mode: 'minerals', site: siteId });
    } else {
      writeOppHash({ mode: 'blocks', id: selectedId });
    }
  }

  if (fullProfile && selectedId) {
    return (
      <section className="po-desk po-desk-scroll">
        <BlockProfile
          id={selectedId}
          onBack={() => {
            setFullProfile(false);
            writeOppHash({ mode: 'blocks', id: selectedId });
          }}
        />
        <p className="po-foot-check">Registry checked {OPPORTUNITY_CHECKED}.</p>
      </section>
    );
  }

  return (
    <OpportunitiesMapShell
      mode={mode}
      onModeChange={switchMode}
      siteId={siteId}
      onSelectSite={(id) => {
        setSiteId(id);
        writeOppHash({ mode: 'minerals', site: id });
      }}
      selectedBlockId={selectedId}
      onSelectBlock={(id) => {
        setSelectedId(id);
        writeOppHash({ mode: 'blocks', id });
      }}
      onOpenFullProfile={(id) => {
        setSelectedId(id);
        setFullProfile(true);
        writeOppHash({ mode: 'blocks', id });
      }}
    />
  );
}
