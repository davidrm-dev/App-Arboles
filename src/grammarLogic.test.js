import GrammarEngine from './grammarLogic';
import { normalizeSymbolList, parseProductions, validateWordAlphabet } from './utils/grammarUtils';

describe('GrammarEngine Logic and BFS Algorithm', () => {

  describe('Context-Free Grammar', () => {
    // Σ={a, b}, V={S}, P={S -> aSb | ab}, S=S
    let engine;

    beforeEach(() => {
      engine = new GrammarEngine(
        'a, b',
        'S',
        'S',
        'S -> aSb | ab'
      );
    });

    test('Test 1 (Valid): Word "ab" should be accepted', () => {
      const result = engine.validateWordBFS('ab');
      expect(result.isValid).toBe(true);
    });

    test('Test 2 (Valid): Word "aabb" should be accepted', () => {
      const result = engine.validateWordBFS('aabb');
      expect(result.isValid).toBe(true);
    });
  });

  describe('Regular Grammar', () => {
    // Σ={a}, V={S}, P={S -> a | aS}, S=S
    let engine;

    beforeEach(() => {
      engine = new GrammarEngine(
        'a',
        'S',
        'S',
        'S -> a | aS'
      );
    });

    test('Test 3 (Invalid): Word "b" should be rejected (Symbol not in alphabet)', () => {
      const result = engine.validateWordBFS('b');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('La palabra contiene símbolos que no pertenecen al alfabeto Σ.');
    });

    test('Test 4 (Invalid): Word "aab" should be rejected (Mix of terminals)', () => {
      const result = engine.validateWordBFS('aab');
      expect(result.isValid).toBe(false);
    });

    test('Test 5 (Valid): Word "aaa" should be accepted', () => {
      const result = engine.validateWordBFS('aaa');
      expect(result.isValid).toBe(true);
      const tree = engine.buildParticularTree(result.steps);
      expect(tree.name).toBe('S');
      expect(tree.children).toBeDefined();
      expect(tree.children.length).toBeGreaterThan(0);
      expect(tree.children[0]).toHaveProperty('name', 'a');
    });

    test('Generación de árbol general produce nodos esperados', () => {
      const general = engine.generateGeneralTree(3);
      expect(general).toHaveProperty('name', 'S');
      expect(general.children.length).toBeGreaterThan(0);
      const hasEpsilon = general.children.some((child) => child.name === 'a');
      expect(hasEpsilon).toBe(true);
    });
  });

  describe('Grammar extension tests', () => {
    test('detecta producción epsilon (e) correctamente', () => {
      const engineEps = new GrammarEngine('a', 'S', 'S', 'S -> e');
      const emptyResult = engineEps.validateWordBFS('');
      expect(emptyResult.isValid).toBe(true);
      expect(emptyResult.error).toBeUndefined();
    });
  });

  describe('Grammar Utils', () => {
    test('normalizeSymbolList removes spaces and empty values', () => {
      expect(normalizeSymbolList('a, b, , c')).toEqual(['a', 'b', 'c']);
    });

    test('parseProductions throws on invalid line', () => {
      expect(() => parseProductions('S -> a | b\nBadProduction')).toThrow('Producción inválida');
    });

    test('validateWordAlphabet rejects unknown symbols', () => {
      expect(validateWordAlphabet('ab', ['a'])).toBe(false);
      expect(validateWordAlphabet('a', ['a'])).toBe(true);
    });
  });

});
