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
   * Reconstruye el Árbol de Derivación Particular mostrando la cadena completa en cada paso.
   * Cada nodo representa la cadena resultante tras aplicar una producción.
   * 
   * Ejemplo: S -> aA -> aaA -> aaa
   *        S
   *        |
   *       aA
   *        |
   *       aaA
   *        |
   *       aaa
   * 
   * @param {Array} derivationSteps - Arreglo de pasos detallados obtenidos en validateWordBFS.
   * @returns {Object} - Estructura jerárquica para react-d3-tree.
   */
  buildParticularTree(derivationSteps) {
    // Reconstruir la secuencia completa de cadenas a partir de los pasos
    let currentStr = this.S;
    const raiz = { name: currentStr };
    let nodoActual = raiz;

    for (let i = 0; i < derivationSteps.length; i++) {
      const step = derivationSteps[i];

      // Buscar el primer no terminal en la cadena actual
      let firstVarIdx = -1;
      for (let j = 0; j < currentStr.length; j++) {
        if (this.V.includes(currentStr[j])) {
          firstVarIdx = j;
          break;
        }
      }

      if (firstVarIdx === -1) continue;

      // Aplicar la sustitución
      const left = currentStr.slice(0, firstVarIdx);
      const right = currentStr.slice(firstVarIdx + 1);
      currentStr = left + step.replacement + right;

      const hijo = { name: currentStr || 'λ' };
      nodoActual.children = [hijo];
      nodoActual = hijo;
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
   * Genera el Árbol General mostrando la cadena completa en cada paso de derivación.
   * Cada nodo representa la cadena resultante tras aplicar una producción al primer No Terminal.
   * 
   * Ejemplo con S->aS|a:
   *        S
   *       / \
   *      a   aS
   *          / \
   *        aa   aaS
   *              / \
   *           aaa   aaaS
   * 
   * @param {number} maxDepth - Profundidad máxima de niveles de derivación
   * @returns {Object} - Nodo raíz estructurado para d3-tree
   */
  generateGeneralTree(maxDepth = 4) {
    const buildNode = (currentStr, currentDepth) => {
      const node = { name: currentStr || 'λ' };

      // Condición de parada: profundidad máxima alcanzada o cadena sin no terminales
      if (currentDepth >= maxDepth) {
        return node;
      }

      // Buscar el primer No Terminal en la cadena (derivación por la izquierda)
      let firstVarIdx = -1;
      for (let i = 0; i < currentStr.length; i++) {
        if (this.V.includes(currentStr[i])) {
          firstVarIdx = i;
          break;
        }
      }

      // Si no hay no terminales, es un nodo hoja (cadena completa de terminales)
      if (firstVarIdx === -1) {
        return node;
      }

      const variable = currentStr[firstVarIdx];
      const productions = this.P[variable] || [];

      // Si no hay producciones para esta variable, nodo hoja
      if (productions.length === 0) {
        return node;
      }

      const children = [];
      const left = currentStr.slice(0, firstVarIdx);
      const right = currentStr.slice(firstVarIdx + 1);

      for (let i = 0; i < productions.length; i++) {
        const prod = productions[i];
        const newStr = left + prod + right;
        children.push(buildNode(newStr, currentDepth + 1));
      }

      node.children = children;
      return node;
    };

    return buildNode(this.S, 0);
  }
}
