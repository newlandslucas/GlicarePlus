import {
  getContextLabel,
  getGlucoseStatus,
  getGlucoseStatusColor,
  getGlucoseStatusLabel,
  GlucoseStatus,
} from '@/types/diabetes';

describe('getGlucoseStatus (CT-01 a CT-06)', () => {
  it.each([
    [40, 'low'],
    [69, 'low'],
    [70, 'normal'],
    [99, 'normal'],
    [100, 'elevated'],
    [139, 'elevated'],
    [140, 'high'],
    [400, 'high'],
  ] as [number, GlucoseStatus][])('classifica %i mg/dL como %s', (value, expected) => {
    expect(getGlucoseStatus(value)).toBe(expected);
  });
});

describe('getGlucoseStatusLabel / getGlucoseStatusColor', () => {
  const statuses: GlucoseStatus[] = ['low', 'normal', 'elevated', 'high'];

  it('retorna rótulo em português para cada status', () => {
    expect(getGlucoseStatusLabel('low')).toBe('Hipoglicemia (< 70)');
    expect(getGlucoseStatusLabel('normal')).toBe('Normal (70-99)');
    expect(getGlucoseStatusLabel('elevated')).toBe('Atenção (100-139)');
    expect(getGlucoseStatusLabel('high')).toBe('Hiperglicemia (≥ 140)');
  });

  it('retorna uma cor hexadecimal distinta para cada status', () => {
    const colors = statuses.map(getGlucoseStatusColor);
    colors.forEach((c) => expect(c).toMatch(/^#[0-9a-f]{6}$/i));
    expect(new Set(colors).size).toBe(statuses.length);
  });
});

describe('getContextLabel', () => {
  it('traduz cada contexto de medição', () => {
    expect(getContextLabel('fasting')).toBe('Jejum');
    expect(getContextLabel('before_meal')).toBe('Antes da refeição');
    expect(getContextLabel('after_meal')).toBe('Pós refeição');
    expect(getContextLabel('bedtime')).toBe('Antes de dormir');
  });

  it('usa "Geral" para "other" e para contexto ausente', () => {
    expect(getContextLabel('other')).toBe('Geral');
    expect(getContextLabel(undefined)).toBe('Geral');
  });
});
