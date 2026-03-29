import GrammarEngine from './grammarLogic';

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
    });

    test('Test 4 (Invalid): Word "aab" should be rejected (Mix of terminals)', () => {
      const result = engine.validateWordBFS('aab');
      expect(result.isValid).toBe(false);
    });
  });

});
