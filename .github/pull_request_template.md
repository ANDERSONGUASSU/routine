## O que muda

<!-- Uma frase. Se não couber, o PR está grande demais. -->

## Por quê

<!-- Contexto, issue ou decisão do PLAN.md. -->

## Tipo

- [ ] `feat` — funcionalidade
- [ ] `fix` — correção
- [ ] `refactor` / `perf`
- [ ] `test` / `docs` / `ci`
- [ ] `hotfix` (branch de `main`)

## Checklist

- [ ] Branch no fluxo GitFlow correto (`feature/*` → `develop`; `release/*`/`hotfix/*` → `main`).
- [ ] Arquivos ≤ 100 linhas e funções ≤ 40.
- [ ] Teste cobrindo o comportamento novo.
- [ ] `make ci` (ou gates equivalentes) verde.
- [ ] Sem rede/telemetria/segredo novo.
- [ ] Migração testada (se tocar o schema).
- [ ] Bloqueio validado no aparelho real (se tocar o nativo).
- [ ] `PLAN.md`/ADR atualizado (se a decisão mudou).

## Evidências

<!-- Logs, screenshots, comandos e resultados. -->
