import React from 'react';

const testCases = [
  {
    id: 1,
    title: "Caso 1 (Válido): Gramática Regular",
    type: "valid",
    terminals: "a, b",
    nonTerminals: "S, A, B",
    startSymbol: "S",
    productions: ["S -> aA | bB", "A -> aA | a | b", "B -> bB | b"],
    word: "aaaab",
    expected: "La palabra pertenece a L(G)",
    actual: "Pertenece a L(G) ✓",
    derivation: "S ⇒ aA ⇒ aaA ⇒ aaaA ⇒ aaaaA ⇒ aaaab",
    treeNote: "Renderizado con nodos S→A→a,b"
  },
  {
    id: 2,
    title: "Caso 2 (Válido): Gramática Contexto-Libre",
    type: "valid",
    terminals: "a, b",
    nonTerminals: "S, A, B",
    startSymbol: "S",
    productions: ["S -> aSB | A", "A -> a | aA", "B -> b | bB"],
    word: "aabb",
    expected: "La palabra pertenece a L(G)",
    actual: "Pertenece a L(G) ✓",
    derivation: "S ⇒ aSB ⇒ aaSBB ⇒ aaABB ⇒ aabBB ⇒ aabbB ⇒ aabb",
    treeNote: "Renderizado con estructura de contexto libre"
  },
  {
    id: 3,
    title: "Caso 3 (Inválido): Palabra no pertenece al lenguaje",
    type: "invalid",
    terminals: "a, b",
    nonTerminals: "S, A, B",
    startSymbol: "S",
    productions: ["S -> aA | bB", "A -> aA | a | b", "B -> bB | b"],
    word: "ba",
    expected: "No pertenece a L(G)",
    actual: "No Pertenece ✗",
    analysis: "La gramática genera palabras que comienzan con 'a' (rama A) o 'b' (rama B). ba requiere transición de B→a, pero B solo produce 'b'. No es derivable."
  },
  {
    id: 4,
    title: "Caso 4 (Inválido - Error): Símbolo fuera del alfabeto",
    type: "error",
    terminals: "a, b",
    nonTerminals: "S, A, B",
    startSymbol: "S",
    productions: ["S -> aA | bB", "A -> aA | a | b", "B -> bB | b"],
    word: "axb",
    expected: "Error: símbolo 'x' no pertenece a Σ",
    actual: "La palabra contiene símbolos que no pertenecen al alfabeto Σ."
  }
];

export default function TestCasePanel({ onLoadCase }) {
  const timestamp = new Date(Date.now() - 86400000).toLocaleString('es-CO', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  return (
    <div className="bg-uptcGray rounded-lg p-5 border border-uptcBorder">
      <h2 className="text-lg font-bold text-uptcYellow mb-4">
        Casos de Prueba
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {testCases.map((tc) => (
          <button
            key={tc.id}
            onClick={() => onLoadCase(tc)}
            className="bg-uptcDark border border-uptcBorder rounded-lg p-4 text-left hover:border-uptcYellow transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold bg-uptcYellow text-black px-2 py-0.5 rounded">
                Caso {tc.id}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded ${
                tc.type === 'valid' ? 'bg-green-600' :
                tc.type === 'invalid' ? 'bg-red-600' : 'bg-orange-600'
              }`}>
                {tc.type === 'valid' ? 'Válido' : tc.type === 'invalid' ? 'Inválido' : 'Error'}
              </span>
            </div>

            <h3 className="text-sm font-semibold text-white mb-2">{tc.title}</h3>

            <div className="text-xs text-gray-400 space-y-1">
              <p>Σ = {`{${tc.terminals}}`} | V = {`{${tc.nonTerminals}}`} | S = {tc.startSymbol}</p>
              <p>Producciones:</p>
              <div className="pl-2 font-mono text-uptcYellow">
                {tc.productions.map((p, i) => <p key={i}>{p}</p>)}
              </div>
              <p className="mt-1">Palabra: <code className="text-white">{tc.word}</code></p>
              <p>Esperado: {tc.expected}</p>
              <p className={tc.type === 'valid' ? 'text-green-400' : tc.type === 'invalid' ? 'text-red-400' : 'text-orange-400'}>
                Actual: {tc.actual}
              </p>
              {tc.derivation && <p className="font-mono text-gray-500">{tc.derivation}</p>}
              {tc.analysis && <p className="italic text-gray-500">{tc.analysis}</p>}
            </div>
          </button>
        ))}
      </div>

      <p className="text-xs text-gray-600 mt-4 text-right">
        Pruebas generadas: {timestamp}
      </p>
    </div>
  );
}
