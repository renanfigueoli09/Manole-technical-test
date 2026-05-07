import { processNumbers } from './logic.util';

describe('processNumbers()', () => {
  it('deve retornar somaPares=6 e mediaImpares=3 para o exemplo do teste', () => {
    const result = processNumbers([1, 2, 3, 4, 5, 'a', null]);
    expect(result).toEqual({ somaPares: 6, mediaImpares: 3 });
  });

  it('deve ignorar strings', () => {
    const result = processNumbers([2, 4, 'texto', 'abc']);
    expect(result.somaPares).toBe(6);
    expect(result.mediaImpares).toBe(0);
  });

  it('deve ignorar null', () => {
    const result = processNumbers([null, null, 2]);
    expect(result.somaPares).toBe(2);
  });

  it('deve ignorar undefined', () => {
    const result = processNumbers([undefined, 3, 5]);
    expect(result.mediaImpares).toBe(4);
  });

  it('deve retornar somaPares=0 quando não há pares', () => {
    const result = processNumbers([1, 3, 5]);
    expect(result.somaPares).toBe(0);
  });

  it('deve retornar mediaImpares=0 quando não há ímpares', () => {
    const result = processNumbers([2, 4, 6]);
    expect(result.mediaImpares).toBe(0);
  });

  it('deve retornar zeros para lista vazia', () => {
    const result = processNumbers([]);
    expect(result).toEqual({ somaPares: 0, mediaImpares: 0 });
  });

  it('deve retornar zeros para lista apenas com valores inválidos', () => {
    const result = processNumbers([null, undefined, 'a', 'b', NaN]);
    expect(result).toEqual({ somaPares: 0, mediaImpares: 0 });
  });

  it('deve calcular corretamente com números negativos', () => {
    const result = processNumbers([-2, -4, -1, -3]);
    expect(result.somaPares).toBe(-6);
    expect(result.mediaImpares).toBe(-2);
  });

  it('deve calcular corretamente com zero', () => {
    const result = processNumbers([0, 1, 3]);
    expect(result.somaPares).toBe(0);   
    expect(result.mediaImpares).toBe(2); 
  });

  it('deve ignorar NaN e Infinity', () => {
    const result = processNumbers([NaN, Infinity, -Infinity, 2, 3]);
    expect(result.somaPares).toBe(2);
    expect(result.mediaImpares).toBe(3);
  });
});
