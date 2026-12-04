import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useDiabetes } from '@/context/diabetes-context';
import { useTheme } from '@/hooks/use-theme';
import { UserProfile } from '@/types/diabetes';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const DIABETES_TYPES: UserProfile['diabetesType'][] = [
  'Tipo 1',
  'Tipo 2',
  'LADA',
  'MODY',
  'Gestacional',
  'Pré-diabetes',
];

export default function ProfileScreen() {
  const theme = useTheme();
  const { profile, updateProfile, records } = useDiabetes();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Form states
  const [name, setName] = useState(profile.name);
  const [diabetesType, setDiabetesType] = useState<UserProfile['diabetesType']>(profile.diabetesType);
  const [diagnosisYear, setDiagnosisYear] = useState(profile.diagnosisYear || '');
  const [lastHba1cValue, setLastHba1cValue] = useState(profile.lastHba1cValue ? String(profile.lastHba1cValue) : '');
  const [lastHba1cDate, setLastHba1cDate] = useState(profile.lastHba1cDate || '');
  const [targetMin, setTargetMin] = useState(String(profile.targetMin || 70));
  const [targetMax, setTargetMax] = useState(String(profile.targetMax || 140));
  const [doctorName, setDoctorName] = useState(profile.doctorName || '');
  const [doctorEmail, setDoctorEmail] = useState(profile.doctorEmail || '');
  const [insulinTherapy, setInsulinTherapy] = useState(profile.insulinTherapy || '');

  const openEditModal = () => {
    setName(profile.name);
    setDiabetesType(profile.diabetesType);
    setDiagnosisYear(profile.diagnosisYear || '');
    setLastHba1cValue(profile.lastHba1cValue ? String(profile.lastHba1cValue) : '');
    setLastHba1cDate(profile.lastHba1cDate || '');
    setTargetMin(String(profile.targetMin || 70));
    setTargetMax(String(profile.targetMax || 140));
    setDoctorName(profile.doctorName || '');
    setDoctorEmail(profile.doctorEmail || '');
    setInsulinTherapy(profile.insulinTherapy || '');
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = () => {
    const parsedHba1c = parseFloat(lastHba1cValue.replace(',', '.'));
    const parsedMin = parseInt(targetMin, 10) || 70;
    const parsedMax = parseInt(targetMax, 10) || 140;

    updateProfile({
      name: name.trim() || 'Usuário',
      diabetesType,
      diagnosisYear: diagnosisYear.trim(),
      lastHba1cValue: isNaN(parsedHba1c) ? undefined : parsedHba1c,
      lastHba1cDate: lastHba1cDate.trim() || undefined,
      targetMin: parsedMin,
      targetMax: parsedMax,
      doctorName: doctorName.trim() || undefined,
      doctorEmail: doctorEmail.trim() || undefined,
      insulinTherapy: insulinTherapy.trim() || undefined,
    });

    setIsEditModalOpen(false);

    const msg = 'Informações do perfil atualizadas com sucesso!';
    if (Platform.OS === 'web') alert(msg);
    else Alert.alert('Sucesso', msg);
  };

  // Status de HbA1c
  const getHba1cStatus = (val?: number) => {
    if (!val) return { label: 'Não informado', color: theme.textSecondary };
    if (val < 7.0) return { label: 'Excelente (Meta < 7%)', color: '#10b981' };
    if (val <= 8.0) return { label: 'Atenção (7% - 8%)', color: '#f59e0b' };
    return { label: 'Elevado (> 8%)', color: '#ef4444' };
  };

  const hba1cStatus = getHba1cStatus(profile.lastHba1cValue);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View style={styles.header}>
            <View>
              <ThemedText type="small" themeColor="textSecondary">
                Minha Conta &amp; Saúde
              </ThemedText>
              <ThemedText type="title" style={styles.appTitle}>
                Meu Perfil
              </ThemedText>
            </View>

            <TouchableOpacity style={styles.editHeaderBtn} onPress={openEditModal}>
              <ThemedText type="smallBold" style={{ color: '#3b82f6' }}>
                ✏️ Editar
              </ThemedText>
            </TouchableOpacity>
          </View>

          {/* Banner do Usuário */}
          <ThemedView type="backgroundElement" style={styles.userBanner}>
            <View style={styles.avatarCircle}>
              <ThemedText style={styles.avatarText}>
                {profile.name.charAt(0).toUpperCase()}
              </ThemedText>
            </View>

            <View style={styles.userInfo}>
              <ThemedText type="subtitle" style={styles.userName}>
                {profile.name}
              </ThemedText>
              <View style={styles.userTags}>
                <View style={styles.typeTag}>
                  <ThemedText type="smallBold" style={{ color: '#3b82f6', fontSize: 12 }}>
                    Diabetes {profile.diabetesType}
                  </ThemedText>
                </View>
                {profile.diagnosisYear ? (
                  <View style={styles.yearTag}>
                    <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 12 }}>
                      Desde {profile.diagnosisYear}
                    </ThemedText>
                  </View>
                ) : null}
              </View>
            </View>
          </ThemedView>

          {/* Card Destaque: Hemoglobina Glicada (HbA1c) */}
          <ThemedView type="backgroundElement" style={styles.hba1cCard}>
            <View style={styles.hba1cHeader}>
              <View>
                <ThemedText type="smallBold" style={styles.sectionLabel}>
                  ÚLTIMO EXAME LABORATORIAL
                </ThemedText>
                <ThemedText type="defaultSemiBold" style={{ fontSize: 18, marginTop: 2 }}>
                  Hemoglobina Glicada (HbA1c)
                </ThemedText>
              </View>
              {/* <TouchableOpacity onPress={openEditModal} style={styles.updateBadge}>
                <ThemedText type="smallBold" style={{ color: '#3b82f6', fontSize: 12 }}>
                  Atualizar
                </ThemedText>
              </TouchableOpacity> */}
            </View>

            <View style={styles.hba1cBody}>
              <View style={styles.hba1cValueContainer}>
                <ThemedText
                  type="title"
                  style={[styles.hba1cNumber, { color: hba1cStatus.color }]}>
                  {profile.lastHba1cValue ? `${profile.lastHba1cValue}%` : '--'}
                </ThemedText>
                <View style={[styles.hba1cStatusPill, { backgroundColor: `${hba1cStatus.color}20` }]}>
                  <ThemedText type="smallBold" style={{ color: hba1cStatus.color, fontSize: 12 }}>
                    {hba1cStatus.label}
                  </ThemedText>
                </View>
              </View>

              <ThemedText type="small" themeColor="textSecondary" style={styles.hba1cDate}>
                {profile.lastHba1cDate
                  ? `📅 Realizado em: ${profile.lastHba1cDate}`
                  : 'Nenhuma data de exame informada'}
              </ThemedText>

              <ThemedText type="small" themeColor="textSecondary" style={styles.hba1cExplanation}>
                💡 A Hemoglobina Glicada reflete a média das suas glicemias nos últimos 2 a 3 meses. A Sociedade Brasileira de Diabetes (SBD) recomenda valores abaixo de 7,0% para a maioria dos adultos.
              </ThemedText>
            </View>
          </ThemedView>

          {/* Atalho para o Guia Educacional */}
          <TouchableOpacity
            style={styles.guideBannerBtn}
            activeOpacity={0.85}
            onPress={() => router.push('/guide')}>
            <View style={styles.guideBannerContent}>
              <ThemedText style={styles.guideIcon}>📘</ThemedText>
              <View style={styles.guideText}>
                <ThemedText type="defaultSemiBold" style={{ color: '#ffffff', fontSize: 16 }}>
                  Guia: &quot;Me tornei diabético tipo 1, e agora?&quot;
                </ThemedText>
                <ThemedText type="small" style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>
                  Entenda a doença, primeiros passos, contagem de carbs e como viver bem.
                </ThemedText>
              </View>
              <ThemedText style={{ color: '#ffffff', fontSize: 20 }}>➔</ThemedText>
            </View>
          </TouchableOpacity>

          {/* Metas e Tratamento */}
          <ThemedView type="backgroundElement" style={styles.sectionCard}>
            <ThemedText type="smallBold" style={styles.sectionLabel}>
              METAS GLICÊMICAS &amp; TRATAMENTO
            </ThemedText>

            <View style={styles.infoRow}>
              <ThemedText type="small" themeColor="textSecondary">Faixa Alvo Glicêmica</ThemedText>
              <ThemedText type="defaultSemiBold" style={{ color: '#10b981' }}>
                {profile.targetMin} - {profile.targetMax} mg/dL
              </ThemedText>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <ThemedText type="small" themeColor="textSecondary">Esquema de Insulina</ThemedText>
              <ThemedText type="defaultSemiBold" style={{ flex: 1, textAlign: 'right' }}>
                {profile.insulinTherapy || 'Não informado'}
              </ThemedText>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <ThemedText type="small" themeColor="textSecondary">Total de Medições no App</ThemedText>
              <ThemedText type="defaultSemiBold">
                {records.length} registros
              </ThemedText>
            </View>
          </ThemedView>

          {/* Contato Médico */}
          <ThemedView type="backgroundElement" style={styles.sectionCard}>
            <ThemedText type="smallBold" style={styles.sectionLabel}>
              PROFISSIONAL DE SAÚDE
            </ThemedText>

            <View style={styles.infoRow}>
              <ThemedText type="small" themeColor="textSecondary">Médico / Equipe</ThemedText>
              <ThemedText type="defaultSemiBold">
                {profile.doctorName || 'Não cadastrado'}
              </ThemedText>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <ThemedText type="small" themeColor="textSecondary">E-mail para Relatórios</ThemedText>
              <ThemedText type="defaultSemiBold" style={{ color: '#3b82f6' }}>
                {profile.doctorEmail || 'Não cadastrado'}
              </ThemedText>
            </View>
          </ThemedView>
        </ScrollView>

        {/* Modal de Edição de Perfil */}
        <Modal
          visible={isEditModalOpen}
          transparent
          animationType="slide"
          onRequestClose={() => setIsEditModalOpen(false)}>
          <View style={styles.modalOverlay}>
            <ThemedView type="backgroundElement" style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <ThemedText type="subtitle" style={{ fontSize: 20 }}>
                  Editar Perfil de Saúde
                </ThemedText>
                <TouchableOpacity onPress={() => setIsEditModalOpen(false)}>
                  <ThemedText type="defaultSemiBold" themeColor="textSecondary">✕</ThemedText>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.formGroup}>
                  <ThemedText type="smallBold" style={styles.formLabel}>Nome Completo</ThemedText>
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Seu nome"
                    placeholderTextColor={theme.textSecondary}
                    style={[styles.input, { backgroundColor: theme.background, color: theme.text }]}
                  />
                </View>

                {/* Tipo de Diabetes */}
                <View style={styles.formGroup}>
                  <ThemedText type="smallBold" style={styles.formLabel}>Tipo de Diabetes</ThemedText>
                  <View style={styles.typesRow}>
                    {DIABETES_TYPES.map((t) => (
                      <TouchableOpacity
                        key={t}
                        onPress={() => setDiabetesType(t)}
                        style={[
                          styles.typePill,
                          {
                            backgroundColor: diabetesType === t ? '#3b82f6' : theme.background,
                            borderColor: diabetesType === t ? '#3b82f6' : 'rgba(150,150,150,0.2)',
                          },
                        ]}>
                        <ThemedText
                          type="smallBold"
                          style={{ color: diabetesType === t ? '#ffffff' : theme.text, fontSize: 12 }}>
                          {t}
                        </ThemedText>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Ano de Diagnóstico */}
                <View style={styles.formGroup}>
                  <ThemedText type="smallBold" style={styles.formLabel}>Ano do Diagnóstico</ThemedText>
                  <TextInput
                    value={diagnosisYear}
                    onChangeText={setDiagnosisYear}
                    placeholder="Ex: 2022"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="numeric"
                    maxLength={4}
                    style={[styles.input, { backgroundColor: theme.background, color: theme.text }]}
                  />
                </View>

                {/* Hemoglobina Glicada */}
                <View style={styles.formGroup}>
                  <ThemedText type="smallBold" style={styles.formLabel}>
                    Último Valor de HbA1c (%)
                  </ThemedText>
                  <TextInput
                    value={lastHba1cValue}
                    onChangeText={setLastHba1cValue}
                    placeholder="Ex: 6.8"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="numeric"
                    style={[styles.input, { backgroundColor: theme.background, color: theme.text }]}
                  />
                </View>

                {/* Data da HbA1c */}
                <View style={styles.formGroup}>
                  <ThemedText type="smallBold" style={styles.formLabel}>
                    Data do Exame (Ex: 15/03/2024 ou Março 2024)
                  </ThemedText>
                  <TextInput
                    value={lastHba1cDate}
                    onChangeText={setLastHba1cDate}
                    placeholder="Ex: 15/03/2024"
                    placeholderTextColor={theme.textSecondary}
                    style={[styles.input, { backgroundColor: theme.background, color: theme.text }]}
                  />
                </View>

                {/* Metas Mínima e Máxima */}
                <View style={styles.formRow}>
                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <ThemedText type="smallBold" style={styles.formLabel}>Meta Mín. (mg/dL)</ThemedText>
                    <TextInput
                      value={targetMin}
                      onChangeText={setTargetMin}
                      keyboardType="numeric"
                      style={[styles.input, { backgroundColor: theme.background, color: theme.text }]}
                    />
                  </View>

                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <ThemedText type="smallBold" style={styles.formLabel}>Meta Máx. (mg/dL)</ThemedText>
                    <TextInput
                      value={targetMax}
                      onChangeText={setTargetMax}
                      keyboardType="numeric"
                      style={[styles.input, { backgroundColor: theme.background, color: theme.text }]}
                    />
                  </View>
                </View>

                {/* Nome do Médico */}
                <View style={styles.formGroup}>
                  <ThemedText type="smallBold" style={styles.formLabel}>Nome do Médico / Nutricionista</ThemedText>
                  <TextInput
                    value={doctorName}
                    onChangeText={setDoctorName}
                    placeholder="Ex: Dr. Lucas Ribeiro"
                    placeholderTextColor={theme.textSecondary}
                    style={[styles.input, { backgroundColor: theme.background, color: theme.text }]}
                  />
                </View>

                {/* E-mail do Médico */}
                <View style={styles.formGroup}>
                  <ThemedText type="smallBold" style={styles.formLabel}>E-mail do Médico (para relatórios)</ThemedText>
                  <TextInput
                    value={doctorEmail}
                    onChangeText={setDoctorEmail}
                    placeholder="medico@clinica.com"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={[styles.input, { backgroundColor: theme.background, color: theme.text }]}
                  />
                </View>

                {/* Terapia de Insulina */}
                <View style={styles.formGroup}>
                  <ThemedText type="smallBold" style={styles.formLabel}>Esquema de Insulina / Medicação</ThemedText>
                  <TextInput
                    value={insulinTherapy}
                    onChangeText={setInsulinTherapy}
                    placeholder="Ex: Basal (Tresiba) + Ultra-rápida (NovoRapid)"
                    placeholderTextColor={theme.textSecondary}
                    style={[styles.input, { backgroundColor: theme.background, color: theme.text }]}
                  />
                </View>
              </ScrollView>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  onPress={() => setIsEditModalOpen(false)}
                  style={[styles.modalCancelBtn, { borderColor: 'rgba(150,150,150,0.3)' }]}>
                  <ThemedText type="defaultSemiBold" themeColor="textSecondary">Cancelar</ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSaveProfile}
                  style={styles.modalSaveBtn}>
                  <ThemedText type="defaultSemiBold" style={{ color: '#ffffff' }}>
                    Salvar Alterações
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </ThemedView>
          </View>
        </Modal>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: BottomTabInset + Spacing.six,
    gap: Spacing.four,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.one,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: '800',
  },
  editHeaderBtn: {
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  userBanner: {
    borderRadius: 20,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: '800',
  },
  userInfo: {
    flex: 1,
    gap: 4,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
  },
  userTags: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  typeTag: {
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  yearTag: {
    backgroundColor: 'rgba(150, 150, 150, 0.12)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  hba1cCard: {
    borderRadius: 20,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  hba1cHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sectionLabel: {
    fontSize: 11,
    letterSpacing: 0.5,
    opacity: 0.7,
  },
  updateBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  hba1cBody: {
    gap: 6,
  },
  hba1cValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginVertical: 2,
  },
  hba1cNumber: {
    fontSize: 38,
    lineHeight: 42,
    fontWeight: '900',
  },
  hba1cStatusPill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  hba1cDate: {
    fontSize: 13,
    marginTop: 2,
  },
  hba1cExplanation: {
    fontSize: 12,
    marginTop: 6,
    lineHeight: 18,
  },
  guideBannerBtn: {
    backgroundColor: '#3b82f6',
    borderRadius: 20,
    padding: Spacing.four,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  guideBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  guideIcon: {
    fontSize: 32,
  },
  guideText: {
    flex: 1,
    gap: 2,
  },
  sectionCard: {
    borderRadius: 20,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(150, 150, 150, 0.12)',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: Spacing.four,
    maxHeight: '90%',
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.three,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalScroll: {
    maxHeight: 420,
  },
  formGroup: {
    gap: 6,
    marginBottom: Spacing.three,
  },
  formRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  formLabel: {
    fontSize: 13,
  },
  input: {
    height: 46,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(150, 150, 150, 0.2)',
    fontSize: 14,
  },
  typesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  typePill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  modalCancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSaveBtn: {
    flex: 2,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
