# Plano de Execução — Routine

> Documento derivado da análise de `project.md`. Cobre **DevOps**, **"backend"** (domínio local + SQLite + módulo nativo Kotlin) e **frontend** (React Native), com arquitetura, modelo de dados, máquina de estados, roadmap por fases, critérios de aceite rastreáveis e riscos.

---

## 0. Resumo executivo

O projeto **não tem backend remoto**: é single-user, offline e instalado por sideload. Logo, "backend" aqui significa:

1. **Domínio em TypeScript** (motores de rotina/recorrência, casos de uso, repositórios).
2. **SQLite local** (fonte de verdade dos dados do usuário).
3. **Módulo nativo Android em Kotlin** (AccessibilityService + overlay + agendamentos + ponte TurboModule).

O risco técnico está concentrado em **um único ponto**: o bloqueio real de apps sobrevive a tela apagada, reboot e morte do processo JS. Todo o resto é CRUD + UI. Portanto a ordem de execução é invertida em relação ao `project.md` sugerido: **validar o bloqueador primeiro (Fase 0)**, antes de investir semanas em telas.

| Fase      | Escopo                                                | Esforço (part-time ~12h/sem) |
| --------- | ----------------------------------------------------- | ---------------------------- |
| 0         | Spike do bloqueador no aparelho real                  | 1,5 semana                   |
| 1         | Fundação: app, tema, navegação, SQLite, dashboard     | 2 semanas                    |
| 2         | Rotinas, tarefas, recorrência, transferências, listas | 3,5 semanas                  |
| 3         | Notificações e agendamentos                           | 1,5 semana                   |
| 4         | Bloqueador em produção + permissões + resiliência     | 4 semanas                    |
| 5         | Estatísticas, backup, autenticação, polimento         | 2,5 semanas                  |
| —         | Buffer / bugfix / ajuste no aparelho                  | 2 semanas                    |
| **Total** |                                                       | **~17 semanas (~4 meses)**   |

Full-time: ~7 a 9 semanas. O bloqueador (Fase 4) pode encolher ou dobrar dependendo do fabricante/ROM do aparelho — por isso a Fase 0.

### 0.1 Decisões fechadas em 2026-12-01

Aparelho detectado via `adb` (depuração ativa):

| Item                       | Valor                                                    |
| -------------------------- | -------------------------------------------------------- |
| Fabricante / modelo        | Xiaomi **M2010J19CG** (Poco M3, codename `citrus`)       |
| Android                    | **12** (SDK 31), patch de segurança 2023-03              |
| ROM                        | **MIUI 14** (`V14.0.2.0.SJFMIXM`)                        |
| Tela                       | 1080 × 2340 @ 440 dpi                                    |
| RAM                        | 4 GB (≈3,6 GB disponíveis)                               |
| Alvo de teste já instalado | YouTube, Instagram, X/Twitter, WhatsApp, Facebook (Orca) |
| Serviço de acessibilidade  | Nenhum (FocusForce desinstalado)                         |

**Impactos:**

1. **MIUI 14 + 4 GB de RAM** = cenário mais agressivo de morte de processo. O plano de resiliência deixa de ser "boa prática" e vira requisito de aceite. O spike da Fase 0 precisa rodar **neste aparelho**, incluindo reboot e 12 h de espera.
2. **Android 12** remove duas preocupações do plano original: não há _restricted settings_ (só existe a partir do Android 13) e `SCHEDULE_EXACT_ALARM` está disponível. Mesmo assim o código já trata os dois casos para sobreviver a uma futura atualização.
3. **FocusForce foi desinstalado** — não há mais concorrência de overlay. Um único serviço de acessibilidade ativo, o nosso.
4. **Rotina do sono é opcional:** o motor **suporta** janela que cruza a meia-noite (`end_min < start_min` ⇒ `+1 dia`), mas o seed não cria `Sono` automaticamente. O usuário pode criá-la a partir de um preset.
5. **Pendências no fim do dia:** política **por tarefa** (`carry_over_policy`) — `missed` (padrão) ou `accumulate` (acumula até concluir, com teto configurável). **Acumulação existe somente para tarefas recorrentes**; não recorrentes nunca acumulam. Isso altera o schema (Seção 4).
6. **Autenticação pelo padrão do celular:** em vez de PIN próprio, as ações sensíveis usam a credencial do dispositivo (PIN/desenho/senha) via `BiometricPrompt`/`KeyguardManager`. Sem hash próprio, sem código de recuperação (Seção 7.6).

---

## 1. Leitura crítica do `project.md`

### 1.1 O que está bem definido

- Objetivo, escopo pessoal, offline, Android-first.
- Divisão de rotinas, campos de tarefa, regras de bloqueio/desbloqueio.
- Necessidade de máquina de estados e de não depender de timers em memória.
- Critérios de aceitação verificáveis (12 itens).
- Estratégia de desenvolvimento por etapas.

### 1.2 Lacunas que este plano resolve

| Lacuna                                                                 | Decisão neste plano                                                                                                                                                  |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Seção 5 ausente (numeração salta de 4 para 6)                          | Nada perdido: o conteúdo de "listas" aparece na navegação e no critério 4. Listas entram no escopo obrigatório.                                                      |
| Não há modelo de dados                                                 | Seção 4 define schema SQL com ocorrências materializadas.                                                                                                            |
| "Listas" citadas sem especificação                                     | Lista = agrupamento independente de tarefas (fora de rotina), com recorrência própria.                                                                               |
| Conflito: "não bloquear Configurações" × "proteção contra desativação" | Allowlist de sistema + autenticação do dispositivo para pausar/alterar bloqueio + limitação assumida (Android não impede desativar acessibilidade sem Device Owner). |
| Rotina que cruza a meia-noite                                          | **Suportado** no motor (`end_min < start_min` ⇒ `+1 dia`); preset `Sono` **opcional**, não semeado por padrão.                                                       |
| Regras de sobreposição/gap entre rotinas                               | Seção 5.3: bloqueio vence se qualquer rotina ativa tiver pendência obrigatória.                                                                                      |
| Desmarcar tarefa depois de desbloquear                                 | Relock imediato (configurável), Seção 5.4.                                                                                                                           |
| Não define o destino de pendências da última rotina do dia             | Política por tarefa: `missed` (padrão) ou `accumulate` — **só para recorrentes**, Seção 5.6.                                                                         |
| Não define quando a próxima ocorrência recorrente é criada             | Materialização preguiçosa com janela (Seção 4.3), unicidade por data de origem.                                                                                      |
| Não define o que acontece se o app morrer no meio da rotina            | Snapshot de política legível nativamente + reconciliação por relógio (Seção 6.3).                                                                                    |
| Não define distribuição/assinatura/backup                              | DevOps, Seção 8.                                                                                                                                                     |
| Não define limites do Android no aparelho alvo                         | Android 12 + MIUI 14: Seção 6.7 (MIUI autostart/battery, exact alarms, FGS, evolução para 13+).                                                                      |

### 1.3 Mudança de ordem recomendada

`project.md` coloca o bloqueador na Etapa 4. Recomendo **spike na Fase 0** e implementação real na Fase 4, sem antecipar telas de bloqueio para o fim. Motivo: se o AccessibilityService + overlay não funcionar de forma confiável no seu aparelho, o produto inteiro muda de escopo (exigiria Shizuku, root ou Device Owner). Descobrir isso na semana 1 custa 5 dias; descobrir na semana 12 custa o projeto.

O aparelho alvo é um **Poco M3 com MIUI 14 sobre Android 12 e 4 GB de RAM** — um dos cenários mais hostis para serviços em background. O FocusForce foi desinstalado, então não há concorrência de overlay; o spike ainda precisa provar que o MIUI mantém o serviço vivo.

---

## 2. Decisões de arquitetura (ADRs resumidos)

