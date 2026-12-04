# Observabilidade aplicada ao Glicare+

> Observabilidade **não está implementada** no app (não é obrigatório). Este documento mostra como seria aplicada, com exemplos concretos baseados no código atual.

## 1. Conceito e importância

**Observabilidade** é a capacidade de entender o estado interno de um sistema a partir dos dados que ele emite (métricas, logs e traces). Monitoramento responde *"o sistema está com problema?"*; observabilidade responde *"por que está com problema?"*, inclusive para falhas que ninguém previu.

Para o Glicare+ ela importa porque:
- É um app de **saúde**: falha silenciosa (ex.: relatório com média errada, registro que não salva) pode levar a decisões clínicas erradas.
- O app roda em **dispositivos que não controlamos** (iOS, Android, web). Sem telemetria, só descobrimos o problema quando o usuário reclama, se reclamar.
- Hoje os dados vivem só em memória (`useState` em [`diabetes-context.tsx`](../src/context/diabetes-context.tsx)): se o app fechar, perde-se tudo, e não há como saber que isso aconteceu.

## 2. Os três pilares

### 2.1 Métricas (números agregados no tempo — "o que está acontecendo?")

| Métrica | Tipo | Onde nasce no código | Por que importa |
|---|---|---|---|
| `glicare_glucose_records_added_total{context}` | Counter | `addRecord` | Uso real da função principal |
| `glicare_glucose_records_deleted_total` | Counter | `deleteRecord` | Muitos deletes após adds sugerem UX ruim/erro de digitação |
| `glicare_glucose_status_total{status=low\|normal\|elevated\|high}` | Counter | `getGlucoseStatus` | Perfil clínico agregado e anônimo; pico de `low` pode indicar bug de classificação |
| `glicare_report_export_total{result=success\|empty\|error}` | Counter | `exportReportByEmail` | Taxa de sucesso do relatório ao médico |
| `glicare_report_generation_seconds` | Histogram | `generateDoctorReportText` | Latência com 90 dias de dados |
| `glicare_food_search_seconds` | Histogram | `searchFoods` | Responsividade da busca de carboidratos |
| `glicare_app_start_seconds` | Histogram | splash → primeira tela | Experiência de abertura |
| `glicare_app_crash_total{platform}` | Counter | error boundary | Estabilidade por plataforma |
| `glicare_active_users_daily` | Gauge | sessão | Engajamento |

**SLOs sugeridos:** ≥ 99 % das exportações de relatório concluem sem erro; p95 da busca de alimentos < 200 ms; crash-free sessions ≥ 99,5 %.

### 2.2 Logs (eventos discretos com contexto — "o que aconteceu?")

Logs **estruturados (JSON)**, sem dados pessoais de saúde em texto claro (LGPD): registrar *eventos e faixas*, não o valor bruto ligado a uma identidade.

```json
{"ts":"2026-12-04T21:58:58Z","level":"INFO","event":"glucose_record_added","context":"after_meal","status":"high","platform":"ios","app_version":"1.0.0","session_id":"a1b2"}
{"ts":"2026-12-04T22:01:10Z","level":"WARN","event":"report_export_empty","platform":"android","session_id":"a1b2"}
{"ts":"2026-12-04T22:01:40Z","level":"ERROR","event":"report_export_failed","error":"mailto_unavailable","platform":"android","session_id":"a1b2"}
```

| Nível | Exemplos no Glicare+ |
|---|---|
| ERROR | falha ao abrir o e-mail (`catch` em `exportReportByEmail`); exceção de `useDiabetes` fora do Provider |
| WARN | tentativa de exportar sem registros; valor de glicemia fora de faixa plausível (ex.: < 20 ou > 600) |
| INFO | registro adicionado/removido; perfil atualizado; relatório gerado |
| DEBUG | filtro e quantidade de resultados da busca de alimentos |

**Não registrar:** nome, e-mail do médico, valores de glicemia associados a identificador, notas livres.

### 2.3 Traces (caminho de uma operação ponta a ponta — "onde está o gargalo?")

Exemplo: **exportar relatório para o médico**.

```
trace: export_report (1 trace, 4 spans)
├─ ui.tap_export_button            (   2 ms)
├─ report.generate_text            (  18 ms)  atributos: records=21, days_range=90
│   ├─ stats.compute               (   3 ms)
│   └─ format.detailed_listing     (  14 ms)
├─ linking.can_open_url            (  25 ms)
└─ linking.open_url                ( 410 ms)  ← status=ERROR "mailto_unavailable"
```

O trace mostra imediatamente que o gargalo/falha está em `linking.open_url` e não na geração do texto. Se o app evoluir para ter **backend/sincronização na nuvem**, o `trace_id` é propagado no cabeçalho `traceparent` e liga o clique no app à requisição na API e ao banco.

