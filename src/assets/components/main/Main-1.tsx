// @ts-ignore
import React, { useState, useMemo } from 'react';
import ReactFlow, { Background, Controls, Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import logoImg from '../../images/Google_2015_logo.svg.webp';

type Pages = {
  content: string;
  links: string[];
};

type GraphType = Record<string, Pages>;

const pagesData: GraphType = {
  A: { content: 'جاوا اسکریپت محبوب ترین زبان وب', links: ['B', 'C'] },
  B: { content: 'پایتون محبوب ترین زبان هوش مصنوعی', links: ['C'] },
  C: { content: 'آموزش استفاده از هوش مصنوعی', links: ['A'] },
  D: { content: 'استفاده از هوش مصنوعی در وب اپلیکیشن', links: ['C'] },
  E: { content: 'پایتون زبان بسیار قدرت مندی است بخاطر سادگی و کتابخانه های بسیار زیاد', links: ['C', 'D'] },
};

const nodePositions: Record<string, { x: number; y: number }> = {
  A: { x: 100, y: 100 },
  B: { x: 300, y: 50 },
  C: { x: 500, y: 100 },
  D: { x: 300, y: 200 },
  E: { x: 500, y: 250 },
};

// محاسبه PageRank
const computePageRank = (graph: GraphType, damping = 0.85, iterations = 20) => {
  const nodes = Object.keys(graph);
  const N = nodes.length;
  let ranks: Record<string, number> = {};
  nodes.forEach(n => (ranks[n] = 1 / N));

  for (let i = 0; i < iterations; i++) {
    let newRanks: Record<string, number> = {};
    nodes.forEach(n => {
      let rank = (1 - damping) / N;
      nodes.forEach(m => {
        if (graph[m].links.includes(n)) {
          rank += damping * (ranks[m] / graph[m].links.length);
        }
      });
      newRanks[n] = rank;
    });
    ranks = newRanks;
  }
  return ranks;
};

const MainCombined = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const pageRanks = useMemo(() => computePageRank(pagesData), []);

  const normalizedSearch = searchTerm.toLowerCase();

  // فیلتر نتایج جستجو
  const filteredPages = Object.entries(pagesData)
    .filter(([_, page]) => page.content.toLowerCase().includes(normalizedSearch))
    .sort(([aKey], [bKey]) => pageRanks[bKey] - pageRanks[aKey]);

  // Nodes برای ReactFlow
  const nodes: Node[] = Object.entries(pagesData).map(([id, page]) => {
    const pr = pageRanks[id];
    return {
      id,
      data: { label: `${id} (PR: ${pr.toFixed(2)})`, tooltip: page.content },
      position: nodePositions[id],
      style: {
        width: 160,
        height: 60,
        background: normalizedSearch && id.toLowerCase().includes(normalizedSearch)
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

  // Edges
  const edges: Edge[] = Object.entries(pagesData).flatMap(([source, page]) =>
    page.links.map(target => ({
      id: `${source}-${target}`,
      source,
      target,
      animated: true,
      style: { stroke: '#6366F1', strokeWidth: 2 + pageRanks[source] * 5 },
      label: `${source} → ${target}`,
      labelStyle: { fill: '#000', fontSize: 12 },
    }))
  );

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-6">
          {/* Logo */}
          <img src={logoImg} alt="logo" className="w-72 mx-auto mb-6" />

          {/* Search */}
          <form className="max-w-md mx-auto mb-8">
            <div className="relative">
              <input
                type="search"
                className="block w-full py-2 ps-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50"
                placeholder="عبارت مورد نظر را وارد کنید..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
              <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 20 20">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z" />
                </svg>
              </div>
            </div>
          </form>

          {/* Search Results */}
          <div className="text-center mb-10">
            <h2 className="text-xl font-bold mb-4">نتایج جستجو:</h2>
            {filteredPages.length === 0 ? (
              <p>هیچ نتیجه‌ای یافت نشد.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPages.map(([key, page]) => (
                  <div key={key} className="p-4 bg-white shadow-md rounded-xl border text-right hover:shadow-lg transition">
                    <h3 className="text-lg font-bold mb-2">صفحه {key}</h3>
                    <p className="mb-2">{page.content}</p>
                    <p className="text-sm text-gray-500">PageRank: {pageRanks[key].toFixed(4)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Graph */}
          <div className="w-full h-[600px] bg-white rounded-xl shadow-lg p-4">
            <ReactFlow nodes={nodes} edges={edges} fitView>
              <Background color="#aaa" gap={16} />
              <Controls />
            </ReactFlow>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white rounded-lg shadow-sm mt-auto border-t">
        <div className="w-full mx-auto max-w-screen-xl p-4 md:flex md:items-center md:justify-between">
          <span className="text-sm text-gray-500 font-bold">
            © 2025 <a href="#" className="hover:underline text-red-600">By MohammadReza Khosravi Farsani</a>.
          </span>
          <ul className="flex flex-wrap items-center mt-3 text-sm font-medium text-gray-500 sm:mt-0">
            <li><a href="#" className="hover:underline me-4 md:me-6">About</a></li>
            <li><a href="#" className="hover:underline me-4 md:me-6">Privacy Policy</a></li>
            <li><a href="#" className="hover:underline me-4 md:me-6">Licensing</a></li>
            <li><a href="#" className="hover:underline">Contact</a></li>
          </ul>
        </div>
      </footer>
    </div>
  );
};

export default MainCombined;