| ID     | Decisão                                                                             | Alternativas descartadas                   | Motivo                                                                                                                                    |
| ------ | ----------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| ADR-01 | **React Native bare (CLI)**, sem Expo, New Architecture, Hermes                     | Expo managed/prebuild                      | Precisamos de `AccessibilityService`, overlay de sistema e `AlarmManager`; config plugins do Expo adicionam atrito sem ganho.             |
| ADR-02 | **Kotlin + TurboModule** com codegen                                                | Bridge legado, Nitro Modules               | New Arch é padrão; codegen dá contrato tipado. Nitro é opcional e adiciona dependência.                                                   |
| ADR-03 | **SQLite via `op-sqlite`** (JSI) + SQL manual versionado                            | ORM completo (Drizzle/WatermelonDB), Realm | Queries críticas (agregações de progresso) são simples; controle total de migrações; menos camadas.                                       |
| ADR-04 | **Ocorrências materializadas** (`task_occurrences`) separadas do template (`tasks`) | Calcular recorrência em runtime            | Necessário para concluir/transferir/adiar ocorrências individuais sem mutar o template; evita duplicação.                                 |
| ADR-05 | **Estado derivado do relógio** (`reconcile(now)`), nunca de `setTimeout`            | Timers em memória / serviço sempre ativo   | Processo pode morrer; Android 12+ limita background. Reconciliar em todo evento (alarme, boot, abrir app) converge para o estado correto. |
| ADR-06 | **Snapshot de política em arquivo** escrito pelo JS, lido pelo Kotlin               | Kotlin lendo SQLite direto                 | Desacopla o serviço do banco/migrações; leitura O(1); testável; funciona com JS morto.                                                    |
| ADR-07 | **Overlay nativo** `TYPE_ACCESSIBILITY_OVERLAY` (XML/Views)                         | Abrir Activity do RN, notificação          | Instantâneo, sem cold start do JS, cobre o app bloqueado sem piscar.                                                                      |
| ADR-08 | **Zustand + repositórios** (sem React Query)                                        | Redux, React Query                         | Dados locais, sem rede; menos boilerplate. React Query só se houver sincronização futura.                                                 |
| ADR-09 | **NotifyKit** (fork do Notifee) para notificações + `AlarmManager` nativo para fronteiras               | Apenas WorkManager                         | NotifyKit cobre agendamento/recorrência/UI; fronteiras de rotina precisam de exatidão.                                                      |
| ADR-10 | **Distribuição por APK assinado (sideload)**, sem Play Store                        | Play Store                                 | Política da Play proíbe bloqueio por acessibilidade; uso pessoal.                                                                         |
| ADR-11 | **MMKV** para preferências quentes (tema, flags) e SQLite para domínio              | Tudo em SQLite                             | Boot mais rápido e menos I/O no tema.                                                                                                     |
| ADR-12 | **Monólito modular** em um app, sem monorepo de pacotes                             | Turborepo/Nx                               | Um único consumidor; complexidade não se paga.                                                                                            |
| ADR-13 | **GitFlow** (`main`, `develop`, `feature/*`, `release/*`, `hotfix/*`)               | Trunk-based                                | Releases assinados e hotfix no aparelho exigem histórico previsível; ver `docs/gitflow.md`.                                               |
| ADR-14 | **Orquestração de agentes** (orchestrator + frontend/backend/test/qa)               | Um agente único                            | Handoffs explícitos, QA independente e menos contexto por agente; ver `docs/rules/agents.md`.                                             |
| ADR-15 | **Limite de 100 linhas por arquivo** de código (função ≤40)                         | Sem limite                                 | Manutenção e revisão em arquivos pequenos; validado no CI por `scripts/check-file-size.sh`.                                               |
| ADR-16 | **Credencial do dispositivo** para ações sensíveis                                  | PIN próprio                                | Sem hash/recuperação para manter; usa o bloqueio de tela que o celular já tem.                                                            |

**Convenções:** identificadores e nomes de arquivos em inglês; UI e mensagens em pt-BR; strings centralizadas; datas persistidas como epoch millis UTC **e** `local_date` (`YYYY-MM-DD`) para consultas.

---

## 3. Arquitetura alvo

```
┌──────────────────────────────────────────────────────────────────┐
│                        React Native (JS/TS)                      │
│                                                                  │
│  screens/  components/  navigation/  theme/                      │
│      │                                                           │
│  hooks/ ── stores (Zustand) ── features/ (casos de uso)          │
│      │                                                           │
│  domain/  ← puro, sem React/SQLite, 100% testável em Jest        │
│    ├─ routine-engine/   (máquina de estados + reconciliação)      │
│    ├─ recurrence/       (RRULE subset, materialização)            │
│    ├─ blocking-policy/  (avaliação espelhada do Kotlin p/ testes) │
│    └─ stats/                                                     │
│      │                                                           │
│  data/  repositórios + migrações + mappers                        │
│    └─ SQLite (op-sqlite)  ← única escritora do banco             │
└──────────────────────────┬───────────────────────────────────────┘
                           │ TurboModule (JSON tipado)
┌──────────────────────────▼───────────────────────────────────────┐
│                     Kotlin (Android nativo)                      │
│                                                                  │
│  RoutineModule (TurboModule)                                     │
│  PolicyStore (snapshot atômico, SharedPreferences +arquivo)       │
│  PolicyEngine (avaliação pura, testável em JUnit)                │
│  BlockAccessibilityService → BlockOverlayView                    │
│  BoundaryAlarmReceiver / BootReceiver / TimeChangeReceiver       │
│  ReminderScheduler (AlarmManager + NotifyKit)                    │
│  WatchdogForegroundService (FGS specialUse)                      │
│  PackageCatalog (apps instalados + ícones)                       │
└──────────────────────────────────────────────────────────────────┘
```

### 3.1 Princípios

1. **Uma escritora do banco:** só o JS escreve SQLite. Kotlin só lê seu snapshot e grava auditoria (`block_events`) em arquivo próprio.
2. **Fronteira explícita:** tudo que cruza a ponte é JSON versionado (`schemaVersion`), com contrato compartilhado.
3. **Domínio puro:** motores não importam React nem SQLite; recebem dados e retornam decisões.
4. **Falha segura e previsível:** se o snapshot estiver velho (>24h) ou corrompido, o bloqueador **não** trava o celular; ele libera e notifica "verifique o app".

### 3.2 Contrato da ponte (TurboModule)

```ts
// src/native/NativeRoutine.ts (spec)
export interface Spec extends TurboModule {
  // política
  writePolicySnapshot(json: string): Promise<void>;
  readBlockStatus(): Promise<BlockStatus>;
  // agendamentos
  scheduleBoundaryAlarms(times: number[]): Promise<void>;
  scheduleReminders(
    items: { id: string; at: number; payload: string }[],
  ): Promise<void>;
  cancelAllSchedules(): Promise<void>;
  // descoberta
  listInstalledApps(): Promise<InstalledApp[]>;
  // permissões (abre Settings e reporta status)
  getPermissionStatus(): Promise<PermissionStatus>;
  openAccessibilitySettings(): Promise<void>;
  openUsageAccessSettings(): Promise<void>;
  openExactAlarmSettings(): Promise<void>;
  requestIgnoreBatteryOptimizations(): Promise<boolean>;
  // diagnóstico
  exportDiagnostics(): Promise<string>; // caminho do .json
}

export type BlockStatus = {
  accessibilityEnabled: boolean;
  overlayActive: boolean;
  activeRoutineId: string | null;
  activeRoutineName: string | null;
  pendingRequired: number;
  totalRequired: number;
  blockedPackage: string | null;
  pausedUntil: number | null;
  snapshotAgeMs: number;
};
```

Eventos nativos → JS: `onBlockEvent`, `onPolicyChanged`, `onPermissionChanged`.

### 3.3 Snapshot de política (contrato crítico)

```jsonc
{
  "schemaVersion": 1,
  "generatedAt": 1764580000000,
  "timezone": "America/Sao_Paulo",
  "pausedUntil": null,
  "allowlist": ["com.android.systemui", "com.google.android.dialer", "..."],
  "blockedPackages": ["com.instagram.android", "com.google.android.youtube"],
  "today": "2026-12-01",
  "instances": [
    {
      "id": "ri_...",
      "routineId": "r_morning",
      "name": "Manhã",
      "start": 1764580200000,
      "end": 1764601200000,
      "blocking": true,
      "requiredTotal": 5,
      "requiredPending": 2,
      "pendingTitles": ["Estudar 30 min", "Organizar quarto"],
      "message": "Você ainda tem responsabilidades para concluir!"
    }
  ],
  "tomorrowInstances": [
    /* mesmas chaves, para virar a noite sem JS */
  ]
}
```

Regra de ouro: **o snapshot contém tudo que o Kotlin precisa para decidir em qualquer instante de hoje e de amanhã**, sem tocar no banco. Instâncias entram se a janela `[start, end)` intersecta `[hoje 00:00, amanhã 23:59]` — assim uma rotina `Sono 22:00–05:30` iniciada ontem continua válida depois da meia-noite. `requiredPending` já inclui ocorrências acumuladas (`kind='carry'`).

---

## 4. Modelo de dados

### 4.1 Entidades

- `settings` — chave/valor (tema, offsets de lembrete padrão, `deviceLockRequired`).
- `routines` — template da rotina (nome, janela em minutos, cor, ícone, ordem, política de bloqueio).
- `tasks` — template da tarefa (recorrência, obrigatoriedade, duração, prioridade).
- `routine_instances` — **instância diária** de uma rotina (janela congelada + estado).
- `task_occurrences` — **instância diária** de uma tarefa (status, conclusão, transferência).
- `checklist_items` — subtarefas de uma ocorrência.
- `task_lists` — listas independentes (estilo HabitNow); `tasks.list_id` aponta para elas.
- `blocked_apps` — pacotes escolhidos + escopo.
- `block_events` — auditoria (bloqueou/liberou/pausou).
- `schema_migrations` (`PRAGMA user_version` + tabela para auditoria).

> Transferências são derivadas de `task_occurrences` (`kind`, `carried_from_id`, `transferred_from_id`), sem tabela própria.

### 4.2 DDL inicial (recorte)

