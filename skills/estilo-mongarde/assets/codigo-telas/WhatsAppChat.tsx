/* Estilo de Matheus Mongarde (ZapFlow OS, MIT). https://github.com/matheusmongarde/zapflow */
import React, { Fragment } from 'react';
import { Bot, Sparkles } from 'lucide-react';

/**
 * Peças da conversa no formato do WhatsApp (vindas do Garimpo): fundo bege/escuro,
 * balão verde para o que saiu, branco para o que chegou, separador de dia,
 * *negrito*, _itálico_, ~riscado~, links e etiquetas de automática/IA.
 */

const FUSO = 'America/Sao_Paulo';

export function TextoWhatsapp({ texto }: { texto: string }) {
  const linhas = String(texto || '').split('\n');
  return (
    <>
      {linhas.map((linha, i) => (
        <Fragment key={i}>
          {linha.split(/(\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~|https?:\/\/\S+)/g).map((parte, j) => {
            if (/^\*[^*]+\*$/.test(parte)) return <strong key={j}>{parte.slice(1, -1)}</strong>;
            if (/^_[^_]+_$/.test(parte)) return <em key={j}>{parte.slice(1, -1)}</em>;
            if (/^~[^~]+~$/.test(parte)) return <s key={j}>{parte.slice(1, -1)}</s>;
            if (/^https?:\/\//.test(parte))
              return (
                <a key={j} href={parte} target="_blank" rel="noreferrer" className="wa-link">
                  {parte}
                </a>
              );
            return <Fragment key={j}>{parte}</Fragment>;
          })}
          {i < linhas.length - 1 && <br />}
        </Fragment>
      ))}
    </>
  );
}

const dia = (d: Date) => d.toLocaleDateString('pt-BR', { timeZone: FUSO });

export function rotuloDia(d: Date) {
  const hoje = new Date();
  const ontem = new Date(Date.now() - 86_400_000);
  if (dia(d) === dia(hoje)) return 'Hoje';
  if (dia(d) === dia(ontem)) return 'Ontem';
  const dias = (hoje.getTime() - d.getTime()) / 86_400_000;
  if (dias < 7) return d.toLocaleDateString('pt-BR', { weekday: 'long', timeZone: FUSO });
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: FUSO });
}

export const mesmoDia = (a: Date, b: Date) => dia(a) === dia(b);

export function hora(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(11, 16);
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: FUSO });
}

export function Selo({ children, forte = false }: { children: React.ReactNode; forte?: boolean }) {
  return <p className={`wa-selo ${forte ? 'is-forte' : ''}`}>{children}</p>;
}

export function EtiquetaAutomatica() {
  return (
    <span className="wa-etiqueta wa-etiqueta-auto">
      <Bot size={12} /> Resposta automática
    </span>
  );
}

export function EtiquetaIa() {
  return (
    <span className="wa-etiqueta wa-etiqueta-ia">
      <Sparkles size={12} /> IA
    </span>
  );
}
