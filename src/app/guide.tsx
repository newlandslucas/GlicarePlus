import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface GuideSection {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  content: string[];
  tips?: string[];
  alert?: string;
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'intro',
    icon: '💡',
    title: '1. O que é o Diabetes Tipo 1?',
    subtitle: 'Entendendo o que está acontecendo no seu corpo',
    content: [
      'O Diabetes Tipo 1 (DM1) é uma condição autoimune. Isso significa que o próprio sistema imunológico atacou por engano as células beta do pâncreas, responsáveis por produzir insulina.',
      'A insulina é a chave que abre as células do corpo para a glicose (energia dos alimentos) entrar. Sem ela, a glicose acumula no sangue.',
      'Importante: Você não causou isso por comer doces ou por falta de exercícios. É uma resposta autoimune que pode surgir em qualquer idade.',
    ],
    tips: [
      'Você pode ter uma vida 100% normal, praticar esportes e realizar seus sonhos.',
      'A insulina diária substitui o que o pâncreas parou de produzir.',
    ],
  },
  {
    id: 'first_steps',
    icon: '🚀',
    title: '2. Primeiros Passos: O que fazer agora?',
    subtitle: 'O kit inicial de sobrevivência e rotina',
    content: [
      'Passo 1: Acompanhamento com Endocrinologista e Nutricionista especializado em contagem de carboidratos.',
      'Passo 2: Monitoramento glicêmico. Medir a glicemia antes das refeições, 2 horas após comer e antes de dormir.',
      'Passo 3: Aprender a armazenar as insulinas (geladeira entre 2°C a 8°C para lacradas; caneta em uso em temperatura ambiente protegida de calor extremo).',
      'Passo 4: Ter sempre uma fonte rápida de carboidratos com você (sachês de glicose, balas ou suco).',
    ],
  },
  {
    id: 'insulin_types',
    icon: '💉',
    title: '3. As duas insulinas essenciais',
    subtitle: 'Basal (longa duração) e Bolus (rápida para refeição)',
    content: [
      'Insulina Basal (Lenta / Longa Ação): Age 24 horas mantendo o organismo estável mesmo em jejum ou dormindo (Ex: Glargina, Degludeca, NPH).',
      'Insulina Bolus (Rápida / Ultra-rápida): Aplicada antes das refeições para cobrir os carboidratos que você vai ingerir e para corrigir glicemias altas (Ex: Lispro, Aspart, Glulisina).',
    ],
    tips: [
      'Nunca misture os horários da basal com a rápida sem indicação médica.',
      'Faça rodízio dos locais de aplicação (abdômen, coxas, braços, glúteos) para evitar lipohipertrofia.',
    ],
  },
  {
    id: 'hypo_rule',
    icon: '⚠️',
    title: '4. Hipoglicemia e a Regra dos 15g',
    subtitle: 'Como agir rápido se a glicemia cair abaixo de 70 mg/dL',
    content: [
      'Sintomas comuns: tremor, suor frio, tontura, visão turva, fraqueza e fome repentina.',
      'Regra dos 15-15 (Padrão de Emergência):',
      '1. Consumir 15g de carboidrato simples e rápido (150ml de refrigerante comum / suco de fruta, ou 1 colher de sopa de açúcar na água, ou 3 a 4 balas).',
      '2. Aguardar 15 minutos em repouso.',
      '3. Medir a glicemia novamente. Se continuar abaixo de 70 mg/dL, repetir o processo.',
    ],
    alert: 'Evite chocolates ou alimentos gordurosos para corrigir hipo, pois a gordura atrasa a absorção do açúcar!',
  },
  {
    id: 'carbs_count',
    icon: '🥗',
    title: '5. Contagem de Carboidratos & Alimentação',
    subtitle: 'Você pode comer de tudo, sabendo calcular',
    content: [
      'O carboidrato é o nutriente que se transforma 100% em glicose no sangue (em 15 min a 2 horas).',
      'Com a contagem de carboidratos, você aprende a aplicar a dose exata de insulina rápida proporcionalmente ao que vai comer (relação insulina/carboidrato).',
      'Você encontra a tabela de consulta rápida de alimentos na aba "Carboidratos" deste app!',
    ],
    tips: [
      'Priorize alimentos com fibras (baixo e médio índice glicêmico) para evitar picos rápidos.',
      'Proteínas e gorduras também influenciam em refeições muito ricas ou tardias.',
    ],
  },
  {
    id: 'emotions',
    icon: '❤️',
    title: '6. Saúde Mental e Apoio',
    subtitle: 'Sentir medo ou frustração no começo é natural',
    content: [
      'O diagnóstico traz uma carga emocional e muitas informações novas ao mesmo tempo. Dê tempo a você mesmo.',
      'Não existe "glicemia boa" ou "glicemia ruim" como julgamento moral — glicemia é apenas um número informativo para tomada de decisão.',
      'Participe de comunidades de diabéticos tipo 1 e busque apoio psicológico se sentir sobrecarga.',
    ],
    tips: [
      'Você é muito mais do que a sua glicemia.',
      'Com o passar das semanas, a contagem e as aplicações se tornam tão automáticas quanto escovar os dentes.',
    ],
  },
];