```sql
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,                    -- JSON
  updated_at  INTEGER NOT NULL
);

CREATE TABLE task_lists (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  color       TEXT,
  icon        TEXT,
  position    INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER
);

CREATE TABLE routines (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  start_min     INTEGER NOT NULL CHECK (start_min BETWEEN 0 AND 1439),
  end_min       INTEGER NOT NULL CHECK (end_min   BETWEEN 0 AND 1439),
  enabled       INTEGER NOT NULL DEFAULT 1,
  color         TEXT,
  icon          TEXT,
  position      INTEGER NOT NULL DEFAULT 0,
  block_policy  TEXT NOT NULL DEFAULT 'inherit', -- inherit|always|never
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL,
  deleted_at    INTEGER
);

CREATE TABLE tasks (
  id              TEXT PRIMARY KEY,
  routine_id      TEXT REFERENCES routines(id),
  list_id         TEXT REFERENCES task_lists(id),
  title           TEXT NOT NULL,
  description     TEXT,
  priority        INTEGER NOT NULL DEFAULT 2,   -- 0 baixa .. 3 urgente
  category        TEXT,
  color           TEXT,
  icon            TEXT,
  estimated_min   INTEGER,
  is_required     INTEGER NOT NULL DEFAULT 1,
  carry_over_policy TEXT NOT NULL DEFAULT 'missed', -- missed|accumulate
  rrule           TEXT,                         -- ex.: FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR
  dtstart         TEXT NOT NULL,                -- YYYY-MM-DD (data de referência)
  due_time_min    INTEGER,                      -- hora específica (min do dia)
  reminder_offsets TEXT NOT NULL DEFAULT '[]',  -- JSON [5,15]
  position        INTEGER NOT NULL DEFAULT 0,
  created_at      INTEGER NOT NULL,
  updated_at      INTEGER NOT NULL,
  deleted_at      INTEGER,
  archived_at     INTEGER
);

CREATE TABLE routine_instances (
  id            TEXT PRIMARY KEY,
  routine_id    TEXT NOT NULL REFERENCES routines(id),
  local_date    TEXT NOT NULL,                  -- YYYY-MM-DD
  planned_start INTEGER NOT NULL,
  planned_end   INTEGER NOT NULL,
  state         TEXT NOT NULL,                  -- waiting|running|completed|closed_pending|skipped
  started_at    INTEGER,
  ended_at      INTEGER,
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL,
  UNIQUE (routine_id, local_date)
);

CREATE TABLE task_occurrences (
  id                   TEXT PRIMARY KEY,
  task_id              TEXT NOT NULL REFERENCES tasks(id),
  routine_instance_id  TEXT REFERENCES routine_instances(id),
  scheduled_date       TEXT NOT NULL,           -- dia em que é devida/aparece (YYYY-MM-DD)
  origin_date          TEXT NOT NULL,           -- dia da recorrência que a gerou
  kind                 TEXT NOT NULL DEFAULT 'regular', -- regular|carry
  scheduled_at         INTEGER,                 -- epoch millis, se tiver hora
  status               TEXT NOT NULL,           -- pending|done|skipped|missed|transferred|postponed
  completed_at         INTEGER,
  carried_from_id      TEXT,                    -- occurrence original, quando kind='carry'
  transferred_to_id    TEXT,                    -- occurrence de destino (transferência intradiária)
  transferred_from_id  TEXT,
  notes                TEXT,
  created_at           INTEGER NOT NULL,
  updated_at           INTEGER NOT NULL,
  UNIQUE (task_id, origin_date, kind)           -- invariante anti-duplicação
);

CREATE INDEX idx_occ_pending ON task_occurrences(scheduled_date, status);
CREATE INDEX idx_occ_routine ON task_occurrences(routine_instance_id, status);

CREATE TABLE checklist_items (
  id            TEXT PRIMARY KEY,
  occurrence_id TEXT NOT NULL REFERENCES task_occurrences(id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  done          INTEGER NOT NULL DEFAULT 0,
  position      INTEGER NOT NULL DEFAULT 0,
  created_at    INTEGER NOT NULL
);

CREATE TABLE blocked_apps (
  package     TEXT PRIMARY KEY,
  label       TEXT NOT NULL,
  enabled     INTEGER NOT NULL DEFAULT 1,
  scope       TEXT NOT NULL DEFAULT 'all',      -- all|routines|schedule
  created_at  INTEGER NOT NULL
);

CREATE TABLE block_events (
  id                  TEXT PRIMARY KEY,
  package             TEXT NOT NULL,
  routine_instance_id TEXT,
  type                TEXT NOT NULL,            -- block|unblock|pause|resume|permission_lost
  reason              TEXT,
  created_at          INTEGER NOT NULL
);
CREATE INDEX idx_block_events_created ON block_events(created_at);
```

### 4.3 Invariantes (testáveis)

1. `UNIQUE(task_id, origin_date, kind)` — no máximo uma ocorrência **regular** por dia de recorrência e uma **carry** por origem.
2. `routine_instances.planned_start/end` são **congelados** na materialização; editar a rotina afeta o futuro e, opcionalmente, "aplicar hoje".
3. Ocorrência `done` mantém `completed_at` e não pode voltar a `pending` sem evento auditado (desmarcar = novo `updated_at`).
4. **Transferência intradiária** (outra rotina hoje) move a **mesma** ocorrência (`routine_instance_id` muda), preservando checklist/notas.
5. **Adiar/acumular** cria uma ocorrência `kind='carry'` com `origin_date` original e novo `scheduled_date`; se ela for adiada de novo, a **mesma** linha é movida (nunca duplica).
6. Nenhuma tarefa **não recorrente** acumula; `accumulate` só vale para tarefas com `rrule`.
7. Acumulação é limitada por `settings.maxCarryDays` (chave `max_carry_days`, padrão **7**; `0` = sem teto) — evita pilha infinita.
8. Materialização cobre `hoje .. hoje+7`; snapshot cobre todas as janelas que tocam hoje e amanhã (inclui `Sono` atravessando a meia-noite).
9. Toda escrita atualiza `updated_at` e dispara `reconcile()` + `writePolicySnapshot()` (debounce 100 ms).

### 4.4 Recorrência

- Subconjunto RRULE (RFC 5545): `FREQ=DAILY|WEEKLY|MONTHLY`, `INTERVAL`, `BYDAY`, `BYMONTHDAY`, `COUNT`/`UNTIL`.
- Presets na UI: diário, dias úteis, fim de semana, dias específicos, mensal, a cada N dias, personalizado.
- `rrule` + `dtstart` são o template; **a UI só lê ocorrências**, nunca calcula na hora.
- Ocorrência regular nasce com `scheduled_date = origin_date` e `kind='regular'`.
- "Adiar para amanhã" **não** muda `origin_date`: cria/move uma ocorrência `kind='carry'` em `scheduled_date = amanhã`, e a regular original vira `postponed`.
- **Acumular até concluir** (`carry_over_policy='accumulate'`): quando a ocorrência vence sem conclusão, ela é empurrada para o próximo dia (ou próxima ocorrência, se semanal/mensal), mantendo a origem. Se a mesma tarefa vencer amanhã de novo, aparecem duas linhas na UI — a de hoje (`carry`, marcada como atrasada) e a regular do dia. A UI mostra "atrasada há N dias".

---

## 5. Motor de rotinas (máquina de estados + reconciliação)

### 5.1 Estados

| Estado                | Significado                                                                                    |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| `NO_ACTIVE_ROUTINE`   | Nenhuma rotina vigente (gap). Apps liberados.                                                  |
| `WAITING_START`       | Instância criada, `now < start`.                                                               |
| `RUNNING`             | `start ≤ now < end` e há tarefas obrigatórias pendentes. **Bloqueia.**                         |
| `COMPLETED_EARLY`     | `start ≤ now < end` e todas as obrigatórias concluídas. **Libera.**                            |
| `CLOSED_WITH_PENDING` | `now ≥ end` e restaram pendentes → transfere para a próxima rotina ou aplica `missed`/`carry`. |
| `COMPLETED`           | Fim da janela com tudo concluído.                                                              |

`RUNNING` e `COMPLETED_EARLY` são **derivados** de `pendingRequired`, não persistidos como fonte de verdade. Persistimos `running|completed|closed_pending` para histórico e auditoria.

### 5.2 Transições

| De                          | Evento                                 | Para                        | Efeitos colaterais                                 |
| --------------------------- | -------------------------------------- | --------------------------- | -------------------------------------------------- |
| —                           | `reconcile` e `now ∈ [start,end)`      | `RUNNING`                   | cria snapshot, agenda fim                          |
| `RUNNING`                   | última obrigatória concluída           | `COMPLETED_EARLY`           | desbloqueia já, notifica, agenda revisão           |
| `COMPLETED_EARLY`           | tarefa desmarcada                      | `RUNNING`                   | **relock imediato** (configurável)                 |
| `RUNNING`                   | `now ≥ end`                            | `CLOSED_WITH_PENDING`       | transfere pendentes, notifica, snapshot da próxima |
| `RUNNING`/`COMPLETED_EARLY` | `now ≥ end` sem pendentes              | `COMPLETED`                 | registra estatística                               |
| `WAITING_START`             | `now ≥ start`                          | `RUNNING`/`COMPLETED_EARLY` | aplica bloqueio                                    |
| `WAITING_START`             | rotina desabilitada/editada            | `skipped`/recalculado       | re-snapshot                                        |
| qualquer                    | `PAUSE` (credencial do dispositivo)    | inalterado + `pausedUntil`  | bloqueio suspenso até expirar                      |
| qualquer                    | `REBOOT`/`TIME_CHANGED`/`DAY_ROLLOVER` | reconciliado                | reagenda alarmes                                   |
| `CLOSED_WITH_PENDING`       | transferência manual                   | `CLOSED_WITH_PENDING`       | move ocorrências                                   |

### 5.3 Regras de borda

