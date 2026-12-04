# Glicare+

Aplicativo multiplataforma (iOS, Android e Web) para apoio ao controle do diabetes.

## Funcionalidades

- Registro de glicemia com classificação automática (hipoglicemia, normal, atenção e hiperglicemia)
- Histórico com gráfico e filtros de 7, 30 e 90 dias
- Contagem de carboidratos com base de alimentos (SBD / TACO)
- Perfil do paciente com metas personalizadas
- Guia para recém-diagnosticados
- Relatório estatístico enviado por e-mail ao médico

**Tecnologias:** React Native 0.86, Expo SDK 57, Expo Router, TypeScript

## Como executar

```bash
npm install
npx expo start
```

## Qualidade

| Comando | O que faz |
|---|---|
| `npm test` | Executa os testes automatizados (Jest) |
| `npm run test:ci` | Testes com relatório de cobertura (usado no CI) |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificação de tipos TypeScript |

O pipeline de integração contínua roda lint, typecheck, testes e build a cada push e pull request em `main` e `develop` ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

## Documentação

- [Cenários de teste](docs/CENARIOS_DE_TESTE.md)
- [Integração Contínua (CI)](docs/CI.md)
- [Observabilidade aplicada ao Glicare+](docs/OBSERVABILIDADE.md)
- [Entrega por e-mail (checklist e modelo)](docs/ENTREGA_EMAIL.md)
- Apresentação: `docs/Apresentacao_GlicarePlus_2a_Avaliacao.pptx`
