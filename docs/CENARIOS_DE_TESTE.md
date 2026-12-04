# Documentação dos Cenários de Teste — Glicare+

**Ferramentas:** Jest 29 + `jest-expo` (preset oficial do Expo) + React Native Testing Library
**Execução:** `npm test` (local) · `npm run test:ci` (CI, com cobertura)
**Local dos testes:** [`src/__tests__/`](../src/__tests__)

## 1. Estratégia

| Nível | O que valida | Onde |
|---|---|---|
| Unitário | Regras de negócio puras (classificação glicêmica, rótulos, relatório) | `diabetes-types.test.ts`, `export-service.test.ts`, `mock-data.test.ts` |
| Integração (hook + Provider) | Estado global do app: adicionar/excluir registro, perfil, busca de alimentos | `diabetes-context.test.tsx` |

Dependências externas (`expo-linking`, `Alert`) são **mockadas** para que os testes sejam determinísticos e rápidos (~2 s).

## 2. Cenários de teste

### 2.1 Classificação de glicemia — `getGlucoseStatus` (RF: semáforo de glicemia)

| ID | Cenário | Entrada | Resultado esperado |
|---|---|---|---|
| CT-01 | Hipoglicemia | 40 e 69 mg/dL | `low` |
| CT-02 | Limite inferior do normal | 70 mg/dL | `normal` |
| CT-03 | Limite superior do normal | 99 mg/dL | `normal` |
| CT-04 | Limite inferior de atenção | 100 mg/dL | `elevated` |
| CT-05 | Limite superior de atenção | 139 mg/dL | `elevated` |
| CT-06 | Hiperglicemia | 140 e 400 mg/dL | `high` |

Técnica: **análise de valor limite** (69/70, 99/100, 139/140) — onde os defeitos de `<` vs `<=` costumam aparecer.

### 2.2 Apresentação — rótulos, cores e contexto

| ID | Cenário | Resultado esperado |
|---|---|---|
| CT-A | Rótulo de cada status | Texto em PT-BR com a faixa (ex.: "Hipoglicemia (< 70)") |
| CT-B | Cor de cada status | Hex válido e **distinto** por status (acessibilidade visual) |
| CT-C | Rótulo de contexto de medição | Jejum / Antes da refeição / Pós refeição / Antes de dormir |
| CT-D | Contexto `other` ou ausente | "Geral" |

### 2.3 Relatório para o médico — `generateDoctorReportText` / `exportReportByEmail`

| ID | Cenário | Resultado esperado |
|---|---|---|
| CT-07 | Estatísticas com 4 medições (60, 100, 180, 120) | Total 4, média 115, mín 60, máx 180, 50 % na meta, 1 hipo, 1 hiper |
| CT-08 | Registro com observação e contexto | Texto contém `Obs: …` e o rótulo do contexto; paciente padrão = "Paciente" |
| CT-09 | Ordem de listagem | Mais recente aparece antes do mais antigo |
| CT-10 | Lista vazia | Sem erro; valores zerados (evita divisão por zero) |
| CT-11 | Exportar sem registros | Alerta "Não há registros…" e **nenhum** e-mail aberto |
| CT-12 | Exportar com registros | Abre `mailto:<médico>?subject=…` com assunto codificado |
| CT-13 | App de e-mail indisponível | Alerta de erro amigável (sem crash) |

### 2.4 Dados de exemplo

| ID | Cenário | Resultado esperado |
|---|---|---|
| CT-14 | `generateSampleGlucoseData` | Ordenado do mais recente ao mais antigo |
| CT-15 | Integridade dos dados | IDs únicos; glicemias > 0; carboidratos ≥ 0 |

### 2.5 Estado global — `DiabetesContext`

| ID | Cenário | Resultado esperado |
|---|---|---|
| CT-16 | `useDiabetes` fora do Provider | Lança erro explicativo |
| CT-17 | `addRecord(130, 'after_meal', 'Almoço')` | Lista cresce em 1; novo registro no topo |
| CT-18 | `addRecord(90)` sem contexto | Contexto padrão `fasting` |
| CT-19 | `deleteRecord(id)` | Só o registro informado é removido |
| CT-20 | `updateProfile({ targetMax: 160 })` | Altera só o campo informado (merge) |
| CT-21 | `searchFoods('ARROZ')` | Encontra independente de maiúsculas/minúsculas |
| CT-22 | `searchFoods('', 'Frutas')` e `'Todas'` | Filtra por categoria; "Todas" não filtra |
| CT-23 | `searchFoods('xyz-inexistente')` | Lista vazia |

## 3. Resultados (última execução)

```
Test Suites: 4 passed, 4 total
Tests:       30 passed, 30 total

File                   | % Stmts | % Branch | % Funcs | % Lines
All files              |   98.37 |    96.29 |     100 |     100
 diabetes-context.tsx  |     100 |      100 |     100 |     100
 export-service.ts     |   96.77 |    91.66 |     100 |     100
 diabetes.ts           |     100 |      100 |     100 |     100
 mock-data.ts          |     100 |      100 |     100 |     100
```

> A cobertura mede a camada de **regras de negócio e estado** (`types`, `services`, `context`, `constants/mock-data`). Telas (`src/app`) e componentes visuais não entram na métrica; são o próximo passo (ver §5).

## 4. Contribuição dos testes para a qualidade

- **Segurança do paciente:** os limites 70/100/140 mg/dL definem alertas de saúde; um erro de `<`/`<=` classificaria mal uma hipoglicemia. CT-01 a CT-06 travam esse comportamento.
- **Confiabilidade do relatório médico:** cálculos de média e tempo na meta têm teste com valores conhecidos (CT-07) e tratamento de lista vazia (CT-10).
- **Prevenção de regressão:** como rodam no CI a cada push/PR, nenhuma alteração quebra regra existente sem ser notada.
- **Documentação viva:** cada teste descreve uma regra de negócio.
- **Refatoração segura:** o estado global pode ser alterado com a rede de proteção do `DiabetesContext`.

## 5. Limitações e evolução

- Sem testes de UI/E2E das telas (candidatos: `@testing-library/react-native` nas telas, Maestro/Detox para E2E).
- `export-service.ts` linhas 72 e 92: ramos `Platform.OS === 'web'` não cobertos.
- Sem persistência: os dados vivem em memória (`useState`), então não há testes de armazenamento.