- **Sobreposição:** se duas instâncias bloqueantes estão ativas, **bloqueia** se qualquer uma tiver pendência obrigatória (conservador). No dashboard, a "rotina atual" é a de menor `start`.
- **Gap entre rotinas:** libera (regra 6 do `project.md`).
- **Rotina noturna** (`end_min < start_min`), opcional: a janela cruza a meia-noite; a instância pertence à data de início e continua no snapshot do dia seguinte. Se o usuário criar o preset `Sono 22:00–05:30`, ele encosta em `Manhã 05:30–12:00` sem gap nem sobreposição.
- **Última rotina do dia com pendências:** aplica a política da tarefa — `missed` vira `missed` (conta como não realizada); `accumulate` gera/move `carry` para o próximo dia (respeitando `maxCarryDays`). **Acumulação só vale para recorrentes** e não existe transferência automática para "a primeira rotina de amanhã" por padrão.
- **Rotinas intermediárias:** mantêm a transferência automática para a próxima rotina do mesmo dia (requisito do `project.md`).
- **Edição no meio da rotina:** recalcula imediatamente; se o bloqueio mudou, aplica na hora.
- **Sem tarefas obrigatórias:** rotina nunca bloqueia (mas notifica e conta progresso).
- **Pausa:** **exige credencial do dispositivo**, duração máxima (15/30/60 min), limite diário configurável (padrão: 2), registrada em `block_events`. Sem "pausar para sempre".

### 5.4 Algoritmo de reconciliação

```ts
// Executado em: app open, app foreground, todo alarme de fronteira,
// boot, mudança de hora/timezone, e após qualquer mutação de dados.
async function reconcile(now: number) {
  const today = localDate(now);
  const from = earlierOf((await lastReconciledDate()) ?? today, today); // catch-up de dias offline
  await materialize(from, addDays(today, 7)); // idempotente

  for (const day of eachDay(from, addDays(today, 1))) {
    for (const inst of await instancesFor(day)) {
      const pending = await countRequiredPending(inst.id);
      if (now < inst.plannedStart) inst.state = 'waiting';
      else if (now < inst.plannedEnd) {
        inst.state = pending === 0 ? 'completed_early' : 'running';
      } else if (inst.state === 'waiting' || inst.state === 'running') {
        // só fecha uma vez: o estado persistido guarda a transição
        if (pending > 0) {
          await closeInstance(inst, await isLastRoutineOfDay(inst));
          inst.state = 'closed_pending';
        } else inst.state = 'completed';
      }
      await saveInstance(inst);
    }
  }

  await setLastReconciledDate(today);
  await writePolicySnapshot(buildSnapshot(today, await getSettings()));
  await Native.scheduleBoundaryAlarms(nextBoundaries(now));
  emit('reconciled');
}
```

`materialize` é **idempotente** graças ao `UNIQUE(task_id, origin_date, kind)`; rodar 100 vezes não duplica nada. O `catch-up` a partir de `lastReconciledDate` garante que dias em que o app não foi aberto sejam fechados (`missed`/`carry`) assim que ele voltar — respeitando o teto de acúmulo.

### 5.5 Testes do motor (Jest puro)

- Tabela de casos: gap, sobreposição, wrap noturno, DST, rotina desabilitada, todas concluídas antes do fim, pendências no fim, desmarcar após desbloquear, edição mid-routine, reboot.
- Propriedade: `reconcile` é idempotente (`reconcile(reconcile(s)) === reconcile(s)`).
- Fake clock (`vi.setSystemTime`) para todos os cenários.

### 5.6 Fim do dia: não realizada × acumular

```ts
async function closeInstance(inst: RoutineInstance, isLastOfDay: boolean) {
  const pending = await pendingRequired(inst.id);
  for (const occ of pending) {
    if (!isLastOfDay) {
      const next = await nextInstanceSameDay(inst);      // transferência intradiária
      if (next) { await moveOccurrence(occ, next); continue; }
    }
    const task = await getTask(occ.task_id);
    const settings = await getSettings();
    // acumulação automática: só recorrente + política accumulate + dentro do teto
    if (task.rrule && task.carry_over_policy === 'accumulate'
        && await carryCount(task.id) < settings.maxCarryDays) {
      await scheduleCarry(occ, nextDueDate(task, after: occ.scheduled_date));
    } else {
      await markMissed(occ);                            // conta como não realizada
    }
  }
}
```

| Situação                                     | Resultado                                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Tarefa recorrente, `missed`                  | `status='missed'`; aparece no histórico e derruba a taxa de conclusão; não reaparece        |
| Tarefa recorrente, `accumulate`              | nova/atualizada ocorrência `kind='carry'` no próximo dia devido; badge "atrasada há N dias" |
| Tarefa não recorrente                        | sempre `missed` (não há "próxima" para acumular)                                            |
| Tarefa não recorrente adiada **manualmente** | permitido: `kind='carry'` para amanhã (ação explícita do usuário)                           |
| Teto `max_carry_days` atingido               | vira `missed` + notificação "limite de acúmulo atingido"                                    |

- `nextDueDate` respeita a recorrência: diária → amanhã; semanal → próxima ocorrência do dia da semana; mensal → próximo mês.
- Ocorrências `carry` **não** geram novas ocorrências por recorrência própria; elas apenas são movidas até serem concluídas ou virarem `missed`.
- Estatísticas: taxa de conclusão usa apenas ocorrências `regular`; conclusões de `carry` contam no dia em que foram feitas; há métrica separada de "tarefas atrasadas".
- TaskEditor mostra um aviso explícito ao ligar a opção: "Se não concluir, esta tarefa acumula até ser feita (máx. 7 dias)".

---

## 6. Motor de bloqueio (nativo)

### 6.1 Fluxo

```
Usuário abre Instagram
        │
        ▼
AccessibilityService.onAccessibilityEvent(TYPE_WINDOW_STATE_CHANGED)
        │ pkg = com.instagram.android
        ▼
PolicyEngine.evaluate(now, pkg)  ──► ALLOW (não está na lista / exceção / pausa / sem rotina / sem pendência)
        │ BLOCK
        ▼
BlockOverlayView (TYPE_ACCESSIBILITY_OVERLAY, focusable)
  • "Aplicativo bloqueado"
  • rotina ativa, progresso X/Y, pendentes, horário de término
  • mensagem motivacional
  • botão "Abrir Routine" / "Voltar"
        │
        ▼
consome BACK, cobre toques; ao sair do app bloqueado, remove overlay
```

### 6.2 Avaliação (idêntica em Kotlin e no espelho TS para testes)

```kotlin
fun evaluate(now: Long, pkg: String, s: Snapshot): Decision {
  if (pkg in s.allowlist) return Allow
  if (pkg !in s.blockedPackages) return Allow
  if (s.pausedUntil != null && now < s.pausedUntil) return Allow(Paused)
  val active = s.instances
      .filter { it.blocking && now in it.start until it.end }
  if (active.isEmpty()) return Allow(NoRoutine)          // regra 6
  val worst = active.firstOrNull { it.requiredPending > 0 }
      ?: return Allow(AllRequiredDone)                   // regra 3
  return Block(worst)
}
```

### 6.3 Resiliência (o coração do plano)

- **Fonte de verdade da decisão:** snapshot em disco (escrita atômica `tmp` + `rename`), recarregado por `FileObserver`/broadcast.
- **Morte do JS:** irrelevante. O serviço e os receivers rodam no processo nativo; o snapshot tem janelas de hoje e amanhã.
- **Reboot:** `BOOT_COMPLETED` → reagenda alarmes + `reconcile` via HeadlessJS (se o JS subir); se não subir, o snapshot antigo continua válido para bloqueio por janela.
- **Mudança de hora/timezone:** `ACTION_TIME_CHANGED`, `ACTION_TIMEZONE_CHANGED`, `ACTION_DATE_CHANGED` → reconcilia.
- **Processo morto entre 23:59 e 00:01:** `tomorrowInstances` cobre a virada; ao abrir o app, reconcilia.
- **Snapshot velho:** `snapshotAgeMs > 24h` → fail-open + notificação de diagnóstico.
- **Watchdog:** FGS `specialUse` mantém o processo quente e mostra notificação persistente discreta (opcional, configurável).

### 6.4 Tela de bloqueio

- **Nativo** (XML/Views) para abrir em <100 ms sem cold start do RN.
- Dados prontos no snapshot: nome da rotina, `X de Y`, lista de pendências (máx. 5 + "+N"), horário de término, mensagem.
- Ações: "Abrir Routine" (`PendingIntent` para a MainActivity), "Voltar ao início" (`GLOBAL_ACTION_HOME`).
- Consumir `KEYCODE_BACK`; não permitir `FLAG_NOT_TOUCHABLE`.
- Reavaliar a cada 15 s e em `onPolicyChanged` (se o usuário concluir tarefas pelo app, overlay fecha sozinho).
- **Não** bloquear: launcher, SystemUI, discador/emergência, Configurações, teclado, instalador, controles de permissão, o próprio app, e a lista de exceções do usuário.

### 6.5 Permissões e manifest (resumo)

```xml
<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>
<uses-permission android:name="android.permission.PACKAGE_USAGE_STATS" tools:ignore="ProtectedPermissions"/>
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>
<uses-permission android:name="android.permission.USE_EXACT_ALARM"/> <!-- ver 6.7 -->
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>
<uses-permission android:name="android.permission.FOREGROUND_SERVICE"/>
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE"/>
<uses-permission android:name="android.permission.WAKE_LOCK"/>
<uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS"/>
<uses-permission android:name="android.permission.QUERY_ALL_PACKAGES"/>

<queries>
  <intent>
    <action android:name="android.intent.action.MAIN"/>
    <category android:name="android.intent.category.LAUNCHER"/>
  </intent>
</queries>

<service
  android:name=".blocking.BlockAccessibilityService"
  android:exported="true"
  android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
  <intent-filter>
    <action android:name="android.accessibilityservice.AccessibilityService"/>
  </intent-filter>
  <meta-data android:name="android.accessibilityservice"
      android:resource="@xml/accessibility_service_config"/>
</service>
```

