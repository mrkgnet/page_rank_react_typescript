import React, { useState, useMemo } from 'react';
import ReactFlow, { Background, Controls, Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';

type Pages = {
  content: string;
  links: string[];
};

type Graph = Record<string, Pages>;

// نمونه داده‌ها
const pages: Graph = {
  A: { content: 'جاوا اسکریپت محبوب ترین زبان وب', links: ['B', 'C'] },
  B: { content: 'پایتون محبوب ترین زبان هوش مصنوعی', links: ['C'] },
  C: { content: 'آموزش استفاده از هوش مصنوعی', links: ['A'] },
};

// موقعیت نودها
const nodePositions: Record<string, { x: number; y: number }> = {
  A: { x: 100, y: 100 },
  B: { x: 300, y: 50 },
  C: { x: 500, y: 100 },
};

// محاسبه PageRank ساده
const computePageRank = (graph: Graph, iterations = 50, d = 0.85): Record<string, number> => {
  const nodes = Object.keys(graph);
  const N = nodes.length;
  let ranks: Record<string, number> = {};
  nodes.forEach((n) => (ranks[n] = 1 / N));

  for (let i = 0; i < iterations; i++) {
    let newRanks: Record<string, number> = {};
    nodes.forEach((n) => {
      let sum = 0;
      nodes.forEach((m) => {
        if (graph[m].links.includes(n)) {
          sum += ranks[m] / graph[m].links.length;
        }
      });
      newRanks[n] = (1 - d) / N + d * sum;
    });
    ranks = newRanks;
  }

  return ranks;
};

const Main = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const pageRanks = useMemo(() => computePageRank(pages), []);

  // نودها با نمایش PageRank
  const nodes: Node[] = Object.entries(pages).map(([id, page]) => {
    const pr = pageRanks[id];
    return {
      id,
      data: {
        label: `${id} (PR: ${pr.toFixed(2)})`,
        tooltip: page.content,
      },
      position: nodePositions[id],
      style: {
        width: 160,
        height: 60,
        background: searchTerm && id.includes(searchTerm.toUpperCase())
          ? '#FACC15'
          : `linear-gradient(135deg, #6366F1, #3B82F6)`,
        color: '#fff',
        borderRadius: 12,
        textAlign: 'center' as const,
        lineHeight: '60px',
        fontWeight: 'bold',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        transition: 'all 0.3s',
      },
    };
  });

  // لبه‌ها با ضخامت وابسته به PageRank
  const edges: Edge[] = Object.entries(pages).flatMap(([source, page]) =>
    page.links.map((target) => ({
      id: `${source}-${target}`,
      source,
      target,
      animated: true,
      style: {
        stroke: '#6366F1',
        strokeWidth: 2 + pageRanks[source] * 5,
      },
      label: `${source} → ${target}`,
      labelStyle: { fill: '#000', fontSize: 12 },
    }))
  );

  return (
    <div style={{ width: '100%', height: '600px' }}>
      <input
        placeholder="جستجو..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: 20, width: '100%', padding: '8px', fontSize: 16 }}
      />

      <ReactFlow nodes={nodes} edges={edges} fitView>
        <Background color="#aaa" gap={16} />
        <Controls />
      </ReactFlow>
    </div>
  );
};

export default Main;
