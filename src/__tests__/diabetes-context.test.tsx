import React from 'react';
import { act, renderHook } from '@testing-library/react-native';
import { DiabetesProvider, useDiabetes } from '@/context/diabetes-context';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <DiabetesProvider>{children}</DiabetesProvider>
);

describe('DiabetesContext', () => {
  it('CT-16: lança erro se useDiabetes for usado fora do Provider', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useDiabetes())).toThrow(
      'useDiabetes deve ser usado dentro de um DiabetesProvider'
    );
    spy.mockRestore();
  });

  it('CT-17: addRecord insere o novo registro no topo da lista', () => {
    const { result } = renderHook(() => useDiabetes(), { wrapper });
    const before = result.current.records.length;
    act(() => result.current.addRecord(130, 'after_meal', 'Almoço'));
    expect(result.current.records).toHaveLength(before + 1);
    expect(result.current.records[0]).toMatchObject({ value: 130, context: 'after_meal', notes: 'Almoço' });
  });

  it('CT-18: addRecord usa "fasting" como contexto padrão', () => {
    const { result } = renderHook(() => useDiabetes(), { wrapper });
    act(() => result.current.addRecord(90));
    expect(result.current.records[0].context).toBe('fasting');
  });

  it('CT-19: deleteRecord remove apenas o registro informado', () => {
    const { result } = renderHook(() => useDiabetes(), { wrapper });
    const target = result.current.records[0];
    const before = result.current.records.length;
    act(() => result.current.deleteRecord(target.id));
    expect(result.current.records).toHaveLength(before - 1);
    expect(result.current.records.find((r) => r.id === target.id)).toBeUndefined();
  });

  it('CT-20: updateProfile altera só os campos informados', () => {
    const { result } = renderHook(() => useDiabetes(), { wrapper });
    const originalType = result.current.profile.diabetesType;
    act(() => result.current.updateProfile({ targetMax: 160 }));
    expect(result.current.profile.targetMax).toBe(160);
    expect(result.current.profile.diabetesType).toBe(originalType);
  });

  it('CT-21: searchFoods filtra por nome, ignorando maiúsculas/minúsculas', async () => {
    const { result } = renderHook(() => useDiabetes(), { wrapper });
    const found = await result.current.searchFoods('ARROZ');
    expect(found.length).toBeGreaterThan(0);
    found.forEach((f) => expect(f.name.toLowerCase()).toContain('arroz'));
  });

  it('CT-22: searchFoods filtra por categoria e aceita "Todas"', async () => {
    const { result } = renderHook(() => useDiabetes(), { wrapper });
    const fruits = await result.current.searchFoods('', 'Frutas');
    expect(fruits.length).toBeGreaterThan(0);
    fruits.forEach((f) => expect(f.category).toBe('Frutas'));
    const all = await result.current.searchFoods('', 'Todas');
    expect(all).toHaveLength(result.current.foodItems.length);
  });

  it('CT-23: searchFoods retorna lista vazia quando nada corresponde', async () => {
    const { result } = renderHook(() => useDiabetes(), { wrapper });
    expect(await result.current.searchFoods('xyz-inexistente')).toEqual([]);
  });
});
