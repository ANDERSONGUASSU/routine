# Rotina

App pessoal Android de rotina, tarefas e bloqueio inteligente de apps.
Offline, single-user, sem backend, sem telemetria.

> Estado: **Fase 0 (planejamento e spike)**. O app ainda não foi scaffoldado.
> Plano completo em [`PLAN.md`](PLAN.md); requisitos em [`project.md`](project.md).

## Stack

React Native bare + TypeScript strict + Hermes/New Architecture · Kotlin
(TurboModule, AccessibilityService, overlay) · SQLite (`op-sqlite`) · Zustand ·
Notifee · Maestro.

## Como o bloqueio funciona

- `AccessibilityService` detecta o app em foreground.
- O snapshot de política (gerado pelo JS a partir do relógio) diz se há bloqueio.
- Overlay `TYPE_ACCESSIBILITY_OVERLAY` cobre o app; o estado é reconstruído após
  reboot/morte do processo via `reconcile(now)`.
- Snapshot velho (>24 h) ⇒ **fail-open** + alerta. Nunca travar o celular.

## Engenharia

- [Regras para agentes e humanos](AGENTS.md)
- [Arquitetura](docs/rules/architecture.md) · [Código](docs/rules/coding.md)
- [Testes](docs/rules/testing.md) · [Agentes](docs/rules/agents.md)
- [GitFlow](docs/gitflow.md)
- Limite de **100 linhas por arquivo** validado no CI (`scripts/check-file-size.sh`).

## Pipeline de agentes

```
orchestrator → backend → frontend → test → qa (veto)
```

- `orchestrator` planeja, cria branch, delega e valida gates.
- `backend` cuida de domínio, SQLite e Kotlin.
- `frontend` cuida de telas, componentes e design system.
- `test` escreve testes sem alterar produção.
- `qa` revisa, roda gates e reprova o que não estiver pronto.

Comandos: `/feature <descrição>`, `/review`, `/ship <versão>`.

## Comandos (após scaffold)

```bash
npm install
make hooks      # lefthook: commitlint + limite de linhas
make ci         # size + lint + typecheck + testes
make android    # app no aparelho conectado
make apk        # APK release
make install    # instala via adb
make e2e        # Maestro
```

## Estrutura

```
src/{app,core,domain,data,native,features,ui,lib}
android/        Kotlin nativo
e2e/            fluxos Maestro
docs/           regras, GitFlow, ADRs, spike
```
