# Spec — Fase 3: Notificações locais

Status: **decisões principais confirmadas; pronta para implementação em partes**
Data: 2026-12-04
Base: `PLAN.md` §9 (Fase 3) e `project.md` §7
Objetivo: notificações locais confiáveis, offline, com o app fechado, sem bloquear o fluxo de rotina.

---

## 1. Diagnóstico de prontidão

### O que já está pronto

- Fase 2 implementada e integrada em `develop` (PR #6): rotinas, tarefas, recorrência, materialização, `reconcile(now)`, transferência e dashboard.
- `tasks.reminder_offsets` já existe no schema, no tipo `Task` e no repositório.
- A tabela `settings` já existe e é usada pelo reconcile.
- `Clock` é injetado; o domínio não depende de `Date.now()`.
- O app já tem `AppState`/boot centralizado em `startApp()` e `useBoot()`.
- Existem instâncias materializadas com `plannedStart`/`plannedEnd`, inclusive janela que cruza a meia-noite.

### Lacunas para a Fase 3

- Nenhuma biblioteca de notificação instalada.
- Manifest sem `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM` ou receivers de boot/hora.
- Nenhum canal, scheduler, permissão ou tela de configuração de notificações.
- `reminder_offsets` é sempre `[]` na criação de tarefa e não aparece no editor.
- Não existe `src/native`; a ponte TurboModule ainda não foi criada. **A Fase 3 não deve depender dela.**
- O Notifee original está arquivado desde 2026 e é a última versão `9.1.8` (dez/2024). Ele funciona no RN 0.88.1 atual, mas tende a quebrar no RN 0.89.

### Decisão de dependência (confirmada)

Usar **`react-native-notify-kit`**, fork mantido e API-compatível do Notifee:

- New Architecture/TurboModule, RN >= 0.73; validado com RN 0.88.
- Mantém a API do Notifee (`createTriggerNotification`, canais, permissões, alarmes).
- Evita o risco do Notifee arquivado e não exige escrever um TurboModule só para notificações.
- O ADR-09 e o `PLAN.md` devem ser atualizados de “Notifee” para “NotifyKit (fork Notifee)”.

Fallback: se o spike de build falhar no RN 0.88.1/targetSdk 36, implementar o scheduler mínimo em Kotlin com `NotificationManager` + `AlarmManager` e uma ponte tipada. Isso aumenta o escopo e deve virar uma decisão explícita.

### Riscos do aparelho alvo (Poco M3, Android 12/MIUI 14)

- **Alarme exato:** Android 12+ exige “Alarms & reminders” (`SCHEDULE_EXACT_ALARM`). Sem isso, usar trigger inexato ou avisar o usuário.
- **Notificações:** Android 13+ exige `POST_NOTIFICATIONS`. No Android 12 do aparelho atual não é necessário, mas o código precisa suportar.
- **MIUI:** economia de bateria/autostart pode atrasar ou suprimir alarmes. A tela de configuração deve mostrar o status e abrir as configurações do sistema.
- **Limite do Android:** no máximo 50 timestamp triggers ativos por app. O plano precisa de teto e priorização.
- **Boot/time change:** o manifesto do NotifyKit declara receiver de reboot, mas não declara `TIME_SET` nem `TIMEZONE_CHANGED`. A sincronização ao voltar ao foreground entra no PR 5; o receiver nativo de mudança de hora/fuso fica para o PR 6, com teste manual.
- **Force-stop:** o Android remove alarmes do app parado; ao abrir, o app re-sincroniza. Isso é fail-open e aceitável.

---

## 2. Escopo

### Dentro da Fase 3

- Lembretes por tarefa com antecedência configurável.
- Notificação de início e fim de rotina.
- Notificação de pendências/atrasos no fim da rotina.
- Notificação imediata quando todas as tarefas obrigatórias forem concluídas.
- Configuração de notificações (liga/desliga, permissões, teste).
- Reagendamento após edição, boot, mudança de hora e abertura do app.
- Funcionamento com o app fechado e tela apagada.

### Fora da Fase 3

- Ações na notificação (concluir/adiar direto).
- Som personalizado, quiet hours e agrupamento avançado.
- Push/remoto, telemetria, analytics.
- Notificações de bloqueio do AccessibilityService (Fase 4).
- iOS.
- Scheduler nativo independente do JS; se necessário, vira follow-up.

---

## 3. Modelo funcional

### 3.1 Lembretes de tarefa

- `reminderOffsets` é uma lista de minutos **antes** do horário de referência.
- `0` significa “no horário”.
- Referência:
  1. `task.dueTimeMin`, se existir;
  2. senão, `routine.startMin` da rotina da tarefa.
- Sem `dueTime` e sem rotina: não agenda lembrete (tarefa de lista fica fora da Fase 3).
- Presets na UI: “No horário”, 5, 10, 15 e 30 minutos antes.
- Máximo de 3 offsets por tarefa; valores únicos, entre 0 e 1440.
- Persistência: `reminder_offsets` (JSON) já existente. Nenhuma migração de schema.
- Texto:
  - título: título da tarefa;
  - corpo: “Começa em 10 min”, “É agora” ou “Atrasada há N min” conforme o caso.
- Se o horário calculado já passou, não agenda; o reconcile/abertura do app corrige.

### 3.2 Notificações de rotina

- **Início:** no `plannedStart` da rotina, somente se `enabled`.
- **Fim:** no `plannedEnd`, somente se `enabled`. Corpo genérico: “Sua rotina terminou. Toque para revisar o que ficou pendente.”
- **Pendências/atrasos:** o fim da rotina cobre o lembrete de pendências na Fase 3. Não criar uma segunda notificação duplicada. Se houver pendências no momento da sincronização, o corpo pode incluir a contagem; caso contrário, o texto é neutro.
- **Todas concluídas:** notificação imediata quando a última tarefa obrigatória for concluída com o app aberto. Não é agendada.
- **Rotina desabilitada:** nenhum trigger de início/fim.
- **Rotina que cruza a meia-noite:** `plannedEnd` já aponta para o dia seguinte; usar esse valor.
- **Edição de horário/nome:** cancelar e recriar os triggers daquela rotina.

### 3.3 Configurações

Chaves na tabela `settings`:

| Chave                             | Padrão | Efeito                   |
| --------------------------------- | ------ | ------------------------ |
| `notifications.enabled`           | `true` | mestre                   |
| `notifications.tasks.enabled`     | `true` | lembretes de tarefa      |
| `notifications.routine.start`     | `true` | início de rotina         |
| `notifications.routine.end`       | `true` | fim/pendências           |
| `notifications.routine.completed` | `true` | todas concluídas         |
| `notifications.defaultOffsets`    | `[10]` | sugestão ao criar tarefa |

- A tela de configuração mostra:
  - permissão de notificações;
  - permissão de alarme exato;
  - economia de bateria/otimização (quando disponível);
  - switches acima;
  - botão “Enviar notificação de teste”.
- Se o mestre estiver desligado, nenhum trigger é criado e os existentes são cancelados.
- Falha de permissão nunca bloqueia o app; apenas desabilita notificações e mostra aviso.

---

## 4. Arquitetura

```
src/domain/notifications/
  plan.ts                 # função pura: entradas -> plano determinístico
  plan.types.ts           # NotificationPlanItem, canais, tipos
  reminder-time.ts        # referência, offsets, janela local

src/data/notifications/
  preferences.repository.ts  # settings tipadas + defaults

src/features/notifications/
  service.ts              # carrega dados, chama plan, aplica no adapter
  lib/notify-kit.ts       # wrapper fino do NotifyKit
  hooks/useNotificationSettings.ts
  components/...
  screens/NotificationSettingsScreen.tsx

src/features/tasks/
  components/TaskReminderChips.tsx
  lib/task-form.ts        # incluir reminderOffsets
  lib/task-crud.ts        # persistir reminderOffsets
  lib/task-validation.ts  # validar offsets
```

- **Domínio puro:** `plan.ts` recebe `now`, rotinas, tarefas, instâncias e preferências; devolve itens com `id`, `at`, `channelId`, `title`, `body`, `kind`. Sem React, SQLite ou Notifee.
- **Fonte da verdade:** SQLite. Não criar tabela de “notificações agendadas”; o NotifyKit já persiste os triggers.
- **IDs estáveis:** `rotina:<kind>:<entityId>:<timestamp>` para permitir cancelamento seletivo.
- **Adapter:** interface `NotificationScheduler` com `ensureChannels`, `sync(plan)`, `cancelAll`, `getPermission`, `requestPermission`, `openSettings`, `sendTest`. O wrapper do NotifyKit implementa; testes usam fake.
- **Cancelamento:** listar triggers com `getTriggerNotificationIds()`, filtrar prefixo `rotina:` e cancelar somente os nossos. Não usar `cancelAllNotifications()` para não apagar notificações de outros recursos.
- **Erro:** falha ao agendar é logada e ignorada; salvar tarefa/rotina nunca falha por causa de notificação.

### Pontos de sincronização

1. `startApp()` depois do `reconcile`.
2. Depois de criar/editar/excluir rotina.
3. Depois de criar/editar/excluir/duplicar tarefa.
4. Depois de concluir/desmarcar tarefa.
5. Ao mudar preferências de notificação.
6. Quando o app volta ao foreground (`AppState` ativo).
7. Após boot/mudança de hora, conforme cobertura do NotifyKit; se necessário, receiver nativo em PR separado.

Não usar `setTimeout`/`setInterval` para agendamento. O agendamento é sempre derivado do banco + relógio.

---

## 5. Estratégia de agendamento e limite de 50

- **Rotinas:** triggers diários recorrentes (`RepeatFrequency.DAILY`) para início e fim, 2 por rotina. Isso mantém a recorrência mesmo sem abrir o app e ocupa poucos slots.
- **Tarefas:** triggers one-shot para uma janela móvel de 7 dias. A janela é recalculada em toda sincronização.
- **Teto:** máximo de 50 triggers no total. Reservar 6 para 3 rotinas padrão; o restante (até 44) para tarefas.
- **Priorização:** ordenar por `at`; manter os mais próximos; descartar o excedente e registrar no log.
- **Deduplicação:** mesma tarefa + mesmo offset + mesmo dia gera um único item.
- **Passado:** ignorar `at <= now + 30s`.
- **Fuso/DST:** calcular com `local_date` + minutos, usando `startOfLocalDate` e `addLocalDays` existentes; nunca somar 24 h.
- **Mudança de hora:** o PR 6 adiciona `TimeChangeReceiver` para `TIME_SET`/`TIMEZONE_CHANGED`, que dispara `NotificationSyncService` via Headless JS. A validação manual de ajuste de hora/fuso no aparelho continua pendente.

---

## 6. Permissões e fail-open

### Manifest

Adicionar:

```xml
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
```

Verificar no manifesto merged se o NotifyKit já declara `RECEIVE_BOOT_COMPLETED` e receivers; não duplicar.

### Fluxo

- Android 13+: pedir `POST_NOTIFICATIONS` quando o usuário abrir a configuração de notificações ou salvar uma tarefa com lembrete.
- Android 12+: consultar `getNotificationSettings().android.alarm`.
  - Habilitado: usar `alarmManager: { allowWhileIdle: true }`.
  - Desabilitado: agendar com WorkManager/inexato e mostrar aviso “notificações podem atrasar”; oferecer botão para abrir “Alarms & reminders”.
- Economia de bateria: consultar e oferecer deep link; no MIUI, orientar autostart.
- Se o usuário negar: não insistir; mostrar status e manter o app funcional.

---

## 7. UI

### Editor de tarefa

- Novo bloco “Lembretes” com chips: Sem lembrete / No horário / 5 / 10 / 15 / 30 min.
- Mostrar dica quando não houver `Horário`: “Usa o início da rotina como referência.”
- Validação: máximo 3, sem duplicados.
- Acessibilidade: `accessibilityRole="checkbox"`/`button`, alvo >= 44 dp.

### Configurações

- Substituir o placeholder de `SettingsScreen` por uma tela real com seção “Notificações”.
- Cards de status: permissão, alarme exato, bateria.
- Switches com labels em pt-BR.
- Botão de teste com feedback de sucesso/erro.
- Empty/loading/erro tratados.

---

## 8. Testes

### Domínio (`plan.ts`)

- Tarefa com `dueTime` e offsets 5/10/15/30.
- Tarefa sem `dueTime` usando início da rotina.
- Offset maior que o horário, cruzando para o dia anterior.
- Rotina desabilitada não gera triggers.
- Rotina cruzando meia-noite.
- Recorrência diária, dias úteis, fins de semana, semanal e mensal.
- Janela de 7 dias, deduplicação e teto de 50.
- Mudança de dia/DST com clock fake.
- Mestre desligado não gera nada.
- Itens no passado são ignorados.

### Dados

- `reminder_offsets` round-trip no repositório.
- Preferências com defaults e valores inválidos.
- Nenhuma migração nova.

### Serviço/adapters

- Canais criados uma vez.
- Sync cancela apenas IDs com prefixo `rotina:`.
- Falha do adapter não propaga para o save.
- Notificação de “todas concluídas” dispara só na transição para concluído.

### UI

- Chips de lembrete persistem no formulário.
- Configurações alteram preferências.
- Status de permissão renderiza os três estados.

### Manual no aparelho

1. Notificação de teste com app aberto.
2. Lembrete de tarefa com app fechado e tela apagada.
3. Início/fim de rotina no horário.
4. Concluir última tarefa obrigatória: notificação imediata.
5. Desmarcar tarefa: relock/estado coerente (quando a Fase 4 existir).
6. Reboot: triggers recriados.
7. Mudança manual de hora/fuso: triggers coerentes.
8. Negar notificação: app funciona, sem crash.
9. Negar alarme exato: fallback inexato + aviso.
10. MIUI: economia de bateria/autostart documentados.

Gates: `npm run lint`, `npm run typecheck`, `npm test -- --runInBand`, `make size`, build Android release/debug no aparelho.

---

## 9. PRs pequenos (ordem proposta)

1. **`feat(notifications): add notify-kit, channels and permissions`**
   - dependência, manifest, wrapper, canais, status de permissão, botão de teste, ADR-09/PLAN.
   - sem agendamento ainda.
2. **`feat(tasks): configure task reminders`**
   - chips, estado do formulário, validação, persistência de `reminder_offsets`, testes.
   - sem triggers ainda.
3. **`feat(notifications): schedule task reminders`**
   - `plan.ts`, serviço, adapter, sincronização no boot e após CRUD de tarefa, testes.
4. **`feat(notifications): add routine notifications`**
   - início/fim, pendências, todas concluídas, switches, sincronização após rotina/conclusão.
5. **`feat(notifications): resync lifecycle and settings`**
   - AppState, boot/time change (conforme validação), tela final de configurações, checklist manual, docs.
   - A cobertura atual do NotifyKit não declara mudança de hora/fuso; dividir o receiver nativo em PR 6.

Cada PR: uma responsabilidade, teste junto, arquivos <=100 linhas e funções <=40.

---

## 10. Critérios de aceite

- [ ] Lembrete de tarefa com offset chega com app fechado e tela apagada.
- [ ] Início/fim de rotina chegam nos horários, inclusive rotina que cruza meia-noite.
- [ ] Notificação de fim indica pendências de forma coerente ou neutra.
- [ ] “Todas concluídas” dispara uma vez ao concluir a última obrigatória.
- [ ] Editar horário/tarefa cancela os triggers antigos e cria os novos.
- [ ] Boot e mudança de hora não deixam triggers duplicados ou perdidos.
- [ ] Permissão negada não quebra o app; status fica visível.
- [ ] Alarme exato negado usa fallback e avisa.
- [ ] Máximo de 50 triggers respeitado.
- [ ] Sem rede, sem telemetria, sem timer de rotina/bloqueio.
- [ ] Testes de domínio, dados, serviço e UI verdes; checklist manual executado.

---

## 11. Decisões confirmadas

1. **Biblioteca:** `react-native-notify-kit` (fork Notifee, New Architecture, RN 0.88).
2. **Referência do lembrete sem `dueTime`:** início da rotina (`routine.startMin`).
3. **Notificações de rotina:** ligadas por padrão; o usuário pode desligar.
4. **Pendências:** uma única notificação de fim, com texto neutro ou contagem quando conhecida.

### Defaults assumidos (ajustáveis na implementação)

- Máximo de **3 offsets** por tarefa.
- Janela móvel de **7 dias** para lembretes de tarefa, com teto global de 50 triggers.
- Rotinas usam triggers diários recorrentes; tarefas usam one-shot na janela.
- O manifesto atual do NotifyKit não cobre mudança de hora/fuso; o receiver nativo vira PR 6.