Outro trace útil: **registrar glicemia** (`ui.submit` → `validate` → `classify_status` → `state.update` → `persist`).

## 3. Telemetria: identificar e antecipar falhas

- **Identificar:** alertas disparam quando o SLO é violado (ex.: `report_export_total{result="error"}` > 5 % em 15 min).
- **Antecipar (sinais precoces):**
  - p95 de `report_generation_seconds` subindo conforme o histórico cresce → antecipa lentidão antes de travar a UI;
  - aumento de `glucose_status{status="low"}` logo após uma nova versão → possível regressão na classificação (o que os testes CT-01…CT-06 protegem);
  - queda de `app_start_seconds` p50 em um modelo de aparelho específico → incompatibilidade;
  - crescimento de memória por sessão → vazamento antes de virar crash.
- **Correlacionar:** `session_id`/`trace_id` ligam log, métrica e trace do mesmo problema.

## 4. Contribuição para a melhoria contínua

Ciclo: **medir → alertar → diagnosticar → corrigir → verificar**.
1. A telemetria mostra uso real (ex.: 70 % dos registros usam contexto "jejum") → priorizar UX.
2. Um incidente vira **novo cenário de teste** no CI (ex.: bug de exportação → CT novo), fechando o laço com a etapa de testes.
3. Dados de release (versão em cada métrica) permitem comparar versões e fazer *rollback* informado.
4. Dashboards alimentam retrospectivas e decisões de roadmap.

## 5. Ferramentas

| Ferramenta | Papel | Como seria usada no Glicare+ |
|---|---|---|
| **OpenTelemetry** | Padrão aberto e SDK/Collector para **gerar e exportar** métricas, logs e traces | Instrumentar `addRecord`, `exportReportByEmail`, `searchFoods` com spans e contadores; exportar via OTLP para o Collector. Independe de fornecedor |
| **Prometheus** | Banco de séries temporais de **métricas** + alertas (PromQL, Alertmanager) | Coletar (scrape) as métricas do Collector/backend; regras de alerta de SLO |
| **Grafana** | **Visualização** e alertas (dashboards) sobre Prometheus, Loki, Tempo, Elastic | Dashboard: registros/dia, distribuição por status, taxa de sucesso do relatório, p95 de latências |
| **Elastic Stack (ELK)** | **Logs**: Elasticsearch (armazena/busca) + Logstash/Beats (ingestão) + Kibana (exploração) | Indexar logs JSON; buscar `event:report_export_failed AND platform:android` |

Arquitetura-alvo:

```mermaid
flowchart LR
  APP[App Glicare+<br/>OpenTelemetry SDK] -- OTLP --> COL[OpenTelemetry Collector]
  COL -- métricas --> PROM[Prometheus]
  COL -- logs --> ELK[Elastic Stack<br/>Elasticsearch + Kibana]
  COL -- traces --> TEMPO[Jaeger / Tempo]
  PROM --> GRAF[Grafana]
  TEMPO --> GRAF
  ELK --> GRAF
  PROM --> AM[Alertmanager<br/>e-mail / Slack]
```

Observação: app mobile não é "raspado" pelo Prometheus (modelo pull). O app envia dados por OTLP (push) a um Collector, que expõe/encaminha ao Prometheus.

### Exemplo conceitual de instrumentação (não implementado)

```ts
import { metrics, trace, SpanStatusCode } from '@opentelemetry/api';

const meter = metrics.getMeter('glicareplus');
const tracer = trace.getTracer('glicareplus');
const exportCounter = meter.createCounter('glicare_report_export_total');

export async function exportReportByEmail(records, options) {
  return tracer.startActiveSpan('export_report', async (span) => {
    span.setAttribute('records.count', records.length);
    try {
      if (records.length === 0) {
        exportCounter.add(1, { result: 'empty' });
        return;
      }
      /* ...gera texto e abre mailto... */
      exportCounter.add(1, { result: 'success' });
    } catch (e) {
      exportCounter.add(1, { result: 'error' });
      span.recordException(e as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
    } finally {
      span.end();
    }
  });
}
```

Exemplo de alerta Prometheus:

```yaml
- alert: ExportacaoRelatorioFalhando
  expr: sum(rate(glicare_report_export_total{result="error"}[15m]))
        / sum(rate(glicare_report_export_total[15m])) > 0.05
  for: 10m
  labels: { severity: warning }
  annotations: { summary: "Mais de 5% das exportações de relatório estão falhando" }
```

## 6. Privacidade (LGPD)

Dados de saúde são **dados pessoais sensíveis**. A telemetria deve ser anônima/pseudonimizada, ter consentimento (opt-in), coletar o mínimo necessário e nunca incluir valores de glicemia associados a um indivíduo identificável.
