import { describe, it, expect } from 'vitest';
import { e, pesos, corta, nombreCorto } from '../../js/utilidades.js';

describe('utilidades', () => {
  it('escapa los caracteres que podrían interpretarse como HTML', () => {
    expect(e('<img src=x onerror="a()">')).toBe('&lt;img src=x onerror=&quot;a()&quot;&gt;');
    expect(e("Tom & 'Jerry'")).toBe('Tom &amp; &#39;Jerry&#39;');
  });
  it('convierte valores vacíos en texto vacío', () => {
    expect(e(null)).toBe('');
    expect(e(undefined)).toBe('');
  });
  it('da formato de pesos colombianos', () => {
    expect(pesos(35000)).toBe('$35.000');
  });
  it('escribe la fecha corta en español', () => {
    expect(corta('2026-12-19')).toMatch(/^sáb 19 dic/);
  });
  it('toma el primer nombre y lo escapa', () => {
    expect(nombreCorto({ nombre: 'Camila Rojas' })).toBe('Camila');
    expect(nombreCorto({ nombre: '<b> Ruiz' })).toBe('&lt;b&gt;');
  });
});
