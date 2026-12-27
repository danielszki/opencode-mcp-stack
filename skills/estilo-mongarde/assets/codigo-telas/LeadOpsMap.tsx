/* Estilo de Matheus Mongarde (ZapFlow OS, MIT). https://github.com/matheusmongarde/zapflow */
import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  Globe2,
  Link2,
  MapPin,
  Phone,
  Scale,
  UserPlus,
  Workflow,
} from 'lucide-react';

export type OpsMatch = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  doc?: string;
  stage?: string;
  reason: string;
};

export type OpsAction = {
  id: string;
  label: string;
  kind: 'copy' | 'crm' | 'nav';
  value?: string;
  wa?: string;
  href?: string;
  payload?: Record<string, unknown>;
};

export type OpsEntities = {
  contactId?: string;
  kind?: string;
  name?: string;
  fantasy?: string;
  cnpj?: string;
  phones?: string[];
  emails?: string[];
  sites?: string[];
  city?: string;
  uf?: string;
  cep?: string;
  address?: string;
  cnae?: string;
  situation?: string;
  processNumber?: string;
  processDisplay?: string;
  tribunal?: string;
  classe?: string;
};

function fmtCnpj(d: string) {
  const x = String(d || '').replace(/\D/g, '');
  if (x.length !== 14) return d || '';
  return x.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

function fmtPhone(p: string) {
  const d = String(p || '').replace(/\D/g, '');
  if (d.length === 11) return `${d.slice(0, 2)} ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `${d.slice(0, 2)} ${d.slice(2, 6)}-${d.slice(6)}`;
  return p;
}

function extras(data: any) {
  const c = data?.company || {};
  return {
    abertura: c.abertura || '',
    porte: c.porte || '',
    natureza: c.natureza || '',
    socios: Array.isArray(c.socios) ? c.socios : [],
  };
}

type Tab = 'resumo' | 'contato' | 'local' | 'pessoas';

export function LeadOpsMap({
  entities,
  matches = [],
  actions = [],
  data,
  insight,
  followUps,
  busy,
  onAction,
  onAsk,
}: {
  entities: OpsEntities;
  matches?: OpsMatch[];
  actions?: OpsAction[];
  sources?: { name?: string; ms?: number; note?: string }[];
  data?: any;
  insight?: string;
  followUps?: string[];
  busy?: boolean;
  onAction: (action: OpsAction) => void;
  onAsk?: (prompt: string) => void;
}) {
  const [tab, setTab] = useState<Tab>('resumo');
  const [copied, setCopied] = useState('');
  const x = useMemo(() => extras(data), [data]);
  const title = entities.fantasy || entities.name || 'Operação';
  const legal = entities.name && entities.fantasy && entities.name !== entities.fantasy ? entities.name : '';

  const lead = actions.find((a) => a.id === 'create_lead');
  const pipe = actions.find((a) => a.id === 'pipeline');
  const link = actions.find((a) => a.id === 'link_customer');

  const asks =
    followUps && followUps.length
      ? followUps
      : entities.kind === 'company'
        ? ['Quem são os sócios?', 'Tem telefone?', 'Já está na base?']
        : entities.kind === 'domain'
          ? ['Tem e-mail no registro?', 'Já está na base?']
          : entities.kind === 'process'
            ? ['Já está na base?', 'Qual o tribunal?']
            : entities.kind === 'brand' || entities.kind === 'product'
              ? ['Salvar conhecimento', 'Vira lead', 'Colocar na esteira', 'Copia o site']
              : [];

  const copy = async (value: string) => {
    onAction({ id: 'copy', label: 'Copiar', kind: 'copy', value });
    setCopied(value);
    window.setTimeout(() => setCopied(''), 1000);
  };

  const Icon =
    entities.kind === 'process' ? Scale : entities.kind === 'domain' ? Globe2 : Building2;

  const Fact = ({
    label,
    value,
    action,
  }: {
    label: string;
    value?: string;
    action?: { label: string; run: () => void };
  }) => {
    if (!value) return null;
    const isCopied = copied === value;
    return (
      <div className="ops3-fact">
        <button type="button" className="ops3-fact-btn" onClick={() => copy(value)} title="Copiar">
          <span>{label}</span>
          <strong>{value}</strong>
          {isCopied ? <Check size={12} /> : <Copy size={12} />}
        </button>
        {action && (
          <button type="button" className="ops3-fact-act" onClick={action.run} disabled={busy}>
            {action.label}
          </button>
        )}
      </div>
    );
  };

  return (
    <section className="ops3">
      <header className="ops3-head">
        <div className="ops3-id">
          <span className="ops3-ico" aria-hidden>
            <Icon size={16} />
          </span>
          <div>
            <h4>{title}</h4>
            {legal && <p>{legal}</p>}
            {insight && <p className="ops3-insight">{insight}</p>}
          </div>
        </div>
        <div className="ops3-badges">
          {entities.situation && <span>{entities.situation}</span>}
          {entities.cnpj && (
            <button type="button" onClick={() => copy(fmtCnpj(entities.cnpj!))}>
              {fmtCnpj(entities.cnpj)}
            </button>
          )}
        </div>
      </header>

      <div className="ops3-tabs" role="tablist">
        {(
          [
            ['resumo', 'Resumo'],
            ['contato', 'Contato'],
            ['local', 'Local'],
            ['pessoas', 'Pessoas'],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            className={tab === id ? 'on' : ''}
            aria-selected={tab === id}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="ops3-body">
        {tab === 'resumo' && (
          <>
            <Fact label="CNAE" value={entities.cnae} />
            <Fact label="Natureza" value={x.natureza} />
            <Fact label="Porte" value={x.porte} />
            <Fact label="Abertura" value={x.abertura} />
            <Fact
              label="Cidade"
              value={[entities.city, entities.uf].filter(Boolean).join(' / ') || undefined}
            />
            {(entities.phones || [])[0] && <Fact label="Tel" value={fmtPhone(entities.phones![0])} />}
          </>
        )}

        {tab === 'contato' && (
          <>
            {(entities.phones || []).map((p) => (
              <Fact
                key={p}
                label="Telefone"
                value={fmtPhone(p)}
                action={{
                  label: 'WhatsApp',
                  run: () =>
                    onAction({
                      id: 'copy_phone',
                      label: 'WhatsApp',
                      kind: 'copy',
                      value: p,
                      wa: `https://wa.me/55${p.replace(/^55/, '')}`,
                    }),
                }}
              />
            ))}
            {(entities.emails || []).map((e) => (
              <Fact
                key={e}
                label="E-mail"
                value={e}
                action={{ label: 'Abrir', run: () => window.open(`mailto:${e}`) }}
              />
            ))}
            {(entities.sites || []).map((s) => (
              <Fact
                key={s}
                label="Site"
                value={s}
                action={{
                  label: 'Abrir',
                  run: () => window.open(s.startsWith('http') ? s : `https://${s}`, '_blank', 'noopener'),
                }}
              />
            ))}
            {!entities.phones?.length && !entities.emails?.length && !entities.sites?.length && (
              <p className="ops3-empty">Sem contato público.</p>
            )}
          </>
        )}

        {tab === 'local' && (
          <>
            <Fact label="Endereço" value={entities.address} />
            <Fact label="Cidade" value={[entities.city, entities.uf].filter(Boolean).join(' / ')} />
            <Fact label="CEP" value={entities.cep} />
            {!entities.address && !entities.city && !entities.cep && (
              <p className="ops3-empty">Sem endereço público.</p>
            )}
          </>
        )}

        {tab === 'pessoas' && (
          <>
            {x.socios.length === 0 && <p className="ops3-empty">Sem quadro societário.</p>}
            {x.socios.map((s: any) => (
              <Fact key={s.nome} label={s.qual || 'Sócio'} value={s.nome} />
            ))}
            {matches.map((m) => (
              <Fact
                key={m.id}
                label={`Na base · ${m.stage || 'cliente'}`}
                value={m.name}
                action={
                  link
                    ? {
                        label: 'Vincular',
                        run: () =>
                          onAction({
                            ...link,
                            payload: { ...link.payload, contactId: m.id },
                          }),
                      }
                    : undefined
                }
              />
            ))}
          </>
        )}
      </div>

      <footer className="ops3-foot">
        <div className="ops3-actions">
          {lead && (
            <button type="button" className="ops3-primary" disabled={busy} onClick={() => onAction(lead)}>
              <UserPlus size={14} /> Criar lead
            </button>
          )}
          {pipe && (
            <button type="button" className="ops3-secondary" disabled={busy} onClick={() => onAction(pipe)}>
              <Workflow size={14} /> Colocar na esteira
            </button>
          )}
          {link && matches.length > 0 && (
            <button type="button" className="ops3-secondary" disabled={busy} onClick={() => onAction(link)}>
              <Link2 size={14} /> Vincular cliente
            </button>
          )}
          {(entities.phones || [])[0] && (
            <button
              type="button"
              className="ops3-ghost"
              onClick={() =>
                onAction({
                  id: 'copy_phone',
                  label: 'WhatsApp',
                  kind: 'copy',
                  value: entities.phones![0],
                  wa: `https://wa.me/55${entities.phones![0].replace(/^55/, '')}`,
                })
              }
            >
              <Phone size={14} /> WhatsApp
            </button>
          )}
          {entities.address && (
            <button type="button" className="ops3-ghost" onClick={() => copy(entities.address!)}>
              <MapPin size={14} /> Copiar endereço
            </button>
          )}
        </div>
        {onAsk && asks.length > 0 && (
          <div className="ops3-asks">
            {asks.map((q) => (
              <button key={q} type="button" disabled={busy} onClick={() => onAsk(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
      </footer>
    </section>
  );
}
