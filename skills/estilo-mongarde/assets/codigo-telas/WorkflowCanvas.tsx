/* Estilo de Matheus Mongarde (ZapFlow OS, MIT). https://github.com/matheusmongarde/zapflow */
import React, { useCallback, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Edge,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Plus, Save, Sparkles } from 'lucide-react';
import type { WorkflowItem } from '../types';

const KIND_VARS: Record<string, { border: string; bg: string }> = {
  trigger: { border: '#111318', bg: 'var(--pastel-menta-soft)' },
  dossier: { border: '#3b82f6', bg: 'var(--pastel-azul-soft)' },
  agent: { border: '#8b5cf6', bg: 'var(--pastel-lilas-soft)' },
  pack: { border: '#f97316', bg: 'var(--pastel-coral-soft)' },
  meeting: { border: '#10b981', bg: 'var(--pastel-menta-soft)' },
  followup: { border: '#eab308', bg: 'var(--pastel-sol-soft)' },
};

function styleNode(n: Node): Node {
  const kind = String((n.data as any)?.kind || 'agent');
  const st = KIND_VARS[kind] || KIND_VARS.agent;
  return {
    ...n,
    style: {
      background: st.bg,
      color: 'var(--tinta-1)',
      border: `1.5px solid ${st.border}`,
      borderRadius: 18,
      padding: '13px 16px',
      fontSize: 13.5,
      fontWeight: 700,
      width: 236,
      boxShadow: 'var(--sombra-card)',
      fontFamily: 'var(--fonte-texto)',
    },
  };
}

export function WorkflowCanvas({
  workflow,
  theme,
  onSave,
}: {
  workflow: WorkflowItem;
  theme: 'light' | 'dark';
  onSave: (nodes: Node[], edges: Edge[]) => Promise<void>;
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(
    (workflow.nodes || []).map((n: Node) => styleNode(n))
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(workflow.edges || []);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;

  const addNode = (kind: string, label: string) => {
    const id = 'n_' + Math.random().toString(36).slice(2, 7);
    const newNode = styleNode({
      id,
      type: 'default',
      position: { x: 260 + Math.round(Math.random() * 220), y: 90 + Math.round(Math.random() * 200) },
      data: { label, kind, config: 'Defina aqui a instrução deste bloco.' },
    });
    setNodes((nds) => [...nds, newNode]);
    setSelectedNodeId(id);
  };

  const updateSelected = (patch: Record<string, string>) => {
    if (!selectedNodeId) return;
    setNodes((nds) =>
      nds.map((n) => (n.id === selectedNodeId ? styleNode({ ...n, data: { ...n.data, ...patch } }) : n))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(nodes, edges);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`fluxo-wrap ${selectedNode ? 'com-editor' : ''}`}>
      <div style={{ position: 'relative', height: '100%' }}>
        <div className="fluxo-barra">
          <button className="btn" type="button" onClick={() => addNode('agent', 'Novo Agente IA')}>
            <Plus size={15} /> Agente IA
          </button>
          <button className="btn" type="button" onClick={() => addNode('pack', 'Consulta de Nicho')}>
            <Sparkles size={15} /> Superpoder
          </button>
          <button className="btn" type="button" onClick={() => addNode('meeting', 'Agendar Meet')}>
            <Plus size={15} /> Meet
          </button>
          <button className="btn" type="button" onClick={() => addNode('followup', 'Follow-up')}>
            <Plus size={15} /> Follow-up
          </button>
          <button className="btn btn-acao" type="button" disabled={saving} onClick={handleSave}>
            <Save size={15} /> {saving ? 'Salvando...' : 'Salvar fluxograma'}
          </button>
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_e, node) => setSelectedNodeId(node.id)}
          onPaneClick={() => setSelectedNodeId(null)}
          fitView
          colorMode={theme}
        >
          <Background gap={24} color="var(--linha-forte)" />
          <Controls />
          <MiniMap nodeStrokeColor="var(--linha-forte)" nodeColor="var(--superficie)" />
        </ReactFlow>
      </div>

      {selectedNode && (
        <aside className="ficha-coluna">
          <div className="folha-titulo">
            <span>Bloco selecionado</span>
            <button className="btn btn-quieto" type="button" onClick={() => setSelectedNodeId(null)}>
              Fechar
            </button>
          </div>
          <div>
            <label className="rotulo">Título do bloco</label>
            <input
              className="input"
              value={String((selectedNode.data as any)?.label || '')}
              onChange={(e) => updateSelected({ label: e.target.value })}
            />
          </div>
          <div>
            <label className="rotulo">Papel no fluxo</label>
            <select
              className="select"
              value={String((selectedNode.data as any)?.kind || 'agent')}
              onChange={(e) => updateSelected({ kind: e.target.value })}
            >
              <option value="trigger">Gatilho WhatsApp</option>
              <option value="dossier">Estudo / Dossiê</option>
              <option value="agent">Agente IA</option>
              <option value="pack">Superpoder de Nicho</option>
              <option value="meeting">Agenda Google Meet</option>
              <option value="followup">Follow-up / Marketing</option>
            </select>
          </div>
          <div>
            <label className="rotulo">Instrução</label>
            <textarea
              className="textarea"
              value={String((selectedNode.data as any)?.config || '')}
              onChange={(e) => updateSelected({ config: e.target.value })}
            />
          </div>
          <button
            className="btn btn-perigo"
            type="button"
            onClick={() => {
              setNodes((nds) => nds.filter((n) => n.id !== selectedNodeId));
              setEdges((eds) => eds.filter((e) => e.source !== selectedNodeId && e.target !== selectedNodeId));
              setSelectedNodeId(null);
            }}
          >
            Remover bloco
          </button>
        </aside>
      )}
    </div>
  );
}
