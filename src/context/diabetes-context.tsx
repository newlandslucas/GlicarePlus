import React, { createContext, useContext, useState, ReactNode } from 'react';
import { FoodItem, GlucoseRecord, UserProfile } from '@/types/diabetes';
import { initialFoodItems, generateSampleGlucoseData } from '@/constants/mock-data';

const initialProfile: UserProfile = {
  name: 'Glicare Usuário',
  diabetesType: 'Tipo 1',
  diagnosisYear: '2022',
  lastHba1cValue: 6.9,
  lastHba1cDate: '2024-03-15',
  targetMin: 70,
  targetMax: 140,
  doctorName: 'Dr. Lucas Ribeiro (Endocrinologista)',
  doctorEmail: 'dr.lucas@endoclinica.med.br',
  insulinTherapy: 'Múltiplas doses diárias (Basal + Bolus)',
};

interface DiabetesContextType {
  records: GlucoseRecord[];
  foodItems: FoodItem[];
  profile: UserProfile;
  addRecord: (value: number, context?: GlucoseRecord['context'], notes?: string) => void;
  deleteRecord: (id: string) => void;
  updateProfile: (updated: Partial<UserProfile>) => void;
  searchFoods: (query: string, category?: string) => Promise<FoodItem[]>;
}

const DiabetesContext = createContext<DiabetesContextType | undefined>(undefined);

export function DiabetesProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<GlucoseRecord[]>(() => generateSampleGlucoseData());
  const [foodItems] = useState<FoodItem[]>(initialFoodItems);
  const [profile, setProfile] = useState<UserProfile>(initialProfile);

  const addRecord = (value: number, context: GlucoseRecord['context'] = 'fasting', notes?: string) => {
    const newRecord: GlucoseRecord = {
      id: Date.now().toString(),
      value,
      timestamp: new Date().toISOString(),
      context,
      notes,
    };
    setRecords((prev) => [newRecord, ...prev]);
  };

  const deleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const updateProfile = (updated: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated }));
  };

  const searchFoods = async (query: string, category?: string): Promise<FoodItem[]> => {
    return foodItems.filter((item) => {
      const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = !category || category === 'Todas' || item.category === category;
      return matchesQuery && matchesCategory;
    });
  };

  return (
    <DiabetesContext.Provider
      value={{
        records,
        foodItems,
        profile,
        addRecord,
        deleteRecord,
        updateProfile,
        searchFoods,
      }}>
      {children}
    </DiabetesContext.Provider>
  );
}

export function useDiabetes() {
  const context = useContext(DiabetesContext);
  if (!context) {
    throw new Error('useDiabetes deve ser usado dentro de um DiabetesProvider');
  }
  return context;
}
