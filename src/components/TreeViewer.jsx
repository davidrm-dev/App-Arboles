import React from 'react';
import Tree from 'react-d3-tree';
import { AlertCircle } from 'lucide-react';

export default function TreeViewer({ activeTree, setActiveTree, particularTree, generalTree, treeDepth, result }) {
  const renderTree = (data) => {
    if (!data) {
      return (
        <div className="flex items-center justify-center h-full text-gray-500 bg-[#111827] border border-uptcBorder rounded-lg">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 mb-2 opacity-50" />
            <p>Aún no hay árbol para mostrar.</p>
            <p className="text-sm mt-1">Primero revisa una palabra.</p>
          </div>
        </div>
      );
    }

    return (
      <div className="h-full border border-uptcBorder rounded-lg bg-[#111827] overflow-hidden">
        <Tree
          data={data}
          orientation="vertical"
          pathFunc="step"
          translate={{ x: 400, y: 50 }}
          nodeSize={{ x: 160, y: 90 }}
          renderCustomNodeElement={(rd3tProps) => {
            const isLeaf = !rd3tProps.nodeDatum.children || rd3tProps.nodeDatum.children.length === 0;
            return (
              <g>
                <circle r="30" fill="#111827" stroke={isLeaf ? '#22c55e' : '#FFD700'} strokeWidth="3" />
                <text
                  fill="#ffffff"
                  strokeWidth="0"
                  x="0"
                  y="6"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="bold"
                >
                  {rd3tProps.nodeDatum.name}
                </text>
              </g>
            );
          }}
        />
      </div>
    );
  };

  return (
    <div className="bg-uptcDarkGray p-6 rounded border border-uptcBorder flex-grow flex flex-col min-h-[500px]">
      <div className="flex justify-between items-center mb-4 border-b border-uptcBorder pb-2">
        <h2 className="text-lg font-bold text-white flex items-center">
          <span className="text-uptcYellow mr-2 font-mono">3.</span> Vista de árboles de derivación
        </h2>

        <div className="flex bg-uptcBlack rounded border border-uptcBorder p-1">
          <button
            onClick={() => setActiveTree('particular')}
            className={`px-4 py-1 text-sm font-bold rounded ${
              activeTree === 'particular' ? 'bg-uptcYellow text-uptcBlack' : 'text-gray-400 hover:text-white'
            }`}
          >
            Árbol Particular
          </button>
          <button
            onClick={() => setActiveTree('general')}
            className={`px-4 py-1 text-sm font-bold rounded ${
              activeTree === 'general' ? 'bg-uptcYellow text-uptcBlack' : 'text-gray-400 hover:text-white'
            }`}
          >
            Árbol General (nivel {treeDepth})
          </button>
        </div>
      </div>

      <div className="flex-grow w-full relative">
        {activeTree === 'particular' ? renderTree(result ? particularTree : null) : renderTree(generalTree)}
      </div>
    </div>
  );
}
