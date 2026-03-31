import React, { useState } from 'react';
import GrammarEngine from './grammarLogic';
import GrammarInputPanel from './components/GrammarInputPanel';
import GrammarAnalysisPanel from './components/GrammarAnalysisPanel';
import TreeViewer from './components/TreeViewer';
import TestCasePanel from './components/TestCasePanel';
import { normalizeSymbolList, isValidProductionLine } from './utils/grammarUtils';

export default function App() {
  const [terminals, setTerminals] = useState('a, b');
  const [nonTerminals, setNonTerminals] = useState('S, A, B');
  const [startSymbol, setStartSymbol] = useState('S');
  const [productions, setProductions] = useState('S -> aA | bB\nA -> aA | a\nB -> bB | b');
  const [word, setWord] = useState('aaa');
  const [treeDepth, setTreeDepth] = useState(5);

  const [result, setResult] = useState(null);
  const [generalTree, setGeneralTree] = useState(null);
  const [error, setError] = useState('');
  const [activeTree, setActiveTree] = useState('particular');

  const validateInputs = () => {
    const terms = normalizeSymbolList(terminals);
    if (terms.length < 2) return 'Se requieren al menos 2 símbolos terminales.';

    const nonTerms = normalizeSymbolList(nonTerminals);
    if (nonTerms.length < 3) return 'Se requieren al menos 3 símbolos No Terminales.';

    if (!nonTerms.includes(startSymbol.trim())) return `El símbolo inicial '${startSymbol}' no está en V.`;

    const prodLines = productions.split('\n').map((line) => line.trim()).filter((line) => line !== '');
    if (prodLines.length < 3) return 'Se requieren al menos 3 producciones.';

    for (let i = 0; i < prodLines.length; i++) {
      if (!isValidProductionLine(prodLines[i])) {
        return `Error de sintaxis en la producción ${i + 1}: ${prodLines[i]}. Use el formato 'S -> a'.`;
      }
    }

    return null;
  };

  const handleValidate = () => {
    // Al volver a validar, limpiamos resultados previos para evitar confusión visual.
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

      const depth = Number.isInteger(treeDepth) ? treeDepth : Number.parseInt(treeDepth, 10);
      setGeneralTree(engine.generateGeneralTree(depth));
    } catch (err) {
      setError(err.message || 'Error al procesar la gramática.');
    }
  };

  const handleLoadTestCase = (testCase) => {
    setTerminals(testCase.terminals);
    setNonTerminals(testCase.nonTerminals);
    setStartSymbol(testCase.startSymbol);
    setProductions(testCase.productions.join('\n'));
    setWord(testCase.word);
    setError('');
    setResult(null);
    setGeneralTree(null);
  };

  return (
    <div className="min-h-screen bg-uptcBlack text-white p-6 font-sans">
      <header className="mb-6 pb-4 border-b border-uptcBorder flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-uptcYellow tracking-tight">Visualizador de gramáticas y derivaciones</h1>
        </div>
      </header>

      <TestCasePanel onLoadCase={handleLoadTestCase} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mt-6">
        <section className="xl:col-span-4 flex flex-col gap-6">
          <GrammarInputPanel
            terminals={terminals}
            setTerminals={setTerminals}
            nonTerminals={nonTerminals}
            setNonTerminals={setNonTerminals}
            startSymbol={startSymbol}
            setStartSymbol={setStartSymbol}
            productions={productions}
            setProductions={setProductions}
            word={word}
            setWord={setWord}
            treeDepth={treeDepth}
            setTreeDepth={setTreeDepth}
            onValidate={handleValidate}
            error={error}
          />
        </section>

        <section className="xl:col-span-8 flex flex-col gap-6">
          <GrammarAnalysisPanel result={result} word={word} />

          <TreeViewer
            activeTree={activeTree}
            setActiveTree={setActiveTree}
            particularTree={result ? result.particularTree : null}
            generalTree={generalTree}
            treeDepth={treeDepth}
            result={result}
          />
        </section>
      </div>
    </div>
  );
}
