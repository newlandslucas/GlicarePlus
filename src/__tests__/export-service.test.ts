import { Alert } from 'react-native';
import * as Linking from 'expo-linking';
import { exportReportByEmail, generateDoctorReportText } from '@/services/export-service';
import { GlucoseRecord } from '@/types/diabetes';

jest.mock('expo-linking', () => ({
  canOpenURL: jest.fn(),
  openURL: jest.fn(),
}));

const records: GlucoseRecord[] = [
  { id: '1', value: 60, timestamp: '2026-11-01T08:00:00.000Z', context: 'fasting' },
  { id: '2', value: 100, timestamp: '2026-11-02T08:00:00.000Z', context: 'before_meal', notes: 'Após caminhada' },
  { id: '3', value: 180, timestamp: '2026-11-03T08:00:00.000Z', context: 'after_meal' },
  { id: '4', value: 120, timestamp: '2026-11-04T08:00:00.000Z' },
];

describe('generateDoctorReportText (CT-07 a CT-10)', () => {
  it('calcula média, mínima, máxima e contagens corretamente', () => {
    const text = generateDoctorReportText(records, { patientName: 'Maria' });
    expect(text).toContain('Paciente: Maria');
    expect(text).toContain('Total de Medições: 4');
    expect(text).toContain('Glicemia Média: 115 mg/dL');
    expect(text).toContain('Mínima: 60 mg/dL | Máxima: 180 mg/dL');
    expect(text).toContain('Tempo na Meta (70-140 mg/dL): 50%');
    expect(text).toContain('Hipoglicemias (<70 mg/dL): 1');
    expect(text).toContain('Hiperglicemias (>140 mg/dL): 1');
  });

  it('inclui observações e contexto nos registros detalhados', () => {
    const text = generateDoctorReportText(records);
    expect(text).toContain('Obs: Após caminhada');
    expect(text).toContain('Antes da refeição');
    expect(text).toContain('Paciente: Paciente');
  });

  it('lista registros do mais recente para o mais antigo', () => {
    const text = generateDoctorReportText(records);
    expect(text.indexOf('180 mg/dL (')).toBeLessThan(text.indexOf('60 mg/dL ('));
  });

  it('não falha com lista vazia (zeros)', () => {
    const text = generateDoctorReportText([]);
    expect(text).toContain('Total de Medições: 0');
    expect(text).toContain('Glicemia Média: 0 mg/dL');
    expect(text).toContain('Tempo na Meta (70-140 mg/dL): 0%');
  });
});

describe('exportReportByEmail (CT-11 a CT-13)', () => {
  const openURL = Linking.openURL as jest.Mock;
  const canOpenURL = Linking.canOpenURL as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  it('avisa o usuário quando não há registros e não abre o e-mail', async () => {
    await exportReportByEmail([]);
    expect(Alert.alert).toHaveBeenCalledWith('Aviso', 'Não há registros de glicemia para exportar.');
    expect(openURL).not.toHaveBeenCalled();
  });

  it('abre um link mailto com destinatário e assunto codificados', async () => {
    canOpenURL.mockResolvedValue(true);
    await exportReportByEmail(records, { doctorEmail: 'dr@clinica.com' });
    expect(openURL).toHaveBeenCalledTimes(1);
    const url = openURL.mock.calls[0][0] as string;
    expect(url.startsWith('mailto:dr@clinica.com?subject=')).toBe(true);
    expect(url).toContain(encodeURIComponent('Relatório de Glicemia - Glicare+'));
  });

  it('exibe erro quando o app de e-mail não pode ser aberto', async () => {
    canOpenURL.mockResolvedValue(false);
    openURL.mockRejectedValue(new Error('sem app'));
    await exportReportByEmail(records);
    expect(Alert.alert).toHaveBeenCalledWith('Erro', expect.stringContaining('Não foi possível abrir'));
  });
});
