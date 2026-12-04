import { generateSampleGlucoseData, initialFoodItems } from '@/constants/mock-data';

describe('generateSampleGlucoseData (CT-14, CT-15)', () => {
  it('retorna registros ordenados do mais recente para o mais antigo', () => {
    const data = generateSampleGlucoseData();
    expect(data.length).toBeGreaterThan(0);
    for (let i = 1; i < data.length; i++) {
      expect(new Date(data[i - 1].timestamp).getTime()).toBeGreaterThanOrEqual(
        new Date(data[i].timestamp).getTime()
      );
    }
  });

  it('gera IDs únicos e valores positivos', () => {
    const data = generateSampleGlucoseData();
    expect(new Set(data.map((r) => r.id)).size).toBe(data.length);
    data.forEach((r) => expect(r.value).toBeGreaterThan(0));
  });
});

describe('initialFoodItems', () => {
  it('possui IDs únicos e carboidratos não negativos', () => {
    expect(new Set(initialFoodItems.map((f) => f.id)).size).toBe(initialFoodItems.length);
    initialFoodItems.forEach((f) => expect(f.carbs).toBeGreaterThanOrEqual(0));
  });
});
