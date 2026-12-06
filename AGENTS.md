# AGENTS.md — Regras do projeto Rotina

Aplicativo pessoal Android de rotina, tarefas e bloqueio inteligente de apps.
Offline, single-user, sem backend remoto. Requisitos: `project.md`. Execução: `PLAN.md`.

## Regras não negociáveis

1. **Arquivo de código ≤ 100 linhas** e **função ≤ 40 linhas**. O CI reprova (`scripts/check-file-size.sh`).
2. **Domínio puro** em `src/domain`: sem React, SQLite, Kotlin, `fetch` ou `Date.now()` direto (use o clock injetado).
3. **Uma única escritora do SQLite:** o JS. Kotlin lê o `PolicySnapshot` e grava apenas auditoria.
4. **Estado deriva do relógio** via `reconcile(now)`. Nunca use timer em memória para rotina ou bloqueio.
5. **Sem rede, sem telemetria, sem analytics.** O app funciona em modo avião.
6. **GitFlow:** nada de commit direto em `main`/`develop`; sempre `feature/*` + PR.
7. **Conventional Commits** e PR pequeno, com uma responsabilidade.
8. **Sem teste, sem merge:** comportamento novo exige teste; gates do CI verdes.
9. **Nunca bloquear** launcher, SystemUI, discador/emergência, Configurações, teclado, instalador ou o próprio app.
10. **Fail-open:** snapshot inválido/velho (>24 h) libera os apps e alerta; nunca travar o celular.

## Economia de cota

- Modelo único: **Big Pickle**. Siga `docs/rules/economy.md`.
- Uma tarefa por sessão, pipeline mínimo, leitura cirúrgica com `rg`/`glob`, testes
  direcionados e parada no primeiro loop.
- A cota free é por requisição, não por token. Monitore com `make usage`.

## Stack

React Native bare + TypeScript strict + Hermes/New Architecture · Kotlin (TurboModule,
AccessibilityService, overlay) · SQLite (`op-sqlite`) · Zustand · NotifyKit (fork do Notifee) · Maestro.

## Mapa do repositório

```
src/app/        bootstrap, navegação, providers (composition root)
src/core/       clock, ids, result, erros, eventos
src/domain/     motores puros (recurrence, routine-state, policy, stats)
src/data/       sqlite, migrações, repositórios
src/native/     spec do TurboModule + wrapper tipado
src/features/   dashboard, routines, tasks, lists, stats, settings, blocking
src/ui/         tokens e primitivas visuais
src/lib/        datas, rrule, logger
android/        Kotlin: policy, blocking, schedule, notifications, watchdog, bridge
e2e/            fluxos Maestro
docs/           regras, GitFlow, ADRs, spike
```

## Fluxo de trabalho

- O orquestrador delega `backend → frontend → test → qa` em mudança transversal; tarefa
  pequena usa pipeline mínimo (`docs/rules/agents.md` e `docs/rules/economy.md`).
- Branch: `feature/<slug>` a partir de `develop`; PR para `develop`.
- Release: `release/X.Y.Z` → `main` (tag) + back-merge em `develop`.
- Hotfix: `hotfix/X.Y.Z` → `main` (tag) + back-merge em `develop`.
- Detalhes: `docs/gitflow.md` e `docs/rules/*.md`.

## Comandos (após o scaffold)

```bash
make hooks      # instala lefthook (commitlint + limite de linhas)
make ci         # size + lint + typecheck + testes
make usage      # consumo local do OpenCode (tokens/steps)
make android    # app no aparelho conectado
make apk        # APK release
make install    # instala o APK release via adb
make e2e        # Maestro
```

## Definição de pronto

- Arquivos ≤ 100 linhas, funções ≤ 40, sem `any` em `domain/` e `data/`.
- `npm run lint`, `npm run typecheck`, testes e `make size` verdes.
- Teste cobrindo o comportamento + migração testada quando aplicável.
- Bloqueio validado no aparelho real (quando a mudança tocar o motor nativo).
- `PLAN.md`/ADR atualizado se a decisão mudou. PR no fluxo GitFlow correto.
