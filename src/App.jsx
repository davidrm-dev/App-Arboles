import React, { useState } from 'react';
import Tree from 'react-d3-tree';
import GrammarEngine from './grammarLogic';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

export default function App() {
  const [terminals, setTerminals] = useState('a, b');
  const [nonTerminals, setNonTerminals] = useState('S, A, B');
  const [startSymbol, setStartSymbol] = useState('S');
  const [productions, setProductions] = useState('S -> aA | bB\nA -> aA | a\nB -> bB | b');
  const [word, setWord] = useState('aaa');

  const [result, setResult] = useState(null);
  const [generalTree, setGeneralTree] = useState(null);
  const [error, setError] = useState('');
  
  const [activeTree, setActiveTree] = useState('particular');

  const validateInputs = () => {
    const terms = terminals.split(',').map(s => s.trim()).filter(Boolean);
    if(terms.length < 2) return "Se requieren al menos 2 símbolos terminales.";
    
    const nonTerms = nonTerminals.split(',').map(s => s.trim()).filter(Boolean);
    if(nonTerms.length < 3) return "Se requieren al menos 3 símbolos No Terminales.";
    
    if(!nonTerms.includes(startSymbol.trim())) return `El símbolo inicial '${startSymbol}' no está en V.`;

    const prodLines = productions.split('\n').filter(l => l.trim() !== '');
    if (prodLines.length < 3) return "Se requieren al menos 3 producciones.";

    const prodRegex = /^[A-Z0-9_']+\s*->\s*.+$/;
    for (let i = 0; i < prodLines.length; i++) {
      if(!prodRegex.test(prodLines[i].trim())) {
        return `Error de sintaxis en la producción ${i + 1}: ${prodLines[i]}. Use el formato 'S -> a'`;
      }
    }

    return null; 
  };

  const handleValidate = () => {
    setError('');
    setResult(null);
    setGeneralTree(null);
    setActiveTree('particular');

    const validationError = validateInputs();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const engine = new GrammarEngine(terminals, nonTerminals, startSymbol, productions);
      const validation = engine.validateWordBFS(word);

      if (validation.error) {
         setError(validation.error);
         return;
      }

      setResult({
        isValid: validation.isValid,
        log: validation.sequenceLog,
        particularTree: validation.isValid ? engine.buildParticularTree(validation.steps) : { name: startSymbol },
      });

      setGeneralTree(engine.generateGeneralTree(5));
    } catch (err) {
      setError(err.message || 'Error al procesar la gramática.');
    }
  };

  const renderTree = (data) => {
    if (!data) return (
      <div className="flex items-center justify-center h-full text-gray-500 bg-[#111827] border border-uptcBorder rounded-lg">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 mb-2 opacity-50" />
          <p>No hay árbol generado para esta vista.</p>
          <p className="text-sm mt-1">Valide una palabra para visualizar.</p>
        </div>
      </div>
    );

    return (
      <div className="h-full border border-uptcBorder rounded-lg bg-[#111827] overflow-hidden">
        <Tree 
          data={data} 
          orientation="vertical"
          pathFunc="step"
          translate={{ x: 400, y: 50 }}
          nodeSize={{ x: 150, y: 80 }}
          renderCustomNodeElement={(rd3tProps) => (
            <g>
              <circle r="22" fill="#111827" stroke="#FFD700" strokeWidth="3" />
              <text fill="#ffffff" strokeWidth="0" x="0" y="6" textAnchor="middle" fontSize="18" fontWeight="bold">
                {rd3tProps.nodeDatum.name}
              </text>
            </g>
          )}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-uptcBlack text-white p-6 font-sans">
      <header className="mb-6 pb-4 border-b border-uptcBorder flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-uptcYellow uppercase tracking-tight">Visualizador de Arboles de Gramatica</h1>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* PANEL IZQUIERDO: INPUTS */}
        <section className="xl:col-span-4 flex flex-col gap-6">
          
          <div className="bg-uptcDarkGray p-6 rounded border border-uptcBorder">
            <h2 className="text-lg font-bold text-white mb-4 uppercase flex items-center border-b border-uptcBorder pb-2">
              <span className="text-uptcYellow mr-2 font-mono">1.</span> Definición de Gramática
            </h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-300 mb-1">Terminales (Σ)</label>
                  <input 
                    type="text" 
                    value={terminals} 
                    onChange={e => setTerminals(e.target.value)} 
                    className="w-full bg-uptcBlack border border-uptcBorder rounded p-2 text-white focus:outline-none focus:border-uptcYellow"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-300 mb-1">No Terminales (V)</label>
                  <input 
                    type="text" 
                    value={nonTerminals} 
                    onChange={e => setNonTerminals(e.target.value)} 
                    className="w-full bg-uptcBlack border border-uptcBorder rounded p-2 text-white focus:outline-none focus:border-uptcYellow"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-300 mb-1">Símbolo Inicial (S)</label>
                <input 
                  type="text" 
                  value={startSymbol} 
                  onChange={e => setStartSymbol(e.target.value)} 
                  className="w-full bg-uptcBlack border border-uptcBorder rounded p-2 text-white focus:outline-none focus:border-uptcYellow"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-300 mb-1">Producciones (P)</label>
                <textarea 
                  value={productions} 
                  onChange={e => setProductions(e.target.value)} 
                  className="w-full bg-uptcBlack border border-uptcBorder rounded p-2 text-white focus:outline-none focus:border-uptcYellow h-28 font-mono text-sm leading-relaxed"
                />
              </div>

              <div className="pt-4 border-t border-uptcBorder">
                <label className="block text-sm font-bold text-uptcYellow mb-1">Palabra a validar (w)</label>
                <input 
                  type="text" 
                  value={word} 
                  onChange={e => setWord(e.target.value)} 
                  className="w-full bg-uptcBlack border border-uptcYellow rounded p-3 text-white text-lg font-mono tracking-widest focus:outline-none"
                />
              </div>

              <button 
                onClick={handleValidate}
                className="w-full bg-uptcYellow hover:bg-uptcYellowHover text-uptcBlack font-bold py-3 px-4 rounded transition-colors"
              >
                Validar y Generar Árboles
              </button>
              
              {error && (
                <div className="p-3 bg-red-900 border border-red-500 rounded text-white text-sm font-bold">
                  {error}
                </div>
              )}
            </div>
          </div>
        </section>
        <section className="xl:col-span-8 flex flex-col gap-6">
          
          <div className="bg-uptcDarkGray p-6 rounded border border-uptcBorder">
             <h2 className="text-lg font-bold text-white mb-4 uppercase flex items-center border-b border-uptcBorder pb-2">
              <span className="text-uptcYellow mr-2 font-mono">2.</span> Análisis de Derivación Horizontal
            </h2>

            {result ? (
              <div>
                <div className={`mb-4 p-4 rounded border font-bold text-lg flex items-center ${result.isValid ? 'bg-green-900 border-green-700 text-white' : 'bg-red-900 border-red-700 text-white'}`}>
                  {result.isValid ? <CheckCircle2 className="mr-2" /> : <XCircle className="mr-2" />}
                  La palabra '{word}' {result.isValid ? 'PERTENECE' : 'NO PERTENECE'} al lenguaje L(G)
                </div>

                {result.isValid && (
                  <div>
                    <label className="block text-sm font-bold text-gray-400 mb-2">SECUENCIA DE DERIVACIÓN (MÁS CORTA MEDIANTE BFS):</label>
                    <div className="bg-uptcBlack p-4 rounded border border-uptcBorder overflow-x-auto whitespace-nowrap font-mono text-uptcYellow text-xl tracking-wider shadow-inner">
                      {result.log.join(' ⇒ ')}
                    </div>
                  </div>
                )}
              </div>
            ) : (
               <div className="text-gray-500 py-4 text-center">
                 Ingrese una gramática y una palabra para iniciar el análisis.
               </div>
            )}
          </div>

          <div className="bg-uptcDarkGray p-6 rounded border border-uptcBorder flex-grow flex flex-col min-h-[500px]">
            <div className="flex justify-between items-center mb-4 border-b border-uptcBorder pb-2">
              <h2 className="text-lg font-bold text-white uppercase flex items-center">
                <span className="text-uptcYellow mr-2 font-mono">3.</span> Lienzo de Visualización Jerárquica
              </h2>
              
              <div className="flex bg-uptcBlack rounded border border-uptcBorder p-1">
                <button 
                  onClick={() => setActiveTree('particular')}
                  className={`px-4 py-1 text-sm font-bold rounded ${activeTree === 'particular' ? 'bg-uptcYellow text-uptcBlack' : 'text-gray-400 hover:text-white'}`}
                >
                  Árbol Particular
                </button>
                <button 
                  onClick={() => setActiveTree('general')}
                  className={`px-4 py-1 text-sm font-bold rounded ${activeTree === 'general' ? 'bg-uptcYellow text-uptcBlack' : 'text-gray-400 hover:text-white'}`}
                >
                  Árbol General (Prof. 5)
                </button>
              </div>
            </div>

            <div className="flex-grow w-full relative">
              {activeTree === 'particular' 
                ? renderTree(result ? result.particularTree : null)
                : renderTree(generalTree)
              }
            </div>
          </div>

        </section>
      </div>
    </div>
  );
}