export default function GuideScreen() {
  const theme = useTheme();
  const [expandedSection, setExpandedSection] = useState<string | null>('intro');

  const toggleSection = (id: string) => {
    setExpandedSection((prev) => (prev === id ? null : id));
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <ThemedText style={{ fontSize: 16 }}>← Voltar</ThemedText>
            </TouchableOpacity>

            <View style={styles.badgeTop}>
              <ThemedText type="smallBold" style={{ color: '#3b82f6', fontSize: 12 }}>
                Educação em Diabetes
              </ThemedText>
            </View>
          </View>

          {/* Hero Header */}
          <ThemedView type="backgroundElement" style={styles.heroCard}>
            <ThemedText style={styles.heroEmoji}>📘</ThemedText>
            <ThemedText type="title" style={styles.heroTitle}>
              Me tornei diabético tipo 1, e agora?
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.heroSubtitle}>
              Um guia acolhedor, prático e baseado em evidências médicas para orientar seus primeiros passos com segurança e tranquilidade.
            </ThemedText>
          </ThemedView>

          {/* Acordeão de Conteúdos */}
          <View style={styles.accordionContainer}>
            {GUIDE_SECTIONS.map((section) => {
              const isExpanded = expandedSection === section.id;

              return (
                <ThemedView
                  key={section.id}
                  type="backgroundElement"
                  style={[
                    styles.sectionItem,
                    isExpanded && { borderColor: '#3b82f6', borderWidth: 1.5 },
                  ]}>
                  {/* Cabeçalho do Tópico */}
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => toggleSection(section.id)}
                    style={styles.sectionHeader}>
                    <ThemedText style={styles.sectionIcon}>{section.icon}</ThemedText>
                    <View style={styles.sectionTitleContainer}>
                      <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
                        {section.title}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        {section.subtitle}
                      </ThemedText>
                    </View>
                    <ThemedText style={[styles.arrowIcon, isExpanded && styles.arrowRotated]}>
                      ▼
                    </ThemedText>
                  </TouchableOpacity>

                  {/* Conteúdo Expandido */}
                  {isExpanded && (
                    <View style={styles.expandedContent}>
                      {section.content.map((p, idx) => (
                        <ThemedText key={idx} type="small" style={styles.paragraph}>
                          • {p}
                        </ThemedText>
                      ))}

                      {/* Caixa de Destaque / Dicas */}
                      {section.tips && (
                        <ThemedView style={[styles.tipsBox, { backgroundColor: theme.background }]}>
                          <ThemedText type="smallBold" style={{ color: '#10b981', marginBottom: 4 }}>
                            ✨ Dicas de Ouro:
                          </ThemedText>
                          {section.tips.map((tip, tIdx) => (
                            <ThemedText key={tIdx} type="small" themeColor="textSecondary" style={styles.tipItem}>
                              ✔ {tip}
                            </ThemedText>
                          ))}
                        </ThemedView>
                      )}

                      {/* Alerta importante */}
                      {section.alert && (
                        <View style={styles.alertBox}>
                          <ThemedText type="smallBold" style={{ color: '#ef4444' }}>
                            ⚠️ ATENÇÃO:
                          </ThemedText>
                          <ThemedText type="small" style={{ color: '#ef4444', marginTop: 2 }}>
                            {section.alert}
                          </ThemedText>
                        </View>
                      )}
                    </View>
                  )}
                </ThemedView>
              );
            })}
          </View>

          {/* Rodapé com Aviso Médico */}
          <ThemedView type="backgroundElement" style={styles.disclaimerCard}>
            <ThemedText type="smallBold" style={{ color: theme.text }}>
              🩺 Lembrete Importante
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: 4, lineHeight: 18 }}>
              Este guia tem caráter puramente educativo e não substitui o aconselhamento do seu endocrinologista, nutricionista ou educador em diabetes. Siga sempre as orientações personalizadas da sua equipe médica.
            </ThemedText>
          </ThemedView>
        </ScrollView>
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
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  badgeTop: {
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  heroCard: {
    borderRadius: 24,
    padding: Spacing.four,
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
  heroEmoji: {
    fontSize: 36,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 30,
  },
  heroSubtitle: {
    lineHeight: 20,
  },
  accordionContainer: {
    gap: Spacing.three,
  },
  sectionItem: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.four,
    gap: Spacing.three,
  },
  sectionIcon: {
    fontSize: 24,
  },
  sectionTitleContainer: {
    flex: 1,
    gap: 2,
  },
  sectionTitle: {
    fontSize: 16,
  },
  arrowIcon: {
    fontSize: 12,
    opacity: 0.5,
    transform: [{ rotate: '0deg' }],
  },
  arrowRotated: {
    transform: [{ rotate: '180deg' }],
  },
  expandedContent: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.two,
  },
  paragraph: {
    lineHeight: 22,
  },
  tipsBox: {
    borderRadius: 14,
    padding: Spacing.three,
    marginTop: Spacing.one,
    gap: 4,
  },
  tipItem: {
    lineHeight: 20,
  },
  alertBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderRadius: 12,
    padding: Spacing.three,
    marginTop: Spacing.one,
    borderLeftWidth: 3,
    borderLeftColor: '#ef4444',
  },
  disclaimerCard: {
    borderRadius: 16,
    padding: Spacing.four,
  },
});
