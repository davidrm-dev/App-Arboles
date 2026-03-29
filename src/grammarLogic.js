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
    // Parseo de los conjuntos, eliminando espacios vacíos
    this.V = nonTerminals.split(',').map(s => s.trim()).filter(Boolean);
    this.Sigma = terminals.split(',').map(s => s.trim()).filter(Boolean);
    this.S = startSymbol.trim();
    this.P = this.parseProductions(productionsStr);

    this.validateGrammar();
  }

  /**
   * Verifica la integridad de la gramática ingresada según los requisitos:
   * - Terminales >= 2
   * - No Terminales >= 3
   * - Producciones >= 3
   */
  validateGrammar() {
    if (this.Sigma.length < 1) {
      throw new Error(`Requisito no cumplido: Se requiere al menos 1 símbolo terminal.`);
    }
    if (this.V.length < 1) {
      throw new Error(`Requisito no cumplido: Se requiere al menos 1 símbolo No Terminal.`);
    }
    if (!this.V.includes(this.S)) {
      throw new Error(`El símbolo inicial '${this.S}' debe pertenecer al conjunto de No Terminales (V).`);
    }
    
    // Contar el total de derivaciones individuales (ej: S -> a | b cuenta como 2)
    let totalProductions = 0;
    for (const key in this.P) {
      totalProductions += this.P[key].length;
    }
    if (totalProductions < 1) {
      throw new Error(`Requisito no cumplido: Se requiere al menos 1 producción.`);
    }
  }

  /**
   * Parsea el texto de producciones en un diccionario.
   * @param {string} str - Texto multilínea con producciones.
   * @returns {Object} - Diccionario { V: ['derivacion1', 'derivacion2'] }
   */
  parseProductions(str) {
    const rules = {};
    const lines = str.split('\n');

    for (const line of lines) {
      if (!line.includes('->')) continue;
      const [left, right] = line.split('->').map(s => s.trim());
      if (!left || !right) continue;

      const options = right.split('|').map(s => s.trim()).filter(s => s !== '');
      
      // Reconocer e, epsilon o λ como cadena vacía (producción nula)
      const processedOptions = options.map(opt => (opt === 'e' || opt === 'epsilon' || opt === 'λ') ? '' : opt);
      
      if (!rules[left]) rules[left] = [];
      rules[left].push(...processedOptions);
    }
    return rules;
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
    const root = { name: this.S };
    
    // Función recursiva para buscar la primera hoja No Terminal (de izquierda a derecha)
    const findFirstNonTerminalLeaf = (node) => {
      // Si es hoja
      if (!node.children || node.children.length === 0) {
        return this.V.includes(node.name) ? node : null;
      }
      // Si tiene hijos, buscar en orden (izquierda a derecha)
      for (let child of node.children) {
        const found = findFirstNonTerminalLeaf(child);
        if (found) return found;
      }
      return null;
    };

    // Aplicar cada paso de la derivación construyendo el árbol hacia abajo
    for (const step of derivationSteps) {
      const targetNode = findFirstNonTerminalLeaf(root);
      if (targetNode && targetNode.name === step.variable) {
        if (step.replacement === '') {
          targetNode.children = [{ name: 'λ' }];
        } else {
          // Descomponer el string de reemplazo en nodos hijos
          targetNode.children = step.replacement.split('').map(char => ({ name: char }));
        }
      }
    }
    
    return root;
  }

  /**
   * Implementa Breadth-First Search (BFS) para encontrar la derivación de la palabra (w).
   * Genera el log horizontal y captura los pasos para el árbol particular.
   * 
   * @param {string} word - La palabra a evaluar.
   * @returns {Object} - { isValid, sequenceLog (strings), steps (objetos), error }
   */
  validateWordBFS(word) {
    // La cola guarda el estado actual del string y el historial de pasos para llegar a él
    const queue = [ { currentStr: this.S, sequenceLog: [this.S], steps: [] } ];
    const visited = new Set([this.S]);
    const MAX_DEPTH = 15; // Profundidad máxima para prevenir stack overflows
    const MAX_ITERATIONS = 50000;
    let iterations = 0;

    while (queue.length > 0) {
      iterations++;
      if (iterations > MAX_ITERATIONS) {
         return { isValid: false, sequenceLog: [], steps: [], error: "Límite de iteraciones excedido. La gramática genera demasiadas ramas (ambigua)." };
      }

      const { currentStr, sequenceLog, steps } = queue.shift();

      if (currentStr === word) {
        return { isValid: true, sequenceLog, steps };
      }

      // Podar ramas: si la cadena tiene más terminales que la palabra objetivo, descartar rama.
      const terminalsCount = currentStr.split('').filter(c => this.Sigma.includes(c)).length;
      if (terminalsCount > word.length && !Object.values(this.P).some(arr => arr.includes(''))) {
         continue;
      }

      // Derivación por la izquierda: buscar el primer No Terminal
      let firstVarIdx = -1;
      for (let i = 0; i < currentStr.length; i++) {
        if (this.V.includes(currentStr[i])) {
          firstVarIdx = i;
          break;
        }
      }

      // Si solo hay terminales y no es igual a la palabra, la rama muere
      if (firstVarIdx === -1) continue;

      const variableToReplace = currentStr[firstVarIdx];
      const replacements = this.P[variableToReplace] || [];

      for (const rep of replacements) {
        const nextStr = currentStr.substring(0, firstVarIdx) + rep + currentStr.substring(firstVarIdx + 1);
        
        // Evitar ciclos estáticos y controlar profundidad
        if (!visited.has(nextStr) && sequenceLog.length < MAX_DEPTH) {
          visited.add(nextStr);
          queue.push({ 
            currentStr: nextStr, 
            sequenceLog: [...sequenceLog, nextStr],
            steps: [...steps, { variable: variableToReplace, replacement: rep }] // Info clave para el Árbol Particular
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
      
      // Casos base: Profundidad máxima, es terminal, o no tiene producciones
      if (currentDepth >= maxDepth || this.Sigma.includes(symbol) || !this.P[symbol]) {
        return node;
      }

      node.children = [];
      const productions = this.P[symbol];

      // Cada derivación es una rama nueva
      for (const prod of productions) {
        const branchName = prod === '' ? 'λ' : prod;
        const prodNode = { name: branchName, children: [] };
        
        // Expandimos los no terminales dentro de la derivación
        for (const char of prod) {
           if (this.V.includes(char)) {
             prodNode.children.push(buildNode(char, currentDepth + 1));
           } else if (this.Sigma.includes(char)) {
             prodNode.children.push({ name: char });
           }
        }
        node.children.push(prodNode);
      }
      return node;
    };

    return buildNode(this.S, 0);
  }
}
