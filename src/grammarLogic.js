import {
  normalizeSymbolList,
  parseProductions,
  validateGrammarDefinition,
  validateWordAlphabet,
} from './utils/grammarUtils';

/**
 * Clase GrammarEngine
 * Motor lógico que encapsula el parseo de gramáticas formales,
 * validación de palabras mediante BFS (Derivación por la izquierda),
 * y construcción de árboles de derivación jerárquicos.
 */
export default class GrammarEngine {
  /**
   * Inicializa el motor gramatical y valida los requerimientos mínimos.
   * @param {string} terminals - Símbolos terminales separados por comas (ej: "a,b").
   * @param {string} nonTerminals - No terminales separados por comas (ej: "S,A,B").
   * @param {string} startSymbol - Símbolo inicial (ej: "S").
   * @param {string} productionsStr - Reglas de producción en formato "V -> a | b".
   */
  constructor(terminals, nonTerminals, startSymbol, productionsStr) {
    // Guardamos los 4 componentes de la gramática de forma limpia
    this.Sigma = normalizeSymbolList(terminals);
    this.V = normalizeSymbolList(nonTerminals);
    this.S = startSymbol.trim();
    this.P = parseProductions(productionsStr);

    const grammarError = validateGrammarDefinition(this.Sigma, this.V, this.S, this.P);
    if (grammarError) {
      throw new Error(grammarError);
    }
  }

  /**
   * Reconstruye el Árbol de Derivación Particular.
   * Dado que BFS usa Derivación por la Izquierda, siempre se reemplaza el 
   * primer No Terminal disponible. Esto permite mapear la secuencia directamente al árbol.
   * 
   * @param {Array} derivationSteps - Arreglo de pasos detallados obtenidos en validateWordBFS.
   * @returns {Object} - Estructura jerárquica para react-d3-tree.
   */
  buildParticularTree(derivationSteps) {
    const raiz = { name: this.S };

    const buscarPrimeraHojaNoTerminal = (node) => {
      if (!node.children || node.children.length === 0) {
        return this.V.includes(node.name) ? node : null;
      }

      for (let i = 0; i < node.children.length; i++) {
        const encontrado = buscarPrimeraHojaNoTerminal(node.children[i]);
        if (encontrado) return encontrado;
      }

      return null;
    };

    for (let i = 0; i < derivationSteps.length; i++) {
      const step = derivationSteps[i];
      const nodoObjetivo = buscarPrimeraHojaNoTerminal(raiz);
      if (!nodoObjetivo || nodoObjetivo.name !== step.variable) continue;

      if (step.replacement === '') {
        nodoObjetivo.children = [{ name: 'λ' }];
      } else {
        const hijosNuevos = [];
        for (let j = 0; j < step.replacement.length; j++) {
          hijosNuevos.push({ name: step.replacement[j] });
        }
        nodoObjetivo.children = hijosNuevos;
      }
    }

    return raiz;
  }

  /**
   * Implementa Breadth-First Search (BFS) para encontrar la derivación de la palabra (w).
   * Genera el log horizontal y captura los pasos para el árbol particular.
   * 
   * @param {string} word - La palabra a evaluar.
   * @returns {Object} - { isValid, sequenceLog (strings), steps (objetos), error }
   */
  validateWordBFS(word) {
    const cleanedWord = word.trim();
    if (!validateWordAlphabet(cleanedWord, this.Sigma)) {
      return { isValid: false, sequenceLog: [], steps: [], error: 'La palabra contiene símbolos que no pertenecen al alfabeto Σ.' };
    }

    const cola = [{ currentStr: this.S, sequenceLog: [this.S], steps: [] }];
    const visitados = new Set([this.S]);
    const MAX_DEPTH = 15;
    const MAX_ITERATIONS = 50000;
    let iterations = 0;

    while (cola.length > 0) {
      iterations += 1;
      if (iterations > MAX_ITERATIONS) {
        return {
          isValid: false,
          sequenceLog: [],
          steps: [],
          error: 'Límite de iteraciones excedido. La gramática genera demasiadas ramas (ambigua).',
        };
      }

      const { currentStr, sequenceLog, steps } = cola.shift();
      if (currentStr === cleanedWord) {
        return { isValid: true, sequenceLog, steps };
      }

      let terminalsCount = 0;
      for (let i = 0; i < currentStr.length; i++) {
        if (this.Sigma.includes(currentStr[i])) {
          terminalsCount += 1;
        }
      }

      let hasEpsilon = false;
      const llavesProducciones = Object.keys(this.P);
      for (let i = 0; i < llavesProducciones.length; i++) {
        if (this.P[llavesProducciones[i]].includes('')) {
          hasEpsilon = true;
          break;
        }
      }

      if (terminalsCount > cleanedWord.length && !hasEpsilon) {
        continue;
      }

      let firstVarIdx = -1;
      for (let i = 0; i < currentStr.length; i++) {
        if (this.V.includes(currentStr[i])) {
          firstVarIdx = i;
          break;
        }
      }

      if (firstVarIdx === -1) continue;

      const variableAReemplazar = currentStr[firstVarIdx];
      const reemplazos = this.P[variableAReemplazar] || [];

      for (let i = 0; i < reemplazos.length; i++) {
        const rep = reemplazos[i];
        const left = currentStr.slice(0, firstVarIdx);
        const right = currentStr.slice(firstVarIdx + 1);
        const nextStr = left + rep + right;

        if (!visitados.has(nextStr) && sequenceLog.length < MAX_DEPTH) {
          visitados.add(nextStr);
          cola.push({
            currentStr: nextStr,
            sequenceLog: [...sequenceLog, nextStr],
            steps: [...steps, { variable: variableAReemplazar, replacement: rep }],
          });
        }
      }
    }

    return { isValid: false, sequenceLog: [], steps: [] };
  }

  /**
   * Genera el Árbol General mostrando todas las posibilidades de la gramática.
   * Se limita por profundidad para evitar recursividad infinita en gramáticas cíclicas.
   * 
   * @param {number} maxDepth - Profundidad máxima de renderizado (Requisito = Nivel 4)
   * @returns {Object} - Nodo raíz estructurado para d3-tree
   */
  generateGeneralTree(maxDepth = 4) {
    const buildNode = (symbol, currentDepth) => {
      const node = { name: symbol };
      if (currentDepth >= maxDepth || this.Sigma.includes(symbol) || !this.P[symbol]) {
        return node;
      }

      const productions = this.P[symbol];
      const children = [];

      for (let i = 0; i < productions.length; i++) {
        const prod = productions[i];
        const branchName = prod === '' ? 'λ' : prod;
        const prodNode = { name: branchName, children: [] };

        for (let j = 0; j < prod.length; j++) {
          const char = prod[j];
          if (this.V.includes(char)) {
            prodNode.children.push(buildNode(char, currentDepth + 1));
          } else if (this.Sigma.includes(char)) {
            prodNode.children.push({ name: char });
          }
        }

        children.push(prodNode);
      }

      node.children = children;

      return node;
    };

    return buildNode(this.S, 0);
  }
}
