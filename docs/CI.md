# Integração Contínua (CI) — Glicare+

Pipeline: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) · plataforma: **GitHub Actions**

## Gatilhos

- `push` em `main` e `develop`
- `pull_request` para `main` e `develop`
- `concurrency`: uma nova execução cancela a anterior da mesma branch (economiza tempo)

## Etapas

```mermaid
flowchart LR
  A[Checkout] --> B[Setup Node 20 + cache npm]
  B --> C[npm ci]
  C --> D[Lint - ESLint]
  D --> E[Typecheck - tsc]
  E --> F[Testes + cobertura - Jest]
  F --> G[Upload cobertura]
  F --> H[Job build: expo export web]
  H --> I[Upload build]
```

| Job | Etapa | Comando | Falha se… |
|---|---|---|---|
| `quality` | Instalação reprodutível | `npm ci` | lockfile divergente do `package.json` |
| `quality` | Lint | `npm run lint` | houver **erro** de ESLint (warnings não bloqueiam) |
| `quality` | Typecheck | `npm run typecheck` | houver erro de tipos TypeScript |
| `quality` | Testes automatizados | `npm run test:ci` (`jest --ci --coverage`) | qualquer teste falhar |
| `quality` | Artefato | `upload-artifact` | — (publica `coverage/`) |
| `build` (`needs: quality`) | Build | `npx expo export --platform web` | o app não compilar/empacotar |
| `build` | Artefato | `upload-artifact` | — (publica `dist/`) |

O job `build` só executa se `quality` passar (**fail fast**): não se gasta build em código que já falhou nos testes.

## Integração dos testes ao pipeline

Os testes (`src/__tests__`) rodam na etapa `Testes automatizados + cobertura`. Como o `npm run test:ci` retorna código ≠ 0 em caso de falha, o GitHub marca o commit/PR como ❌ e o merge pode ser bloqueado via *branch protection* (Settings → Branches → *Require status checks* → `Lint, Typecheck e Testes`).

## Como demonstrar

1. Reproduzir localmente o que o CI executa:
   ```bash
   npm ci && npm run lint && npm run typecheck && npm run test:ci
   ```
2. Abrir a aba **Actions** do repositório e mostrar uma execução verde.
3. (Demo de valor) Quebrar de propósito uma regra — por ex. trocar `value < 70` por `value <= 70` em `getGlucoseStatus` — fazer push numa branch/PR e mostrar o teste CT-02 falhando e o PR ❌. Depois reverter.

## Observações técnicas

- `.npmrc` com `legacy-peer-deps=true`: o `jest-expo@57` exige `@react-native/jest-preset@^0.86.3`, enquanto o `react-native@0.86.2` declara `0.86.2`. Os `peerOptional` conflitam e o `npm ci` falharia sem essa flag.
- Cache de dependências via `actions/setup-node` (`cache: npm`).
- Evoluções possíveis: matriz de versões do Node, build nativo com EAS Build, deploy automático do web export, `npm audit` / Dependabot, limiar mínimo de cobertura (`coverageThreshold`).
