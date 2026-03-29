import React from 'react';

export default function GrammarInputPanel({
  terminals,
  setTerminals,
  nonTerminals,
  setNonTerminals,
  startSymbol,
  setStartSymbol,
  productions,
  setProductions,
  word,
  setWord,
  treeDepth,
  setTreeDepth,
  onValidate,
  error,
}) {
  return (
    <div className="bg-uptcDarkGray p-6 rounded border border-uptcBorder">
      <h2 className="text-lg font-bold text-white mb-4 flex items-center border-b border-uptcBorder pb-2">
        <span className="text-uptcYellow mr-2 font-mono">1.</span> Datos de la gramática
      </h2>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-1">Terminales (Σ)</label>
            <input
              type="text"
              value={terminals}
              onChange={(e) => setTerminals(e.target.value)}
              className="w-full bg-uptcBlack border border-uptcBorder rounded p-2 text-white focus:outline-none focus:border-uptcYellow"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-1">No Terminales (V)</label>
            <input
              type="text"
              value={nonTerminals}
              onChange={(e) => setNonTerminals(e.target.value)}
              className="w-full bg-uptcBlack border border-uptcBorder rounded p-2 text-white focus:outline-none focus:border-uptcYellow"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-300 mb-1">Símbolo Inicial (S)</label>
          <input
            type="text"
            value={startSymbol}
            onChange={(e) => setStartSymbol(e.target.value)}
            className="w-full bg-uptcBlack border border-uptcBorder rounded p-2 text-white focus:outline-none focus:border-uptcYellow"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-300 mb-1">Producciones (P)</label>
          <textarea
            value={productions}
            onChange={(e) => setProductions(e.target.value)}
            className="w-full bg-uptcBlack border border-uptcBorder rounded p-2 text-white focus:outline-none focus:border-uptcYellow h-28 font-mono text-sm leading-relaxed"
          />
        </div>

        <div className="pt-4 border-t border-uptcBorder">
          <label className="block text-sm font-bold text-uptcYellow mb-1">Palabra a revisar (w)</label>
          <input
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            className="w-full bg-uptcBlack border border-uptcYellow rounded p-3 text-white text-lg font-mono tracking-widest focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-300 mb-1">Profundidad árbol general (1 a 10)</label>
          <input
            type="number"
            min="1"
            max="10"
            value={treeDepth}
            onChange={(e) => {
              const value = Number.parseInt(e.target.value, 10);
              if (Number.isNaN(value)) return;
              setTreeDepth(Math.max(1, Math.min(10, value)));
            }}
            className="w-full bg-uptcBlack border border-uptcBorder rounded p-2 text-white focus:outline-none focus:border-uptcYellow"
          />
        </div>

        <button
          onClick={onValidate}
          className="w-full bg-uptcYellow hover:bg-uptcYellowHover text-uptcBlack font-bold py-3 px-4 rounded transition-colors"
        >
          Revisar palabra y mostrar árboles
        </button>

        {error && (
          <div className="p-3 bg-red-900 border border-red-500 rounded text-white text-sm font-bold">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
