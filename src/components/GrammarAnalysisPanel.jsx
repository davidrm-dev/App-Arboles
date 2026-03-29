import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

export default function GrammarAnalysisPanel({ result, word }) {
  return (
    <div className="bg-uptcDarkGray p-6 rounded border border-uptcBorder">
      <h2 className="text-lg font-bold text-white mb-4 flex items-center border-b border-uptcBorder pb-2">
        <span className="text-uptcYellow mr-2 font-mono">2.</span> Resultado de la derivación
      </h2>

      {result ? (
        <div>
          <div
            className={`mb-4 p-4 rounded border font-bold text-lg flex items-center ${
              result.isValid
                ? 'bg-green-900 border-green-700 text-white'
                : 'bg-red-900 border-red-700 text-white'
            }`}
          >
            {result.isValid ? <CheckCircle2 className="mr-2" /> : <XCircle className="mr-2" />}
            La palabra '{word}' {result.isValid ? 'sí pertenece' : 'no pertenece'} al lenguaje L(G)
          </div>

          {result.isValid ? (
            <div>
              <label className="block text-sm font-bold text-gray-400 mb-2">
                Secuencia de derivación (ruta más corta por BFS):
              </label>
              <div className="bg-uptcBlack p-4 rounded border border-uptcBorder overflow-x-auto whitespace-nowrap font-mono text-uptcYellow text-xl tracking-wider shadow-inner">
                {result.log.join(' ⇒ ')}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="text-gray-500 py-4 text-center">Escribe la gramática y una palabra para empezar la revisión.</div>
      )}
    </div>
  );
}