`accessibility_service_config.xml`: `accessibilityEventTypes="typeWindowStateChanged|typeWindowsChanged"`, `accessibilityFeedbackType="feedbackGeneric"`, `notificationTimeout="100"`, `canRetrieveWindowContent="true"`, `accessibilityFlags="flagDefault|flagRetrieveInteractiveWindows"`.

### 6.6 Descoberta de apps

- `PackageManager.queryIntentActivities(MAIN/LAUNCHER)` para apps com ícone.
- Converter `Drawable` → PNG base64 (ou `content://` via FileProvider) para exibir no RN; cache em disco por versão do pacote.
- Metadados: `packageName`, `label`, `isSystem`, `iconUri`.
- Filtro de sistema + busca + seleção em lote.

### 6.7 Limitações reais — aparelho alvo (Poco M3 / MIUI 14 / Android 12)

| Item           | Situação no aparelho                           | Ação                                                                                |
| -------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| Android        | 12 (SDK 31)                                    | Sem _restricted settings_ (só 13+); `SCHEDULE_EXACT_ALARM` disponível               |
| RAM            | 4 GB                                           | Processo morre com facilidade → snapshot + reconciliação são obrigatórios           |
| ROM            | MIUI 14                                        | Autostart, economia agressiva e limpeza de recentes precisam de configuração manual |
| Acessibilidade | Nenhum serviço ativo (FocusForce desinstalado) | Sem concorrência de overlay                                                         |

**Checklist MIUI no onboarding** (com deep links):

1. **Autostart**: `com.miui.securitycenter/com.miui.permcenter.autostart.AutoStartManagementActivity` → permitir o Routine (atividade confirmada no aparelho).
2. **Economia de bateria**: `com.miui.powerkeeper` → Routine em "Sem restrições".
3. **Recentes**: travar o app (cadeado) para o MIUI não limpar.
4. **Pop-ups em segundo plano**: permitir (sobreposição).
5. **Otimização MIUI**: testar com ela ligada; se o serviço cair, orientar desligar a otimização para este app.
6. **Pós-reboot**: validar se o AccessibilityService volta sozinho (no MIUI às vezes precisa reabilitar) e exibir alerta se não voltar.

**Android 13+ (prevenção, caso o aparelho atualize ou você troque):**

1. _Restricted settings_: apps fora da loja exigem "Permitir configurações restritas"; em dev, `adb shell appops set <pkg> ACCESS_RESTRICTED_SETTINGS allow`.
2. _Exact alarms_: `USE_EXACT_ALARM` é restrito a alarme/calendário; `SCHEDULE_EXACT_ALARM` pode ser negado. Fallback: alarme inexato + `WorkManager` + reconciliação (o estado deriva do relógio, então minutos de imprecisão não quebram a lógica).
3. _FGS_: `specialUse` exige justificativa apenas na Play; em Android 15 há timeouts — o AccessibilityService é bindado pelo sistema e não sofre disso; o watchdog é complementar.

**Limitações assumidas:**

- **Desativar acessibilidade:** sempre possível pelo sistema. Mitigação: autenticação do dispositivo, auditoria, notificação de "bloqueador desligado". Device Owner/Shizuku/root ficam fora do escopo.
- **Split-screen/bubbles:** o overlay cobre a janela superior; alguns fabricantes permitem interagir com a outra metade. Documentar como limitação.
- **Dois bloqueadores:** overlays de serviços diferentes podem se sobrepor; manter apenas um ativo.

**Comandos úteis de desenvolvimento (spike):**

```bash
adb shell dumpsys accessibility | head -40          # serviços ativos
adb shell settings get secure enabled_accessibility_services
adb shell cmd deviceidle whitelist +com.anderson.routine
adb shell dumpsys deviceidle whitelist | grep routine
adb shell am force-stop com.anderson.routine         # simular morte do app
adb shell monkey -p com.instagram.android 1          # abrir app alvo
```

---

## 7. Frontend (React Native)

### 7.1 Stack

- RN bare + TS strict, Hermes, New Arch.
- `@react-navigation/native` v7 (bottom tabs + native stack; editores em modal/sheet).
- `react-native-reanimated`, `react-native-gesture-handler`, `@gorhom/bottom-sheet`.
- `@shopify/flash-list` (listas), `react-native-svg` (anéis de progresso), `lucide-react-native` (ícones).
- `react-native-reorderable-list` (drag & drop de tarefas).
- `@react-native-community/datetimepicker`, `date-fns` + locale pt-BR.
- `react-hook-form` + `zod` (formulários/import), `zustand`, `react-native-mmkv`.
- `react-native-notify-kit` (fork mantido do Notifee), `react-native-bootsplash` (splash), autenticação via módulo Kotlin (`BiometricPrompt`), sem biblioteca de PIN.
- Gráficos: `react-native-gifted-charts` (barras/linha) + heatmap próprio com `react-native-svg`.

### 7.2 Navegação e telas

```
Tab: Início      → Dashboard
Tab: Rotinas     → Rotinas do dia | Semana → RotinaDetalhe → TaskEditor
Tab: Listas      → Listas → ListaDetalhe → TaskEditor
Tab: Estatísticas→ Visão geral | Hábitos | Histórico
Tab: Ajustes     → Ajustes → Bloqueio | Apps bloqueados | Exceções | Permissões
                              | Backup | Segurança | Tema | Notificações | Diagnóstico
Modal global: TaskEditor, RoutineEditor, RecurrencePicker, TransferSheet,
              DatePickerSheet, PermissionWizard, PinPrompt, PauseSheet
```

**Dashboard:** data + saudação, card da rotina atual (janela, anel de progresso, X/Y), lista de tarefas com checkbox otimista, próxima rotina, próximo compromisso, tempo livre restante, status do bloqueador (ativo/pausado/erro de permissão), FAB "nova tarefa".

**Rotinas:** timeline horizontal do dia, cards por rotina com progresso e status; editar horário inline; arrastar tarefas; ações em swipe (concluir, adiar, transferir, ignorar). Preset **opcional** `Sono` (22:00–05:30) com badge de "atravessa a meia-noite"; validação de sobreposição com aviso (não bloqueio).

**TaskEditor:** título, descrição, rotina/lista, prioridade, categoria/cor/ícone, duração, hora, recorrência (presets + personalizado), obrigatória, **acumular até concluir** (só habilitado se recorrente, com aviso e teto), lembretes (5/10/15/30), checklist, observações. Mostra "atrasada há N dias" quando for `carry`.

**TransferSheet:** próxima rotina / escolher rotina / amanhã / ignorar / marcar não realizada.

**Apps bloqueados:** busca, seleção em lote, escopo (todas as rotinas / específicas / horário custom), aviso de apps de sistema.

**Permissões (wizard):** notificações → acesso de uso → acessibilidade → bateria → alarmes exatos → **autostart/bateria/recentes do MIUI** (deep links). Cada passo com status verde/vermelho e botão "Abrir configurações"; o passo de acessibilidade detecta se o serviço caiu.

**Estatísticas:** taxa diária/semanal/mensal, streak, heatmap de 90 dias, barras por rotina, tarefas não realizadas, tempo estimado x concluído.

### 7.3 Design system (referência HabitNow)

- Tokens: paleta (primária + semânticas), espaçamento 4 pt, raios 12/16/24, tipografia (título/corpo/legenda), sombras em 2 níveis.
- Componentes: `Screen`, `Card`, `ProgressRing`, `TaskRow` (checkbox animado + swipe), `Chip`, `SectionHeader`, `StatTile`, `EmptyState`, `FAB`, `SegmentedControl`, `TimeRange`, `BottomSheet`, `Snackbar`, `Skeleton`.
- Tema claro/escuro + cor de destaque configurável; contraste AA; alvos de toque ≥44 dp; suporte a fonte do sistema.
- Micro-interações: check com haptic + animação de 150 ms, progresso animado, confete **opcional** ao concluir a rotina.

### 7.4 Estado e dados

- `domain/` puro + `data/` repositórios.
- `stores/`: `useRoutineStore` (instância atual, progresso), `useSettingsStore`, `useBlockStatusStore`, `useStatsStore`.
- Toda mutação: `repository → reconcile() → snapshot → refresh seletivo`.
- Atualizações otimistas no checkbox com rollback em erro.
- **Sem React Query**: dados locais, eventos internos bastam.

### 7.5 Performance e qualidade

- FlashList com `estimatedItemSize`, memo em `TaskRow`, seletores Zustand com `shallow`.
- Cold start alvo <1,5 s; splash nativa; hidratar settings do MMKV antes de renderizar.
- `InteractionManager`/transições para queries de estatística; agregações em SQL, não em JS.
- Acessibilidade: labels, roles, foco, redução de movimento.

### 7.6 Autenticação pelo padrão do celular

**Decisão:** não existe PIN próprio do app. Ações sensíveis usam a credencial do dispositivo (PIN, desenho ou senha) via `BiometricPrompt` com `DEVICE_CREDENTIAL` ou `KeyguardManager.createConfirmDeviceCredentialIntent` (Android 12). Isso elimina hash, salt, lockout e código de recuperação — o sistema já faz tudo isso.

