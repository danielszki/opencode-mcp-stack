/* Estilo de Matheus Mongarde (ZapFlow OS, MIT). https://github.com/matheusmongarde/zapflow */
import React, { useId, useState } from 'react';

export interface CashflowPoint {
  date: string;
  realizedInBrl: number;
  realizedOutBrl: number;
  forecastInBrl: number;
  forecastOutBrl: number;
  netRealizedBrl: number;
}

function shortMoney(v: number) {
  const abs = Math.abs(v);
  const sign = v < 0 ? '−' : '';
  if (abs >= 1_000_000) return `${sign}R$ ${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}R$ ${(abs / 1_000).toFixed(abs >= 10_000 ? 0 : 1)}k`;
  return `${sign}R$ ${Math.round(abs)}`;
}

function fullMoney(v: number) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function fmtAxisDate(iso: string) {
  if (!iso) return '';
  if (iso.length === 7) {
    const [y, m] = iso.split('-');
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    return `${months[Math.max(0, Number(m) - 1)]}/${y.slice(2)}`;
  }
  const parts = iso.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}` : iso;
}

/**
 * Gráfico Financeiro Interativo (Barras em Pílula com Hachura Diagonal para Previsto + Modo Curva Suave).
 * Nunca inventa séries temporais: exibe estritamente os períodos com movimentação real.
 */
export function CashflowPillChart({
  series,
  mode = 'both',
  chartStyle = 'bars',
  emptyTitle = 'Sem movimentações no período',
  emptyNote = 'Registre um lançamento, pedido ou importe um extrato para visualizar o fluxo financeiro.',
}: {
  series: CashflowPoint[];
  mode?: 'both' | 'realized' | 'forecast';
  chartStyle?: 'bars' | 'line';
  emptyTitle?: string;
  emptyNote?: string;
}) {
  const hatchId = useId().replace(/:/g, '');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (!series || series.length === 0) {
    return (
      <div className="fin-chart-empty">
        <strong>{emptyTitle}</strong>
        <p>{emptyNote}</p>
      </div>
    );
  }

  const visible = series.slice(-14);
  const maxVal = Math.max(
    100,
    ...visible.map((p) => {
      const vals = [];
      if (mode !== 'forecast') vals.push(p.realizedInBrl || 0, p.realizedOutBrl || 0);
      if (mode !== 'realized') vals.push(p.forecastInBrl || 0, p.forecastOutBrl || 0);
      return Math.max(0, ...vals);
    })
  );
  // Arredonda topo da escala para leitura limpa
  const niceMax = Math.ceil(maxVal / (maxVal >= 5000 ? 1000 : maxVal >= 500 ? 100 : 50)) * (maxVal >= 5000 ? 1000 : maxVal >= 500 ? 100 : 50);

  const W = 760;
  const H = 236;
  const padL = 62;
  const padR = 18;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const yOf = (val: number) => padT + plotH - (Math.max(0, val) / niceMax) * plotH;

  const slotW = plotW / Math.max(visible.length, 1);
  const barW = Math.min(26, Math.max(10, Math.floor((slotW - 18) / (mode === 'both' ? 3 : 2))));
  const activePoint = hoverIdx !== null ? visible[hoverIdx] : null;

  // Coordenadas para modo curva suave (Entradas Totais vs Saídas Totais)
  const linePts = visible.map((p, idx) => {
    const cx = padL + slotW * idx + slotW / 2;
    const inVal = mode === 'realized' ? p.realizedInBrl : mode === 'forecast' ? p.forecastInBrl : p.realizedInBrl + p.forecastInBrl;
    const outVal = mode === 'realized' ? p.realizedOutBrl : mode === 'forecast' ? p.forecastOutBrl : p.realizedOutBrl + p.forecastOutBrl;
    return { cx, yIn: yOf(inVal), yOut: yOf(outVal), inVal, outVal };
  });

  const smoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x - 24} ${pts[0].y} L ${pts[0].x + 24} ${pts[0].y}`;
    return pts.reduce((acc, pt, i, arr) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = arr[i - 1];
      const mx = (prev.x + pt.x) / 2;
      return `${acc} C ${mx} ${prev.y}, ${mx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');
  };

  return (
    <div className="fin-svg-chart" onMouseLeave={() => setHoverIdx(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gráfico de fluxo financeiro realizado versus previsto">
        <defs>
          <pattern id={`hatch-${hatchId}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
            <rect width="6" height="6" className="fin-hatch-bg" />
            <line x1="0" y1="0" x2="0" y2="6" className="fin-hatch-line" strokeWidth="2" />
          </pattern>
        </defs>

        {/* Eixo Y monetário + linhas horizontais sutis */}
        {ticks.map((t) => {
          const val = niceMax * t;
          const y = yOf(val);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} className="fin-axis-grid" strokeDasharray={t === 0 ? undefined : '3 4'} />
              <text x={padL - 10} y={y + 4} textAnchor="end" className="fin-axis-text">
                {shortMoney(val)}
              </text>
            </g>
          );
        })}

        {chartStyle === 'bars' ? (
          visible.map((p, idx) => {
            const cx = padL + slotW * idx + slotW / 2;
            const bars: { key: string; val: number; cls: string; fill?: string }[] = [];
            if (mode !== 'forecast') bars.push({ key: 'in', val: p.realizedInBrl || 0, cls: 'fin-svg-bar-in' });
            if (mode !== 'realized') bars.push({ key: 'prev', val: p.forecastInBrl || 0, cls: 'fin-svg-bar-prev', fill: `url(#hatch-${hatchId})` });
            if (mode !== 'forecast') bars.push({ key: 'out', val: p.realizedOutBrl || 0, cls: 'fin-svg-bar-out' });
            else bars.push({ key: 'outp', val: p.forecastOutBrl || 0, cls: 'fin-svg-bar-out' });

            const totalGroupW = bars.length * barW + (bars.length - 1) * 5;
            const startX = cx - totalGroupW / 2;
            const isHover = hoverIdx === idx;

            return (
              <g key={p.date} onMouseEnter={() => setHoverIdx(idx)}>
                {/* Zona de hover invisível para facilitar tooltip */}
                <rect x={padL + slotW * idx} y={padT} width={slotW} height={plotH} fill="transparent" className={isHover ? 'fin-hover-band' : ''} />
                {bars.map((b, bi) => {
                  const h = b.val > 0 ? Math.max(6, plotH - (yOf(b.val) - padT)) : 0;
                  const y = padT + plotH - h;
                  const rx = Math.min(barW / 2, 8);
                  return h > 0 ? (
                    <rect
                      key={b.key}
                      x={startX + bi * (barW + 5)}
                      y={y}
                      width={barW}
                      height={h}
                      rx={rx}
                      ry={rx}
                      className={b.cls}
                      fill={b.fill}
                    />
                  ) : null;
                })}
                <text x={cx} y={H - 8} textAnchor="middle" className={`fin-axis-text ${isHover ? 'is-active' : ''}`}>
                  {fmtAxisDate(p.date)}
                </text>
              </g>
            );
          })
        ) : (
          <g>
            <path d={smoothPath(linePts.map((pt) => ({ x: pt.cx, y: pt.yIn })))} className="fin-curve-in" />
            <path d={smoothPath(linePts.map((pt) => ({ x: pt.cx, y: pt.yOut })))} className="fin-curve-out" />
            {linePts.map((pt, idx) => (
              <g key={visible[idx].date} onMouseEnter={() => setHoverIdx(idx)}>
                <rect x={padL + slotW * idx} y={padT} width={slotW} height={plotH} fill="transparent" />
                {hoverIdx === idx && <line x1={pt.cx} y1={padT} x2={pt.cx} y2={padT + plotH} className="trk-guide" />}
                <circle cx={pt.cx} cy={pt.yIn} r={hoverIdx === idx ? 5 : 3.5} className="fin-curve-dot-in" />
                <circle cx={pt.cx} cy={pt.yOut} r={hoverIdx === idx ? 5 : 3.5} className="fin-curve-dot-out" />
                <text x={pt.cx} y={H - 8} textAnchor="middle" className={`fin-axis-text ${hoverIdx === idx ? 'is-active' : ''}`}>
                  {fmtAxisDate(visible[idx].date)}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>

      {/* Tooltip escuro estilo DealDeck */}
      {activePoint && hoverIdx !== null && (
        <div
          className="fin-tooltip"
          style={{ left: `${Math.min(82, Math.max(18, ((padL + slotW * hoverIdx + slotW / 2) / W) * 100))}%` }}
        >
          <strong className="mono">{fmtAxisDate(activePoint.date)}</strong>
          <div><span>Recebido</span><b className="mono">{fullMoney(activePoint.realizedInBrl)}</b></div>
          <div><span>Previsto (a receber)</span><b className="mono">{fullMoney(activePoint.forecastInBrl)}</b></div>
          <div><span>Pago</span><b className="mono">{fullMoney(activePoint.realizedOutBrl)}</b></div>
        </div>
      )}
    </div>
  );
}

/**
 * Gauge Semicircular Segmentado (estilo Healthsnap — 24 traços radiais limpos).
 * Quando value === null, exibe estado neutro honesto ("Sem base").
 */
export function RadialSegmentedGauge({
  value,
  subtitle,
}: {
  value: number | null;
  subtitle: string;
}) {
  const segments = 24;
  const filled = value == null ? 0 : Math.round((Math.max(0, Math.min(100, value)) / 100) * segments);
  const cx = 120;
  const cy = 112;
  const rInner = 68;
  const rOuter = 94;

  return (
    <div className="fin-gauge">
      <svg viewBox="0 0 240 132" role="img" aria-label={value != null ? `Índice ${value} de 100` : 'Índice indisponível'}>
        {Array.from({ length: segments }).map((_, i) => {
          const angleDeg = 180 + (i / (segments - 1)) * 180;
          const rad = (angleDeg * Math.PI) / 180;
          const x1 = cx + rInner * Math.cos(rad);
          const y1 = cy + rInner * Math.sin(rad);
          const x2 = cx + rOuter * Math.cos(rad);
          const y2 = cy + rOuter * Math.sin(rad);
          const isLit = i < filled;
          const toneCls = !isLit ? 'is-off' : value != null && value >= 65 ? 'is-good' : value != null && value >= 35 ? 'is-mid' : 'is-low';
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="5.5" strokeLinecap="round" className={`fin-gauge-tick ${toneCls}`} />;
        })}
        <text x={cx} y={cy - 16} textAnchor="middle" className="fin-gauge-num">
          {value != null ? value : '—'}
        </text>
        <text x={cx} y={cy + 6} textAnchor="middle" className="fin-gauge-sub">
          {value != null ? 'de 100 pontos' : 'Sem base suficiente'}
        </text>
      </svg>
      <p className="fin-gauge-caption">{subtitle}</p>
    </div>
  );
}

/**
 * Barras Horizontais Proporcionais (estilo hr ad. — Performance Statistics).
 */
export function HorizontalRankBars({
  items,
  formatValue,
  onSelect,
}: {
  items: { key: string; label: string; sub?: string; value: number; display?: string; tone?: 'ink' | 'azul' | 'ok' | 'alerta' }[];
  formatValue?: (v: number) => string;
  onSelect?: (key: string) => void;
}) {
  const max = Math.max(0.0001, ...items.map((i) => Math.abs(i.value || 0)));
  return (
    <div className="fin-rank-list">
      {items.map((it) => {
        const pct = Math.min(100, Math.max(it.value > 0 ? 4 : 0, Math.round((Math.abs(it.value || 0) / max) * 100)));
        const content = (
          <>
            <div className="fin-rank-top">
              <div className="fin-rank-title">
                <strong>{it.label}</strong>
                {it.sub && <span>{it.sub}</span>}
              </div>
              <b className="mono">{it.display ?? (formatValue ? formatValue(it.value) : String(it.value))}</b>
            </div>
            <div className="fin-rank-track">
              <span className={`fin-rank-fill tone-${it.tone || 'ink'}`} style={{ width: `${pct}%` }} />
            </div>
          </>
        );
        return onSelect ? (
          <button key={it.key} type="button" className="fin-rank-item is-clickable" onClick={() => onSelect(it.key)}>
            {content}
          </button>
        ) : (
          <div key={it.key} className="fin-rank-item">
            {content}
          </div>
        );
      })}
    </div>
  );
}
