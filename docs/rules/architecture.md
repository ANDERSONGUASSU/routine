# Arquitetura — monólito modular com vertical slices

## Por que este padrão

O app tem um consumidor, um banco local e uma borda nativa pequena. Monorepo, Nx e
microsserviços não se pagam. O menor overhead que ainda separa responsabilidades é um
**monólito modular**: domínio puro no centro, dados/nativo/UI como adaptadores, features
organizadas verticalmente (tela + hook + repositório daquela funcionalidade).

## Camadas e dependências

```
app ──► features ──► domain
 │         │           ▲
 │         ├──► data ──┘
 │         ├──► ui
 │         └──► lib
 └──────► native (wrapper tipado) ──► Kotlin
```

| De         | Pode importar                         | Proibido                                            |
| ---------- | ------------------------------------- | --------------------------------------------------- |
| `domain`   | `core`                                | React, SQLite, Kotlin, `fetch`, `Date.now()` direto |
| `data`     | `domain`, `core`, `lib`               | React, UI, features                                 |
| `features` | `domain`, `data`, `ui`, `core`, `lib` | outra feature (import direto)                       |
| `ui`       | `core`, `lib`                         | `data`, `domain`, features                          |
| `native`   | `core`, `lib`                         | `features`, `ui`                                    |
| `app`      | tudo                                  | —                                                   |

- Feature só expõe o que está no `index.ts`. Import cruzado é sempre `features/x` (público).
- Se duas features compartilham lógica, ela sobe para `domain/` ou `lib/`, nunca para uma terceira feature.

## Anatomia de uma feature

```
features/tasks/
  screens/TodayTasksScreen.tsx   # composição da tela (≤100 linhas)
  components/TaskRow.tsx         # componente burro/reutilizável
  components/TaskActions.tsx     # ações/ swipe
  hooks/useTodayTasks.ts         # dados + estado derivado
  hooks/useTaskActions.ts        # mutações
  tasks.types.ts                 # tipos da feature
  index.ts                       # API pública (mínima)

data/tasks/
  tasks.repository.ts            # SQLite + interface do repositório
  tasks.mappers.ts               # row ↔ entidade
```

Repositórios e mappers ficam em `data/<feature>`; a feature nunca escreve SQL.

## Domínio

```
domain/
  recurrence/    rrule.ts · materialize.ts · next-occurrence.ts
  routine/       state.ts · reconcile.ts · transfer.ts · carry-over.ts
  policy/        evaluate.ts · blockers.ts · pause.ts
  stats/         streak.ts · completion.ts
  shared/        result.ts · ids.ts · clock.ts
```

Cada arquivo resolve **um** cálculo e recebe `Clock`/dados por parâmetro. Sem singleton,
sem import de React Native, sem efeito colateral.

## Kotlin (borda nativa)

```
android/.../rotina/
  policy/         PolicySnapshot.kt · PolicyEngine.kt · WindowMatcher.kt · PackageMatcher.kt
  blocking/       BlockAccessibilityService.kt · OverlayController.kt · OverlayView.kt
  schedule/       BoundaryScheduler.kt · BoundaryAlarmReceiver.kt · BootReceiver.kt
  notifications/  ReminderScheduler.kt · Channels.kt
  watchdog/       WatchdogService.kt
  bridge/         RoutineModule.kt · RoutinePackage.kt · DTOs
```

Kotlin lê o snapshot e decide; não escreve dados de negócio. O snapshot é gravado pelo JS
de forma atômica (arquivo + `rename`).

## Limite de 100 linhas

O limite é por arquivo de código. Quando passar:

1. Extraia componentes/hooks (UI) ou funções puras (domínio).
2. Separe mappers, validadores e constantes.
3. Divida testes por comportamento em arquivos distintos.
4. Nunca "esprema" linhas removendo legibilidade.

Exceções: gerados (`*.gen.*`, `*.d.ts`), migrations (uma por arquivo, ainda ≤100) e
lockfiles. O script `scripts/check-file-size.sh` ignora `node_modules`, `build`, `coverage`.

## Regra de ouro

Se você não consegue descrever o arquivo em uma frase, ele tem responsabilidade demais.