**Protege:** pausar o bloqueio, alterar apps bloqueados/exceções/regras, desativar ou editar uma rotina em andamento, restaurar backup e exportar diagnóstico.

**Pré-requisito:** `KeyguardManager.isDeviceSecure == true`. Sem bloqueio de tela, o onboarding explica e a pausa fica indisponível (o app continua funcionando; o bloqueio não pode ser pausado). Não há "esqueci a senha": a recuperação é a do próprio Android.

| Aspecto          | Decisão                                                                                                          |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| Prompt           | `BiometricPrompt` (`BIOMETRIC_WEAK` + `DEVICE_CREDENTIAL`), nativo no módulo Kotlin, com título/subtítulo claros |
| Fallback         | `KeyguardManager` quando o aparelho não tem biometria; nunca cai para "sem autenticação"                         |
| Frequência       | re-prompt a cada ação protegida; janela de 60 s para não pedir duas vezes na mesma tela                          |
| Cancelamento     | tratado como negação: a ação não acontece, sem erro agressivo                                                    |
| Auditoria        | `block_events` grava pausa/alteração com timestamp e motivo                                                      |
| Falha do sistema | ação permanece bloqueada (fail-closed)                                                                           |

Fluxo de pausa: overlay mostra "Pausar bloqueio" → abre o app (allowlist) na tela de pausa → `BiometricPrompt` → escolhe 15/30/60 min → snapshot recebe `pausedUntil` → overlay some e notificação mostra o tempo restante. Sem pausa permanente e com limite diário (padrão 2).

**Não protege** (limitação do Android, assumida): desinstalar o app, desativar acessibilidade nas Configurações, limpar dados pelo sistema. A credencial é barreira contra impulso, não contra acesso físico com conhecimento técnico.

---

## 8. DevOps

### 8.1 GitFlow (obrigatório)

| Branch           | Origem    | Destino            | Uso                                                        |
| ---------------- | --------- | ------------------ | ---------------------------------------------------------- |
| `main`           | —         | —                  | Produção; só merge de `release/*`/`hotfix/*`; tag `vX.Y.Z` |
| `develop`        | `main`    | —                  | Integração; recebe PRs de features                         |
| `feature/<slug>` | `develop` | `develop`          | Trabalho novo (squash merge)                               |
| `release/X.Y.Z`  | `develop` | `main` + `develop` | Estabilização, bump de versão, QA final                    |
| `hotfix/X.Y.Z`   | `main`    | `main` + `develop` | Correção urgente em produção                               |

- Nunca commitar direto em `main`/`develop`; PR obrigatório com CI verde (branch protection + required checks).
- Conventional Commits + `commitlint` via `lefthook`; template em `.github/pull_request_template.md`.
- Checklist completo, versionamento e back-merge: `docs/gitflow.md`.
- `.editorconfig`, Prettier, ESLint flat, `tsc --noEmit`; Kotlin com `ktlint` + `detekt`.
- ADRs em `docs/adr/NNN-titulo.md`; `project.md` = requisitos, `PLAN.md` = execução, `AGENTS.md` = regras de código.

### 8.2 Automação local (`Makefile`)

```make
bootstrap:      npm ci && cd android && ./gradlew --version
android:        npm run android
dev:            npm start -- --reset-cache
test:           npm test -- --coverage
lint:           npm run lint && npm run typecheck && npm run ktlint
apk:            cd android && ./gradlew assembleRelease
install:        adb install -r android/app/build/outputs/apk/release/app-release.apk
devices:        adb devices -l
e2e:            maestro test e2e/
logs:           adb logcat -s Routine BlockPolicy AccessibilityService
```

### 8.3 CI/CD (GitHub Actions)

