export function normalizeSymbolList(text) {
  const listaCruda = String(text).split(',');
  const listaLimpia = [];

  for (let i = 0; i < listaCruda.length; i++) {
    const simbolo = listaCruda[i].trim();
    if (simbolo !== '') {
      listaLimpia.push(simbolo);
    }
  }

  return listaLimpia;
}

export function isValidProductionLine(line) {
  const prodRegex = /^[A-Z0-9_']+\s*->\s*.+$/;
  return prodRegex.test(line.trim());
}

export function parseProductions(str) {
  const rules = {};
  const lines = String(str).split('\n');

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    if (!line.includes('->')) {
      throw new Error(`Producción inválida: '${line}'. Formato esperado: 'S -> a | b'.`);
    }

    if (!isValidProductionLine(line)) {
      throw new Error(`Producción inválida: '${line}'. Formato esperado: 'S -> a | b'.`);
    }

    // Separamos lado izquierdo y derecho: A -> aA | b
    const parts = line.split('->');
    const left = parts[0].trim();
    const right = parts[1].trim();

    const opcionesCrudas = right.split('|');
    const opcionesFinales = [];

    for (let i = 0; i < opcionesCrudas.length; i++) {
      const opcion = opcionesCrudas[i].trim();
      if (!opcion) continue;

      if (opcion === 'e' || opcion === 'epsilon' || opcion === 'λ') {
        opcionesFinales.push('');
      } else {
        opcionesFinales.push(opcion);
      }
    }

    if (!rules[left]) rules[left] = [];
    rules[left].push(...opcionesFinales);
  }

  return rules;
}

export function validateGrammarDefinition(Sigma, V, S, P) {
  if (!Array.isArray(Sigma) || Sigma.length < 1) {
    return 'Se requiere al menos 1 símbolo terminal (Σ).';
  }
  if (!Array.isArray(V) || V.length < 1) {
    return 'Se requiere al menos 1 símbolo no terminal (V).';
  }
  if (!S || !V.includes(S)) {
    return `El símbolo inicial '${S}' debe pertenecer a V.`;
  }

  let totalProductions = 0;
  const keys = Object.keys(P);
  for (let i = 0; i < keys.length; i++) {
    totalProductions += P[keys[i]].length;
  }

  if (totalProductions < 1) {
    return 'Se requiere al menos 1 producción.';
  }

  return null;
}

export function validateWordAlphabet(word, Sigma) {
  if (typeof word !== 'string') return false;

  for (let i = 0; i < word.length; i++) {
    if (!Sigma.includes(word[i])) {
      return false;
    }
  }

  return true;
}
