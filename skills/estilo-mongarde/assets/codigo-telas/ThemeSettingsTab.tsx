/* Estilo de Matheus Mongarde (ZapFlow OS, MIT). https://github.com/matheusmongarde/zapflow */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Palette, RotateCcw, Search, Type } from 'lucide-react';
import {
  applyFontPairVars,
  applyPaletteVars,
  FONT_PAIRS,
  loadGoogleFonts,
  PALETTES,
  readSavedThemePreset,
  resetZapFlowTheme,
  saveThemePreset,
  type FontPair,
  type ThemePalette,
} from '../lib/pagecraft-themes';

type Props = {
  onToast: (msg: string) => void;
};

export function ThemeSettingsTab({ onToast }: Props) {
  const [saved, setSaved] = useState(() => readSavedThemePreset());
  const [q, setQ] = useState('');
  const [nPal, setNPal] = useState(24);
  const [nFont, setNFont] = useState(18);
  const hoverTimer = useRef<number>(0);
  const previewing = useRef(false);

  const activePalette = useMemo(() => PALETTES.find((p) => p.id === saved.paletteId) || null, [saved.paletteId]);
  const activeFont = useMemo(() => FONT_PAIRS.find((f) => f.id === saved.fontPairId) || null, [saved.fontPairId]);

  const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const filteredPalettes = useMemo(
    () => (q.trim() ? PALETTES.filter((p) => norm(p.name).includes(norm(q))) : PALETTES),
    [q]
  );
  const shownFonts = useMemo(() => FONT_PAIRS.slice(0, nFont), [nFont]);

  useEffect(() => {
    loadGoogleFonts(shownFonts.flatMap((f) => [f.display, f.body]));
  }, [shownFonts]);

  useEffect(() => {
    return () => {
      window.clearTimeout(hoverTimer.current);
      if (previewing.current) {
        applyPaletteVars(activePalette);
        applyFontPairVars(activeFont);
      }
    };
  }, [activePalette, activeFont]);

  const previewPalette = (p: ThemePalette) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => {
      previewing.current = true;
      applyPaletteVars(p);
    }, 120);
  };

  const previewFont = (f: FontPair) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => {
      previewing.current = true;
      applyFontPairVars(f);
    }, 120);
  };

  const cancelPreview = () => {
    window.clearTimeout(hoverTimer.current);
    if (previewing.current) {
      applyPaletteVars(activePalette);
      applyFontPairVars(activeFont);
      previewing.current = false;
    }
  };

  const commitPalette = (p: ThemePalette) => {
    window.clearTimeout(hoverTimer.current);
    previewing.current = false;
    const next = { ...saved, paletteId: p.id };
    setSaved(next);
    saveThemePreset(next);
    applyPaletteVars(p);
    onToast(`Paleta "${p.name}" aplicada`);
  };

  const commitFont = (f: FontPair) => {
    window.clearTimeout(hoverTimer.current);
    previewing.current = false;
    const next = { ...saved, fontPairId: f.id };
    setSaved(next);
    saveThemePreset(next);
    applyFontPairVars(f);
    onToast(`Tipografia "${f.display}" aplicada`);
  };

  const handleReset = () => {
    window.clearTimeout(hoverTimer.current);
    previewing.current = false;
    resetZapFlowTheme();
    setSaved({});
    onToast('Tema padrão do ZapFlow restaurado');
  };

  return (
    <div className="theme-studio" onMouseLeave={cancelPreview}>
      {/* Resumo vivo do tema atual */}
      <div className="bento-grid-3">
        <article className="bento-card">
          <div className="bento-head">
            <div>
              <div className="bento-title">Paleta de cores</div>
              <div className="bento-sub">{PALETTES.length} paletas prontas</div>
            </div>
            <Palette size={17} />
          </div>
          <div className="bento-big theme-big-label">{activePalette ? activePalette.name : 'ZapFlow Padrão'}</div>
          <div className="bento-meta-row">
            <span className="bento-meta-k">Passe o mouse para testar</span>
            <span className="bento-meta-v">{activePalette ? 'Personalizada' : 'Original'}</span>
          </div>
        </article>

        <article className="bento-card">
          <div className="bento-head">
            <div>
              <div className="bento-title">Tipografia</div>
              <div className="bento-sub">{FONT_PAIRS.length} pares de fontes</div>
            </div>
            <Type size={17} />
          </div>
          <div className="bento-big theme-big-label">{activeFont ? activeFont.display : 'Plus Jakarta Sans'}</div>
          <div className="bento-meta-row">
            <span className="bento-meta-k">Texto corrido</span>
            <span className="bento-meta-v">{activeFont ? activeFont.body : 'Plus Jakarta Sans'}</span>
          </div>
        </article>

        <article className="bento-card bento-dark-accent">
          <div className="bento-head">
            <div>
              <div className="bento-title">Aplicação global</div>
              <div className="bento-sub">Salvo localmente no navegador</div>
            </div>
            <button type="button" className="btn theme-reset-btn" onClick={handleReset} disabled={!activePalette && !activeFont}>
              <RotateCcw size={14} /> Restaurar padrão
            </button>
          </div>
          <div className="theme-live-sample">
            <strong>Aa Bb Cc</strong>
            <span>Preview instantâneo em todo o CRM ao passar o mouse ou clicar.</span>
          </div>
        </article>
      </div>

      {/* Paletas prontas (PageCraft) */}
      <section className="theme-section-card">
        <div className="theme-section-head">
          <div>
            <h3>Paletas prontas</h3>
            <p>Passe o mouse para pré-visualizar no ZapFlow inteiro; clique para salvar.</p>
          </div>
          <label className="proposal-search theme-search-box">
            <Search size={15} />
            <input
              placeholder="Buscar por negócio (clínica, padaria, advocacia, loja…)"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setNPal(24);
              }}
            />
          </label>
        </div>

        {filteredPalettes.length === 0 ? (
          <p className="theme-empty">Nenhuma paleta encontrada com esse nome.</p>
        ) : (
          <div className="theme-pal-grid">
            {filteredPalettes.slice(0, nPal).map((p) => {
              const isSelected = saved.paletteId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`theme-pal-card ${isSelected ? 'active' : ''}`}
                  title={p.name}
                  onMouseEnter={() => previewPalette(p)}
                  onMouseLeave={cancelPreview}
                  onClick={() => commitPalette(p)}
                >
                  <span className="theme-pal-sw" style={{ background: p.bg }}>
                    <i style={{ background: p.ink }} />
                    <i style={{ background: p.accent }} />
                    <i style={{ background: p.secondary }} />
                    <i style={{ background: p.card }} />
                  </span>
                  <span className="theme-pal-foot">
                    <span className="theme-pal-name">{p.name}</span>
                    {isSelected && <Check size={14} />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {filteredPalettes.length > nPal && (
          <div className="theme-more-row">
            <button type="button" className="btn" onClick={() => setNPal((n) => n + 36)}>
              Ver mais paletas ({filteredPalettes.length - nPal})
            </button>
          </div>
        )}
      </section>

      {/* Pares de fontes (PageCraft) */}
      <section className="theme-section-card">
        <div className="theme-section-head">
          <div>
            <h3>Pares de fontes</h3>
            <p>Uma fonte para títulos e outra para o texto do painel. Passe o mouse para testar ao vivo.</p>
          </div>
        </div>

        <div className="theme-font-grid">
          {shownFonts.map((f) => {
            const isSelected = saved.fontPairId === f.id;
            return (
              <button
                key={f.id}
                type="button"
                className={`theme-font-card ${isSelected ? 'active' : ''}`}
                onMouseEnter={() => previewFont(f)}
                onMouseLeave={cancelPreview}
                onClick={() => commitFont(f)}
              >
                <span className="theme-font-aa" style={{ fontFamily: `"${f.display}", sans-serif` }}>
                  Aa
                </span>
                <span className="theme-font-txt">
                  <strong style={{ fontFamily: `"${f.display}", sans-serif` }}>{f.display}</strong>
                  <small style={{ fontFamily: `"${f.body}", sans-serif` }}>
                    {f.display === f.body ? 'a mesma no texto' : `texto em ${f.body}`}
                  </small>
                </span>
                {isSelected && <Check size={15} className="theme-font-check" />}
              </button>
            );
          })}
        </div>

        {FONT_PAIRS.length > nFont && (
          <div className="theme-more-row">
            <button type="button" className="btn" onClick={() => setNFont((n) => n + 24)}>
              Ver mais fontes ({FONT_PAIRS.length - nFont})
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