| Workflow      | Gatilho                                                                                       | O que faz                                                                                                                        |
| ------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`      | PR para `main`/`develop`/`release/**`/`hotfix/**`; push em `develop`/`feature/**`/`hotfix/**` | preflight → JS (lint, typecheck, testes) · Kotlin (ktlint/detekt) · unit Android · APK debug · limite de 100 linhas · commitlint |
| `develop.yml` | push em `develop`                                                                             | APK debug como artifact (14 dias) — CD contínuo para teste                                                                       |
| `release.yml` | tag `v*` ou `workflow_dispatch`                                                               | APK release assinado, `SHA256SUMS`, GitHub Release; pré-release para RC                                                          |
| `e2e.yml`     | manual + noturno                                                                              | emulador API 31 + Maestro; API 34 semanal                                                                                        |

- Jobs detectam se `package.json`/`android/gradlew` existem e **pulam com aviso** durante o bootstrap (CI verde desde o primeiro commit).
- Cache npm + Gradle; meta de pipeline PR < 12 min.
- CD local: `make install` (`adb install -r`) após `make apk`.
- Branch protection em `main`/`develop`: PR obrigatório, CI verde, sem force-push.

### 8.4 Build, assinatura e distribuição

- Identidade: **`dev.anderson.rotina`** e nome de exibição **Rotina** (decididos em 2026-12-02, antes do primeiro install).
- JDK 21 (toolchain 17), SDK 35, `compileSdk 35`, `minSdk 29` (Android 10), `targetSdk 35`, ABI `arm64-v8a` (+ `x86_64` no debug para emulador).
- Variantes: `debug` e `release` assinada e minificada (R8); `applicationIdSuffix .debug` e ícone dedicado são melhoria futura (não implementados no scaffold).
- Keystore de release **fora do repo**; em CI via secret base64. **Backup offline do keystore + senhas** (perder = só reinstalar, perdendo dados).
- `versionCode = MAJOR*10000 + MINOR*100 + PATCH`; `versionName` = tag. Fonte única em `version.properties`.
- Instalação: `adb install -r` (preserva dados) ou GitHub Release privado. Sem Play Store.
- Checklist pós-build no aparelho: permissões, acessibilidade, autostart/bateria do MIUI, alarme de teste, reboot, bloqueio de 5 apps.

### 8.5 Banco e backup

- Migrações versionadas (`PRAGMA user_version`), forward-only, com snapshot antes de migrar.
- Export: `VACUUM INTO` (cópia consistente) + JSON de metadados; import com validação `zod`.
- Backup automático diário para pasta escolhida via SAF (WorkManager/HeadlessJS), mantendo 7 cópias.
- Exportação opcional criptografada (AES-GCM) com passphrase digitada no ato do export + checksum. A credencial do dispositivo **não** serve para derivar chave (o Android não expõe o PIN).
- **Restauração testada** em emulador antes de confiar.

### 8.6 Observabilidade (local, sem telemetria)

- Logger em anel (10 mil linhas) com níveis e tags (`routine`, `policy`, `native`).
- `exportDiagnostics()` gera JSON: versões, device/ROM, status de permissões, idade do snapshot, últimos 200 `block_events`, últimas linhas de log, contagens do banco.
- Tela "Diagnóstico" nos Ajustes: saúde do bloqueador, próximo alarme, snapshot, "testar bloqueio" (abre um app de teste).
- **Sem** crash reporting remoto (offline). Se necessário, export manual.

### 8.7 Estratégia de testes

| Camada   | Ferramenta                          | O que cobre                                                                                          |
| -------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Domínio  | Jest                                | máquina de estados, recorrência, transferências, estatísticas, avaliação de política                 |
| Dados    | Jest + `better-sqlite3` (mesmo SQL) | migrações, invariantes, agregações                                                                   |
| Nativo   | JUnit + Robolectric                 | `PolicyEngine`, janelas, allowlist, snapshot parsing                                                 |
| Ponte    | Jest (mock do TurboModule)          | contrato, serialização, versão do schema                                                             |
| UI       | Testing Library RN                  | telas críticas (dashboard, editor, transfer)                                                         |
| E2E      | Maestro (emulador)                  | criar rotina/tarefa, concluir, transferir, navegar                                                   |
| Bloqueio | **Manual roteirizado no aparelho**  | abrir 5 apps, tela apagada, reboot, modo economia, split-screen, pausa com credencial do dispositivo |

Automação do bloqueio (script adb): abrir pacote com `adb shell monkey -p <pkg> 1`, verificar overlay via `uiautomator dump`, desligar tela com `input keyevent 26`. Documentar em `docs/manual-test-blocking.md`.

### 8.8 Quality gates (Definition of Done global)

- `tsc` 0 erros, ESLint 0 erros no código novo.
- Cobertura `domain/` ≥85%, `PolicyEngine` ≥90%.
- Nenhum `any` em `domain/` e `data/`.
- Nenhum arquivo de código acima de **100 linhas** (`scripts/check-file-size.sh`); funções ≤40.
- Fluxo crítico coberto por Maestro.
- Migração testada em banco com dados da versão anterior.
- Checklist manual de bloqueio executado no aparelho real.
- PR no GitFlow correto, Conventional Commits, CI verde.
- `PLAN.md`/ADRs/`AGENTS.md` atualizados quando a decisão mudar.

---

## 9. Roadmap por fases

### Fase 0 — Spike do bloqueador (1,5 semana) 🟡 em andamento — `Block` comprovado no aparelho

| #   | Tarefa                                                                                                          | Entregável                   |
| --- | --------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| 0.1 | Criar RN bare + Kotlin hello world                                                                              | app roda no aparelho         |
| 0.2 | AccessibilityService que loga o pacote em foreground                                                            | logcat confiável             |
| 0.3 | Overlay `TYPE_ACCESSIBILITY_OVERLAY` cobrindo um app de teste                                                   | bloqueio visível e funcional |
| 0.4 | Testar no Poco M3/MIUI: tela apagada, reboot, autostart, economia de bateria, limpeza de recentes, split-screen | relatório de limitações      |
| 0.5 | Rodar 12 h com tela apagada e medir sobrevivência do serviço/snapshot                                           | dados de resiliência         |
| 0.6 | Decidir fallback (overlay vs Activity), confirmar `minSdk`, `targetSdk` e `applicationId`                       | ADR-07 atualizado            |

**Go/no-go:** se o overlay não cobrir o app de forma estável no MIUI, reavaliar escopo (Shizuku/Device Owner) antes de seguir.

**Status (2026-12-02) — go parcial, sem mudança de escopo:**

- ✅ 0.1 App RN bare rodando no Poco M3 (`dev.anderson.rotina`).
- ✅ 0.2 `BlockAccessibilityService` decidindo pelo pacote em foreground (Instagram/YouTube → `Block`; launcher/Configurações → `Allow`).
- ✅ 0.3 Overlay `TYPE_ACCESSIBILITY_OVERLAY` cobrindo Instagram/YouTube, persistente (BACK consumido pelo código; teste manual pendente).
- ✅ Snapshot JSON em disco (seed demo em debug), `PolicyEngine` puro com fail-open e allowlist nativa; **15 testes JUnit**; CI verde (PR #2, `d9e2d40`).
- ⏳ 0.4 **Parcial:** overlay no Instagram confirmado após o rename, mas instável quando chegam eventos `Allow` de outros pacotes; `am force-stop` **desativa** a acessibilidade no MIUI (fail-open). Pendem BACK, tela apagada, reboot, autostart/bateria/recentes e split-screen.
- ⏳ 0.5 **Pendente:** resistência de 12 h com tela apagada.
- ✅ 0.6 Overlay confirmado viável (sem fallback Activity por ora); `minSdk 29`, `targetSdk` atual e `applicationId = dev.anderson.rotina` confirmados.
- 🔴 **Achados para a Fase 4 (2026-12-02):** esconder overlay apenas quando o pacote bloqueado sair de foreground; detectar acessibilidade desativada por `force-stop` e pedir reativação (watchdog não basta). Ver `docs/spike-blocking.md`.

### Fase 1 — Fundação (2 semanas)

- Estrutura de pastas, TS strict, ESLint/Prettier, husky/lefthook.
- Tema/tokens, componentes base, navegação com 5 tabs, splash.
- SQLite + migrações + repositórios + seed de desenvolvimento.
- `reconcile()` esqueleto + Zustand + eventos.
- Dashboard com dados reais do banco (ainda sem editor completo).
- CI com jobs 1–4 verdes.

**Status (2026-12-02) — concluída na branch `feature/foundation`:**

- ✅ Estrutura `core`/`domain`/`data`/`features`/`ui`/`app`, TS strict, ESLint sem errors, `scripts/check-file-size.sh` OK.
- ✅ Tema/tokens, 11 componentes base, navegação com 5 tabs (`RootNavigator`), splash + erro de boot.
- ✅ SQLite (`op-sqlite`), migrações 001–003 idempotentes por `PRAGMA user_version`, repositórios, seed de dev.
- ✅ `reconcile(now, deps)` puro (catch-up por `local_date`), Zustand (`dashboard.store`), eventos de reconciliação.
- ✅ Dashboard com dados reais (rotina atual/próxima, progresso, tarefas) e telas placeholder das demais tabs.
- ✅ Testes: 15 suítes / 82 testes (domínio 100% de cobertura; dados com `better-sqlite3` em memória; App/splash).
- ✅ Gates: `npm run ci` verde (size + lint + typecheck + test --coverage).
- ⏳ **Follow-ups para a Fase 2:** reconciliar ao voltar do background (`AppState` → `reconcile` + bump, sem timer); ligar `deriveRoutineState` na UI; `ON CONFLICT` de `upsertInstance` não deve sobrescrever `state`; `index.ts` público por feature; remover dependências ainda não importadas (mmkv, bottom-sheet, flash-list, gifted-charts, reorderable-list, bootsplash, datetimepicker, react-hook-form, zod) ou justificá-las por fase.
- ⚠️ Build Android local: `assembleDebug` exige um JDK completo no toolchain (JRE `java-21-openjdk-amd64` do sistema não tem `javac`); usar `JAVA_HOME` apontando para o Temurin 21. Ajustar a máquina/CI, não o repositório.

### Fase 2 — Rotinas, tarefas, recorrência (3,5 semanas)

- CRUD de rotinas (3 padrão: `Manhã`, `Tarde`, `Noite`) + **preset opcional** `Sono 22:00–05:30` + horários + ativar/desativar.
- Suporte a janela que cruza a meia-noite + validação de sobreposição (aviso, não bloqueio).
- CRUD de tarefas, subtarefas, prioridade, cor/ícone, duração, obrigatoriedade.
- Materialização de recorrência + presets + personalizado + testes.
- Política `missed` × `accumulate` por tarefa + teto de acúmulo + UI "atrasada há N dias".
- Conclusão/desmarcação, drag & drop, duplicar.
- Transferência manual (5 opções) + automática entre rotinas do dia; `missed`/`carry` no fim do dia.
- Listas independentes.
- Dashboard refletindo progresso em tempo real.

### Fase 3 — Notificações (1,5 semana)

- NotifyKit (fork do Notifee) + canais + permissão `POST_NOTIFICATIONS` (Android 13+; no aparelho atual não é necessária).
- Lembretes por tarefa (offset), início/fim de rotina, pendências, "todas concluídas".
- Reagendamento em boot/mudança de hora/edição.
- Tela de configuração de notificações + testes com app fechado.

**Status (2026-12-06) — PR 1 aberto (`feature/notifications-foundation`):**

- Spec detalhada em `docs/fase-3-notificações.md`.
- ✅ `react-native-notify-kit@10.10.2` instalado e build debug verde no RN 0.88.1 (JDK 21); manifesto merged traz `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`, `RECEIVE_BOOT_COMPLETED`, receivers de boot/alarme e `NotifeeInitProvider`.
- ✅ Canais `rotina-tasks`/`rotina-routines`, status de permissão (notificação, alarme exato, bateria) e notificação de teste na tela de Ajustes.
- ✅ `INTERNET` removida do manifesto **release** (`android/app/src/release/AndroidManifest.xml`); o debug mantém para o Metro.
- ✅ Testes: 41 suítes / 218 testes; `make ci` verde.
- ⏳ Pendente: agendamento (`plan.ts`/serviço), lembretes no editor de tarefa, switches, resync em boot/mudança de hora e validação no aparelho (PRs 2–5 do plano).

### Fase 4 — Bloqueador em produção (4 semanas)

- `PolicyEngine` + snapshot atômico + testes JUnit (inclui janela `Sono` atravessando a meia-noite).
- Seleção de apps (catálogo, ícones, busca, escopo) + exceções.
- Overlay completo (dados, ações, reavaliação), allowlist de sistema.
- Alarmes de fronteira + boot + time change + reconciliação.
- Wizard de permissões com status real + deep links MIUI (autostart, bateria, recentes, pop-ups).
- Pausa com credencial do dispositivo (fluxo do app) + auditoria + limite diário.
- Watchdog FGS + notificação de saúde + alerta se acessibilidade cair.
- Integração com o motor de rotinas (relock, desbloqueio imediato).
- Teste de resistência: 24 h com uso normal, reboot no meio, app forçado a parar.

### Fase 5 — Estatísticas, backup e polimento (2,5 semanas)

- Histórico, heatmap, streaks, taxas, gráficos, métrica de tarefas atrasadas (`carry`).
- Backup/restore local (SAF) + export/import + criptografia opcional.
- Autenticação pelo dispositivo: `BiometricPrompt`/`Keyguard` nativo, re-prompt e tratamento de aparelho sem bloqueio de tela.
- Temas/cores/sons, ajustes de dias e horários.
- Onboarding final, empty states, acessibilidade, revisão de performance.
- Manual do usuário (passo a passo MIUI por tela) e checklist de release.

---

## 10. Matriz de aceitação → validação

| #   | Critério (`project.md` §15)                                                     | Fase  | Como validar                                                |
| --- | ------------------------------------------------------------------------------- | ----- | ----------------------------------------------------------- |
| 1   | Rotinas manhã/tarde/noite (+ preset opcional `Sono`) com horários independentes | 2     | Jest (motor, wrap) + Maestro (CRUD)                         |
| 2   | Tarefas dentro de cada rotina                                                   | 2     | Maestro + teste de repositório                              |
| 3   | Tarefas recorrentes                                                             | 2     | Tabela de casos RRULE + idempotência                        |
| 4   | Listas independentes                                                            | 2     | Maestro + invariantes                                       |
| 5   | Transferência manual entre rotinas                                              | 2     | Jest + Maestro                                              |
| 6   | Transferência automática de pendentes                                           | 2     | Jest (fim de rotina) + teste manual                         |
| 6b  | Recorrente `accumulate` acumula; `missed` não                                   | 2     | Jest (casos diário/semanal/mensal) + Maestro                |
| 7   | Apps efetivamente bloqueados                                                    | 4     | Manual roteirizado (5 apps)                                 |
| 8   | Liberação imediata ao concluir obrigatórias                                     | 4     | Manual: concluir via app com overlay aberto → fecha em ≤2 s |
| 9   | Rebloqueio ao começar a próxima rotina                                          | 4     | Manual: simular fronteira/relógio                           |
| 10  | Notificações com app fechado                                                    | 3     | Manual com app morto + reboot                               |
| 11  | Dados persistem após fechar/reiniciar                                           | 1–2   | Manual + teste de migração                                  |
| 12  | Funciona sem internet                                                           | todas | Modo avião durante E2E manual                               |

---

## 11. Riscos e mitigações

| Risco                                               | Prob. | Impacto | Mitigação                                                                                                                                                                                                                                             |
| --------------------------------------------------- | ----- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overlay não cobre o app no aparelho                 | Média | Crítico | Spike Fase 0; fallback Activity full-screen; testar split-screen                                                                                                                                                                                      |
| OEM mata o serviço (MIUI + 4 GB)                    | Alta  | Alto    | **Observado em 2026-12-02 no Poco M3/MIUI 14:** `am force-stop` desativa a acessibilidade nesse aparelho. Autostart, bateria sem restrições, lock nos recentes, watchdog FGS, detecção/reativação na Fase 4, reconciliação por relógio, teste de 24 h |
| MIUI não reativa o AccessibilityService após reboot | Média | Alto    | Detectar no boot + notificação com deep link; validar na Fase 0                                                                                                                                                                                       |
| Aparelho sem bloqueio de tela                       | Baixa | Médio   | Onboarding detecta `isDeviceSecure`; pausa fica indisponível, bloqueio continua                                                                                                                                                                       |
| MIUI restringe pop-up em background                 | Média | Alto    | Passo no onboarding + fallback Activity full-screen                                                                                                                                                                                                   |
| Exact alarms negados (Android 13+)                  | Média | Médio   | Fallback inexato + WorkManager + reconcile-on-open                                                                                                                                                                                                    |
| Usuário desativa acessibilidade                     | Certa | Médio   | Autenticação do dispositivo, auditoria, notificação semanal; limitação documentada                                                                                                                                                                    |
| Snapshot desatualizado                              | Média | Alto    | Escrita atômica, idade máxima 24 h, fail-open + alerta                                                                                                                                                                                                |
| Acúmulo infinito de tarefas                         | Média | Médio   | Teto `max_carry_days` (7) + aviso + métrica de atrasadas                                                                                                                                                                                              |
| Divergência TS × Kotlin na política                 | Média | Alto    | Espelho TS para teste, casos compartilhados, `schemaVersion`                                                                                                                                                                                          |
| Scope creep (paridade HabitNow)                     | Alta  | Médio   | MoSCoW: Must = 12 critérios; resto em backlog                                                                                                                                                                                                         |
| Recorrência gerar duplicatas                        | Média | Alto    | `UNIQUE(task_id, origin_date, kind)` + materialização idempotente                                                                                                                                                                                     |
| Complexidade de DST/virada de dia                   | Média | Médio   | Testes com fake clock; snapshot cobre amanhã                                                                                                                                                                                                          |
| Perda de dados/keystore                             | Baixa | Crítico | Backup automático + keystore offline + restore testado                                                                                                                                                                                                |
| Performance com 1 ano de ocorrências                | Baixa | Médio   | Índices, agregação em SQL, paginação de histórico                                                                                                                                                                                                     |

### Escopo MoSCoW

- **Must:** navegação, rotinas (preset opcional `Sono`), tarefas, recorrência, listas, transferências, `missed`/`accumulate`, bloqueador, autenticação do dispositivo, notificações, persistência offline, dashboard.
- **Should:** estatísticas, backup, pausa configurável, tema escuro, biometria.
- **Could:** sons, cores custom, widgets, exportação CSV, confete.
- **Won't (agora):** nuvem, multiusuário, iOS, Play Store, wearable.

---

## 12. Próximos 7 dias (ação)

> **Atualização 2026-12-02:** itens 1–4 e 8 concluídos (scaffold e spike de bloqueio mergeados em `develop` — PRs #1 e #2); item 5 **parcial** (overlay cobre Instagram/YouTube; latência não medida); 6–7 **pendentes** (resistência/MIUI: tela apagada, reboot, autostart, 12 h) — ver status da Fase 0 em §9.

1. **Ambiente confirmado** via `adb`: Poco M3, Android 12/MIUI 14, 4 GB, patch 2023-03. Sem root; sideload via `adb`.
2. **Base de engenharia criada neste commit**: `AGENTS.md`, `docs/rules/*`, agentes/commands do OpenCode, GitFlow, CI/CD, limite de 100 linhas.
3. Scaffold RN bare com `applicationId = dev.anderson.rotina` (nome confirmado) e build no aparelho conectado.
4. Serviço mínimo de acessibilidade logando o pacote em foreground; validar com Instagram e YouTube.
5. Overlay `TYPE_ACCESSIBILITY_OVERLAY` cobrindo os dois apps; medir latência de abertura→overlay.
6. Aplicar a configuração MIUI (autostart, bateria, recentes) e testar tela apagada, reboot e `am force-stop`.
7. Rodar 12 h de resistência e escrever `docs/spike-blocking.md` com os resultados + decisão overlay vs Activity.
8. Abrir o primeiro PR real (feature branch → develop) para calibrar agentes, CI e revisão; só então iniciar a Fase 1.

**Definição de pronto da Fase 0:** overlay cobre o app em <300 ms; serviço sobrevive 12 h de tela apagada; estado é reconstruído após reboot; relatório com limitações do MIUI escrito.

---

## 13. Decisões fechadas e questões remanescentes

### 13.1 Fechadas (2026-12-01)

| Pergunta                    | Resposta                                                 | Efeito no plano                                                       |
| --------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------- |
| Aparelho/Android            | Poco M3, MIUI 14, Android 12                             | Checklist MIUI obrigatório; spike no aparelho                         |
| FocusForce                  | **Desinstalado**                                         | Sem concorrência de overlay; uma tarefa a menos na Fase 0             |
| Rotina noturna              | **Opcional** (preset `Sono`)                             | Motor suporta wrap; seed não cria a rotina                            |
| Pendências na última rotina | **Não realizada** se recorrente; flag **acumular**       | `carry_over_policy`; acúmulo **só para recorrentes**, teto 7 dias     |
| Autenticação                | **Padrão do celular**                                    | `BiometricPrompt`/`Keyguard`; sem PIN/hash/recuperação próprios       |
| Nome do app                 | “Ritmo” soava como app de música                         | **Rotina** (decidido em 2026-12-02)                                   |
| Pacote                      | `com.anderson.routine` e `dev.anderson.ritmo` reprovados | **Decidido:** `dev.anderson.rotina`                                   |
| `minSdk`                    | 29 no scaffold                                           | **Confirmado:** 29 (Android 10); `targetSdk`/`compileSdk` inalterados |

### 13.2 Ainda precisam de decisão

1. **Sono:** quando criada, deve bloquear apps (proposta: sim)?
2. **Teto de acúmulo:** 7 dias é razoável (`0` = ilimitado)?
3. **Rotina sem tarefas obrigatórias:** nunca bloquear (proposta) ou bloquear mesmo assim?
4. **Desmarcar após desbloquear:** relock imediato (proposta) ou manter liberado até o fim da janela?
5. **Backup:** pasta local via SAF basta ou quer exportação manual para outro serviço?
6. **Idioma:** pt-BR apenas (proposta) ou preparar i18n desde já?

---

## 14. Processo de engenharia (agentes, padrão, GitFlow, CI/CD)

O processo é **executável**, não só documentado:

| Artefato                                         | Papel                                                                        |
| ------------------------------------------------ | ---------------------------------------------------------------------------- |
| `AGENTS.md` + `docs/rules/*.md`                  | Regras carregadas por qualquer agente (arquitetura, estilo, testes, handoff) |
| `.opencode/agents/orchestrator.md`               | Agente primário: planeja, cria branch, delega, valida gates                  |
| `.opencode/agents/{frontend,backend,test,qa}.md` | Especialistas com permissões próprias                                        |
| `.opencode/commands/{feature,review,ship}.md`    | Pipeline reutilizável (`/feature`, `/review`, `/ship`)                       |
| `docs/gitflow.md` + `.github/workflows/*`        | Branches, releases e CI/CD                                                   |
| `scripts/check-file-size.sh`                     | Falha o build se algum arquivo passar de 100 linhas                          |

**Padrão de projeto:** monólito modular com **vertical slices** por feature e portas/adaptadores na borda (SQLite e Kotlin são detalhes de infraestrutura). Escolhido por ser o menor overhead que ainda separa domínio puro, dados, UI e nativo — sem monorepo, sem Nx, sem camadas cerimoniais.

```
src/
  app/        bootstrap, navegação, providers (composition root)
  core/       clock, ids, result, erros, eventos (sem React/SQLite)
  domain/     motores puros: recurrence, routine-state, policy, stats
  data/       sqlite, migrações, repositórios (adapters)
  native/     spec do TurboModule + wrapper tipado
  features/   dashboard, routines, tasks, lists, stats, settings, blocking
  ui/         design system (tokens + primitivas)
  lib/        datas, rrule, logger
android/.../  core · policy · blocking · schedule · notifications · watchdog · bridge
```

**Handoff:** o orquestrador delega em ordem `backend → frontend → test → qa`; cada agente recebe contexto completo (arquivos, critérios de aceite, contratos) e devolve “o que mudou, o que validou, o que falta”. QA tem poder de veto e devolve para o especialista responsável. Nenhum agente faz commit/push sem autorização explícita.
