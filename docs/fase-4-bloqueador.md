# Spec — Fase 4: Bloqueador em produção

Status: **decisões confirmadas; pronta para implementação em etapas**
Data: 2026-12-07
Base: `PLAN.md` §6, §7.2, §7.6 e §9 (Fase 4); `project.md` §6; `docs/spike-blocking.md`
Objetivo: bloquear apps de verdade, no aparelho real, com o JS morto, sobrevivendo a
tela apagada, reboot, mudança de hora e MIUI — sem nunca travar o celular.

---

## 1. Diagnóstico de prontidão

### O que já existe

- Fase 0 provou `AccessibilityService` + overlay `TYPE_ACCESSIBILITY_OVERLAY` no Poco M3.
- `PolicyEngine` v1, `SnapshotStore` com escrita atômica (`tmp` + `rename`), fail-open por
  idade/schema e `NativeAllowlist` de sistema; 16 testes JUnit.
- Snapshot v1 com `instances` (janela, progresso, pendentes, mensagem) e `pausedUntil`.
- Fase 2: ocorrências materializadas, `reconcile(now)`, conclusão/desmarcação e transferência.
- Fase 3: NotifyKit, HeadlessJS de mudança de hora, canais e preferências.
- Banco: tabelas `blocked_apps` e `block_events` (auditoria) já criadas; repositório de apps
  existente, mas destrutivo (`DELETE` + inserts sem transação).
- App já tem `QUERY_ALL_PACKAGES` e `<queries>` de launcher no manifesto.

### Lacunas para a Fase 4

- **Não existe `src/native`**: nenhuma ponte JS ↔ Kotlin; o snapshot só é semeado em debug.
- Snapshot v1 não representa escopo por app, exceções do usuário nem janelas personalizadas.
- Overlay esconde ao receber qualquer evento `Allow` de outro pacote (bug confirmado no spike).
- Não há alarmes de fronteira, `BOOT_COMPLETED`, resync após reboot nem watchdog.
- Não há catálogo de apps, tela de seleção, exceções, escopos, pausa, autenticação nem wizard.
- `block_events` nunca é escrito; não há ingestão da auditoria nativa.
- `BlockingStatusCard` é placeholder (“Em breve”).
- `targetSdk 36` (Android 16) com aparelho Android 12: o código precisa cobrir permissões
  novas (FGS type, `POST_NOTIFICATIONS`, exact alarms) mesmo sem exercitá-las no Poco M3.

### Achados do spike que esta fase fecha

| Achado (2026-12-02)                                        | Etapa  |
| ---------------------------------------------------------- | ------ |
| Overlay some com evento `Allow` de pacote não transiente   | 3      |
| `am force-stop` desativa acessibilidade no MIUI            | 9      |
| BACK físico, tela apagada, reboot e split-screen pendentes | 3/8/11 |
| Snapshot só existe em debug; release não tem política      | 1/2    |
| Sem detecção de acessibilidade desligada                   | 9      |
| Sem teste de 12 h/24 h                                     | 11     |

### Restrições do aparelho alvo

- Poco M3 / MIUI 14 / Android 12 / 4 GB: morte de processo e restrição de background são o
  cenário normal, não exceção. Snapshot + reconciliação por relógio continuam sendo a base.
- `am force-stop` e “limpar recentes” podem matar o app: o bloqueio nunca depende do JS vivo;
  quando o sistema desativa a acessibilidade, o app alerta e pede reativação.

---

## 2. Escopo

### Dentro

- Ponte TurboModule tipada (status, snapshot, catálogo, permissões, autenticação, diagnóstico).
- Snapshot v2 escrito pelo JS, lido pelo Kotlin, com escopos e exceções resolvidos em segmentos.
- Correção do ciclo de vida do overlay + reavaliação por arquivo e período curto.
- Catálogo de apps com ícones, busca, seleção em lote, escopo e exceções.
- Pausa com credencial do dispositivo, limite diário e auditoria.
- Alarmes de fronteira, boot, mudança de hora/data e reconciliação headless.
- Watchdog FGS + notificação de saúde + alerta quando a acessibilidade cai.
- Wizard de permissões com status real e deep links (MIUI + Android).
- Teste de resistência de 24 h, reboot no meio e `force-stop`.

### Fora

- Device Owner, Shizuku, root ou bloqueio de desinstalação.
- Bloqueio por `UsageStatsManager` como mecanismo principal (acessibilidade é a fonte).
- Bloqueio de apps em split-screen além do que o overlay cobre (limitação documentada).
- Estatísticas de bloqueio, backup, temas e PIN próprio (Fase 5; credencial é a do sistema).
- Configurar “pausa para sempre” ou pausa sem credencial.
- iOS.

---

## 3. Modelo funcional

### 3.1 Catálogo e seleção

- Lista apps com activity `MAIN`/`LAUNCHER`; exibe ícone, nome e pacote.
- Busca por nome/pacote, filtro “mostrar apps de sistema”, seleção em lote.
- Apps de sistema podem ser selecionados, mas o aviso da UI recomenda exceções.
- O próprio app, launcher, SystemUI, discador/emergência, Configurações, teclado, instalador e
  permission controller **nunca** são bloqueados, mesmo se selecionados (allowlist nativa).
- Ícones em cache por pacote + `versionCode`; entrega ao RN por `content://` (FileProvider).
- Sem rede: catálogo vem do `PackageManager`.

### 3.2 Escopos e exceções

Escopo é **por app** (coluna `blocked_apps.scope`). **Confirmado:** `schedule` estreita o
bloqueio dentro de rotina ativa; não cria bloqueio independente.

| Escopo     | Semântica                                                                                                                               |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `all`      | Bloqueia em toda rotina ativa com pendência obrigatória.                                                                                |
| `routines` | Bloqueia apenas nas rotinas selecionadas em `blocked_app_routines`.                                                                     |
| `schedule` | Bloqueia somente dentro das janelas de `blocked_app_windows`, **e** quando há rotina ativa com pendência (não bloqueia fora de rotina). |

- **Exceção** (`blocking_exceptions`) vence qualquer escopo e entra no `allowlist` do snapshot.
- App desabilitado (`enabled = 0`) não bloqueia e não gera segmento.
- Janela personalizada: dias da semana (segunda = bit 0), `start_min`/`end_min` locais;
  `end_min < start_min` cruza a meia-noite e pertence ao dia de início.
- Sem rotina ativa, gap ou rotina sem tarefa obrigatória: **não bloqueia** (regra 6 do
  `project.md`). Escopo `schedule` só estreita a janela, nunca cria bloqueio fora de rotina.
- Rotina desabilitada nunca bloqueia.

### 3.3 Resolução em segmentos (JS → snapshot)

O JS resolve toda a complexidade (fuso, DST, virada de dia, escopos, exceções) e grava
**segmentos absolutos**:

1. Buscar instâncias que intersectam `[now - 1 h, now + 36 h]`.
2. Para cada instância bloqueante com `requiredTotal > 0`:
   - pacotes `all` + pacotes `routines` da rotina + pacotes `schedule` cuja janela intersecta
     o intervalo da instância;
   - remover exceções e apps desabilitados;
   - dividir o intervalo nos limites das janelas personalizadas;
   - descartar segmentos sem pacotes.
3. Ordenar por `start`; limitar a 200 segmentos e 500 pacotes por segmento (logar descarte).
4. Incluir `requiredTotal`, `requiredPending`, `pendingTitles` e `message` atuais.
5. Gravar via ponte (validação + `tmp`/`rename` no Kotlin).

Consequências:

- **Kotlin não calcula fuso, meia-noite nem DST.** Só compara epoch millis.
- Se o JS morrer, o snapshot continua válido até 24 h e cobre a noite seguinte.
- Concluir/desmarcar tarefa exige regenerar o snapshot (ver §4.6). Simples e determinístico.

### 3.4 Avaliação nativa

```
evaluate(now, pkg, snapshot):
  allow se pkg ∈ NativeAllowlist
  allow se snapshot ausente, schema ≠ 2 ou idade > 24 h          (fail-open)
  allow se pkg ∈ snapshot.allowlist                              (exceções do usuário)
  allow se pausedUntil != null && now < pausedUntil              (pausa)
  segmentos ativos = segments onde start <= now < end
  allow se nenhum segmento ativo                                 (sem rotina/gap)
  allow se pkg ∉ packages de nenhum segmento ativo               (não selecionado)
  block se algum segmento ativo com pkg ∈ packages e requiredPending > 0
  allow se todos os segmentos ativos com pkg têm requiredPending = 0
```

- Sobreposição: bloqueia se **qualquer** segmento ativo com o pacote tiver pendência;
  o overlay mostra o segmento de menor `start` (consistente com o dashboard).
- Cada decisão carrega `reason` para overlay, status e auditoria (`PENDING_REQUIRED`,
  `ALL_REQUIRED_DONE`, `NO_ACTIVE_SEGMENT`, `NOT_SELECTED`, `PAUSED`, `STALE`, `EXCEPTION`).
- `pausedUntil` é global; expira sozinho mesmo sem JS.

### 3.5 Overlay

- **Foreground:** só `TYPE_WINDOW_STATE_CHANGED` muda o pacote em foreground. Eventos de
  pacotes transientes (IME, SystemUI, securitycenter, instalador, permission controller, o
  próprio app) são ignorados. `TYPE_WINDOWS_CHANGED` apenas reavalia o foreground conhecido.
- **Esconder:** somente quando o pacote bloqueado sai de foreground (outro app real, launcher
  ou Configurações) ou quando a política passa a permitir (tarefas concluídas, pausa, snapshot
  novo). Evento `Allow` de outro pacote **não** esconde o overlay.
- **Reavaliação:** `FileObserver` no `policy_snapshot.json` (debounce ~200 ms) + polling de
  15 s **somente com overlay visível** + reavaliação em `ACTION_SCREEN_ON`. Nenhum estado de
  rotina/bloqueio mantido em memória como fonte de verdade.
- **Conteúdo:** app bloqueado, rotina, `X de Y`, pendentes (máx. 5 + “+N”), término, mensagem,
  botão “Abrir Rotina”, “Voltar ao início” e “Pausar bloqueio”.
- BACK é consumido pelo overlay; `onInterrupt`/`onUnbind`/`onDestroy` removem a view.
- Se a janela bloqueada continua em foreground, não recria o overlay a cada evento; só atualiza
  os textos quando o segmento/estado muda.
- Ao abrir o app (allowlist), o overlay some; ao voltar ao app bloqueado, reaparece (relock).

### 3.6 Pausa

- Só pela tela de pausa no app; overlay abre `rotina://pause`.
- Durações **15, 30 ou 60 min**; limite diário **configurável** em Ajustes (padrão **2
  pausas por dia local**, contadas em `block_events` com `type = 'pause'`).
- Exige credencial do dispositivo: `BiometricPrompt` (`BIOMETRIC_WEAK` +
  `DEVICE_CREDENTIAL`), fallback `KeyguardManager`; aparelho sem bloqueio de tela ⇒ pausa
  indisponível (bloqueio continua).
- Cancelar/negar autenticação = ação não realizada, sem erro agressivo.
- Grava `blocking.pausedUntil` em `settings`, regenera o snapshot e registra auditoria.
- Expira sozinha no Kotlin; sem “pausar para sempre”. Snapshot novo/`SCREEN_ON`/15 s remove o
  overlay.
- Alterar apps, exceções e escopos também exige credencial (mesma ponte).
- **Confirmado nesta fase:** desativar/editar uma rotina em andamento e transferir ocorrência
  também passam por `useSensitiveAction`; cancelar a autenticação não altera nada.

### 3.7 Permissões

Manifest novo (além do que o NotifyKit já declara):

```xml
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
<uses-permission android:name="android.permission.WAKE_LOCK" />
<uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<!-- recomendado: fallback de foreground no wizard -->
<uses-permission
    android:name="android.permission.PACKAGE_USAGE_STATS"
    tools:ignore="ProtectedPermissions" />
```

- Status real: acessibilidade, notificações, alarme exato, otimização de bateria,
  bloqueio de tela e acesso de uso (**passo recomendado**, não obrigatório).
- O acesso de uso alimenta o fallback de foreground no `ForegroundTracker`; se negado, o
  bloqueio segue funcionando só com eventos de acessibilidade.
- Deep links: acessibilidade, notificações do app, exact alarms, bateria; MIUI autostart,
  economia de bateria e pop-ups com `try/catch` e fallback para “detalhes do app”.
- Passos sem API pública (autostart, travar nos recentes, pop-ups) são **checklist manual**
  persistido em `settings` (`onboarding.miui.*`), nunca “verde” inventado.
- Permissão negada nunca quebra o app; wizard mostra o estado e o bloqueio segue fail-open.
- No aparelho atual (Android 12) `POST_NOTIFICATIONS` e exact alarm não pedem runtime, mas o
  código já cobre 13+; `targetSdk 36` exige `foregroundServiceType="specialUse"`.

### 3.8 Resiliência, alarmes e watchdog

- **Alarmes de fronteira:** o JS envia os próximos limites (início/fim de segmento +
  `pausedUntil` + refresh diário), teto de 20. Kotlin persiste em `SharedPreferences` e
  reagenda no boot. `setExactAndAllowWhileIdle` quando permitido; senão `setAndAllowWhileIdle`.
- **Gatilhos de resync:** alarme de fronteira, `BOOT_COMPLETED`, `TIME_SET`,
  `TIMEZONE_CHANGED`, `DATE_CHANGED`, `MY_PACKAGE_REPLACED`, app aberto/foreground.
- O gatilho inicia um HeadlessJS que roda `startApp()` (reconcile) + notificações + snapshot.
  Se o JS não subir, o snapshot anterior continua valendo (fail-open após 24 h).
- **Boot:** reagenda alarmes, inicia watchdog e tenta o resync. Acessibilidade no MIUI pode não
  voltar: o watchdog detecta e alerta.
- **Watchdog:** FGS `specialUse` (configurável, padrão ligado — confirmado) com notificação
  persistente discreta; checa acessibilidade ao iniciar, a cada 60 s, em `SCREEN_ON` e ao mudar
  o snapshot.
- **Acessibilidade caiu:** alerta de alta prioridade com deep link para reativar + auditoria;
  repetir no máximo a cada 30 min. O watchdog **não** reativa o serviço sozinho (limite do
  Android); ele informa.
- **Snapshot velho > 24 h:** fail-open (já existe) + alerta “verifique o Rotina”, no máximo
  uma vez por dia.
- **Pós-reboot/fronteira:** overlay do app bloqueado reaparece ao abrir o app; relock imediato
  ao desmarcar; bloqueio da próxima rotina na fronteira.

### 3.9 Auditoria e diagnóstico

- Kotlin escreve `files/block_audit.jsonl` (append sincronizado, rotação em 256 KB) — não
  escreve SQLite.
- Eventos: `block`, `unblock`, `accessibility_off`, `snapshot_stale`, `overlay_error`.
  Pausa é auditada pelo JS no momento da ação.
- No boot/foreground, o JS lê a auditoria, insere em `block_events` (`INSERT OR IGNORE` por
  `id`), confirma e limpa só os IDs ingeridos.
- `block_events` guarda `id`, `package`, `routine_instance_id`, `type`, `reason`, `created_at`.
- Diagnóstico exporta JSON local (sem rede): versões, ROM/device, status de permissões, idade
  do snapshot, contagens e últimos 200 eventos. Logs nativos em ring buffer (sem `logcat`).

---

## 4. Arquitetura e contratos

### 4.1 Arquivos previstos

```
src/native/
  NativeRoutine.ts          # spec codegen
  routine.ts                # wrapper tipado + tratamento de ausência em teste
  routine.types.ts

src/domain/blocking/
  blocking.types.ts         # já existe; evoluir
  policy.types.ts           # Snapshot v2, Segment, Decision
  build-snapshot.ts         # instâncias + apps + escopos -> segments
  resolve-scope.ts          # regras all/routines/schedule + recorte de janelas
  evaluate.ts               # espelho TS da decisão nativa (paridade)
  audit.ts                  # validação/normalização de eventos

src/data/blocking/
  blocked-apps.repository.ts    # reescrever sem DELETE global
  blocked-app-scopes.repository.ts
  blocking-exceptions.repository.ts
  blocking-preferences.repository.ts
  block-events.repository.ts
  blocked-apps.mappers.ts       # separar mappers de escopo se passar de 100 linhas

src/features/blocking/
  lib/sync.ts               # montar + escrever snapshot + alarmes + auditoria
  service/policy-service.ts
  hooks/useBlockedApps.ts · useAppCatalog.ts · useBlockingStatus.ts · usePause.ts
  screens/BlockedAppsScreen.tsx · ExceptionsScreen.tsx · PauseScreen.tsx
  components/AppCatalogRow.tsx · AppSearchBar.tsx · ScopeSheet.tsx ·
             WindowEditor.tsx · BlockingStatusCard.tsx (move do dashboard)

android/.../rotina/
  bridge/       RoutineModule.kt · RoutinePackage.kt · Dto.kt
  policy/       PolicyModels.kt · PolicyEngine.kt · SnapshotStore.kt · PolicyAudit.kt
  blocking/     BlockAccessibilityService.kt · ForegroundTracker.kt ·
                BlockCoordinator.kt · OverlayController.kt
  catalog/      PackageCatalog.kt · IconCache.kt
  auth/         DeviceCredential.kt
  schedule/     BoundaryScheduler.kt · BoundaryAlarmReceiver.kt · BootReceiver.kt
  watchdog/     WatchdogService.kt · HealthNotifier.kt · AccessibilityCheck.kt
  permissions/  PermissionStatus.kt · SettingsLinks.kt
  sync/         RoutineSyncService.kt (substitui NotificationSyncService)
```

Cada arquivo ≤100 linhas; se passar, dividir mappers/validadores/constantes.

### 4.2 Ponte TurboModule

```ts
export interface Spec extends TurboModule {
  // status (pull; sem eventos nesta fase)
  getBlockStatus(): Promise<BlockStatus>;
  getPermissionStatus(): Promise<PermissionStatus>;

  // política
  writePolicySnapshot(json: string): Promise<void>; // valida + tmp/rename
  scheduleBoundaryAlarms(times: number[]): Promise<void>;

  // catálogo
  listInstalledApps(refresh: boolean): Promise<InstalledApp[]>;

  // autenticação
  isDeviceSecure(): Promise<boolean>;
  authenticate(reason: string): Promise<boolean>;

  // configurações do sistema
  openAccessibilitySettings(): Promise<void>;
  openNotificationSettings(): Promise<void>;
  openExactAlarmSettings(): Promise<void>;
  openBatterySettings(): Promise<void>;
  openAutostartSettings(): Promise<void>;
  openAppDetails(): Promise<void>;

  // auditoria/diagnóstico
  readBlockAudit(): Promise<string>;
  clearBlockAudit(ids: string[]): Promise<void>;
  exportDiagnostics(): Promise<string>;
}
```

- `codegenConfig` em `package.json` (`name: "RoutineSpec"`, `type: "modules"`,
  `jsSrcsDir: "src/native"`, `javaPackageName: "dev.anderson.rotina.bridge"`).
- Kotlin registra `RoutinePackage` em `MainApplication`; módulo estende a spec gerada.
- `writePolicySnapshot` valida `schemaVersion` e o parser antes de gravar; JSON inválido rejeita
  e mantém o snapshot anterior (nunca corrompe o arquivo).
- **Sem eventos nativos → JS nesta fase.** Status é _pull_; a reação imediata do overlay é
  interna ao Kotlin (`FileObserver`). Eventos ficam para a Fase 5, se necessários.

### 4.3 Snapshot v2

```jsonc
{
  "schemaVersion": 2,
  "generatedAt": 1765000000000,
  "timezone": "America/Sao_Paulo",
  "horizonEnd": 1765129600000,
  "pausedUntil": null,
  "allowlist": ["com.android.settings", "com.whatsapp"], // exceções do usuário
  "segments": [
    {
      "start": 1765000200000,
      "end": 1765012200000,
      "instanceId": "ri_...",
      "routineId": "r_morning",
      "routineName": "Manhã",
      "requiredTotal": 5,
      "requiredPending": 2,
      "pendingTitles": ["Estudar 30 min", "Organizar o quarto"],
      "message": "Você ainda tem responsabilidades para concluir!",
      "packages": ["com.instagram.android", "com.google.android.youtube"]
    }
  ]
}
```

- `schemaVersion` 2; v1 ou desconhecido ⇒ fail-open (nunca bloquear por engano).
- `hourglass`/`tomorrowInstances` do v1 são substituídos por `segments` com janela absoluta;
  a cobertura de 36 h elimina o caso “processo morre 23:59”.
- Sem topo `blockedPackages`: o pacote é bloqueado se estiver nos `packages` de um segmento
  ativo com pendência. Apps fora de qualquer segmento ativo ⇒ allow.
- Limite de 200 segmentos / 500 pacotes por segmento; acima disso o builder loga e corta.
- Demo seed: **remover** depois da etapa 2 (ou apenas semear se o arquivo não existir, em
  debug). Nunca sobrescrever snapshot real por estar “velho”.

### 4.4 Migração 005 (SQLite)

```sql
CREATE TABLE blocking_exceptions (
  package    TEXT PRIMARY KEY,
  label      TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE blocked_app_routines (
  package    TEXT NOT NULL REFERENCES blocked_apps(package) ON DELETE CASCADE,
  routine_id TEXT NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
  PRIMARY KEY (package, routine_id)
);

CREATE TABLE blocked_app_windows (
  id         TEXT PRIMARY KEY,
  package    TEXT NOT NULL REFERENCES blocked_apps(package) ON DELETE CASCADE,
  days_mask  INTEGER NOT NULL,   -- bit 0 = segunda
  start_min  INTEGER NOT NULL,
  end_min    INTEGER NOT NULL,   -- < start_min cruza a meia-noite
  created_at INTEGER NOT NULL
);

CREATE INDEX idx_blocked_app_windows_package ON blocked_app_windows(package);
CREATE INDEX idx_blocked_app_routines_routine ON blocked_app_routines(routine_id);
```

- `blocked_apps.scope` continua `all|routines|schedule`; as tabelas laterais são limpas quando
  o escopo muda.
- Exceção em app também bloqueado: a exceção vence (e a UI avisa).
- Salvar catálogo/escopos usa **uma transação** (`layer.driver.transaction`), não `DELETE` global.
- `block_events` já existe; nenhuma migração de auditoria.

### 4.5 Settings

| Chave                        | Padrão  | Uso                               |
| ---------------------------- | ------- | --------------------------------- |
| `blocking.pausedUntil`       | `null`  | epoch ms; regenera snapshot       |
| `blocking.pause.maxPerDay`   | `2`     | limite diário editável em Ajustes |
| `blocking.watchdog.enabled`  | `true`  | liga/desliga FGS                  |
| `blocking.relockOnUncheck`   | `true`  | sempre relock nesta fase          |
| `blocking.defaultScope`      | `all`   | sugestão ao adicionar apps        |
| `onboarding.miui.autostart`  | `false` | checklist manual                  |
| `onboarding.miui.battery`    | `false` | checklist manual                  |
| `onboarding.miui.recentLock` | `false` | checklist manual                  |
| `onboarding.miui.popups`     | `false` | checklist manual                  |

### 4.6 Pontos de sincronização da política

1. `startApp()` depois do `reconcile` (e primeira gravação no release).
2. `resyncOnActive` (foreground).
3. Headless de boot/fronteira/mudança de hora/data.
4. Depois de concluir/desmarcar/transferir ocorrência.
5. Depois de criar/editar/excluir/ativar rotina ou tarefa.
6. Depois de salvar apps, escopos ou exceções; depois de pausar/retomar.
7. Ao ingerir auditoria nativa.

Falha de snapshot/ponte é logada e nunca impede salvar dados, concluir tarefa ou abrir o app.

### 4.7 Regras de projeto

- Uma única escritora do SQLite: JS. Kotlin grava só o snapshot e o JSONL de auditoria.
- Nenhum timer em memória como fonte de rotina/bloqueio. Polling de 15 s só atualiza overlay;
  a decisão sempre relê o snapshot, que deriva de `reconcile(clock)`.
- Arquivos ≤100 linhas, funções ≤40, sem `any` em `domain`/`data`, sem rede.
- Fail-open em snapshot inválido/velho, erro de parse, exceção nativa e ausência de permissão.

---

## 5. Etapas pequenas (PRs)

Ordem e dependência. Tamanho: S ≈ 1 sessão (~2 h), M ≈ 2–3, G ≈ 4–6.

| #   | Etapa                                            | Tam. | Depende |
| --- | ------------------------------------------------ | ---- | ------- |
| 1   | Ponte TurboModule + status + escrita de snapshot | M    | —       |
| 2   | Snapshot v2 + motor + paridade TS/Kotlin         | G    | 1       |
| 3   | Overlay: foreground, ciclo de vida, reavaliação  | M    | 2       |
| 4   | Catálogo de apps + ícones                        | M    | 1       |
| 5   | Credencial do dispositivo (ponte)                | S    | 1       |
| 6   | Apps bloqueados + escopos + exceções + migração  | G    | 4, 5    |
| 7   | Pausa + deep link + auditoria/ingestão           | G    | 5, 6    |
| 8   | Alarmes, boot, mudança de hora e resync headless | G    | 2       |
| 9   | Watchdog + saúde + alerta de acessibilidade      | M    | 8       |
| 10  | Wizard de permissões + status no app             | M    | 5, 9    |
| 11  | Integração final, 24 h, correções e docs         | G    | todas   |

### Etapa 1 — `feat(native): add routine bridge and block status`

**Entregáveis**

- `src/native/{NativeRoutine.ts,routine.ts,routine.types.ts}`, `codegenConfig`.
- Kotlin `bridge/RoutineModule`, `RoutinePackage`, DTOs; registro em `MainApplication`.
- Métodos: `getBlockStatus`, `getPermissionStatus`, `writePolicySnapshot`, abertura das
  configurações do sistema, `isDeviceSecure` (sem prompt ainda).
- `BlockStatus` lê acessibilidade, overlay, pausa e idade do snapshot; parse tolerante.

**Aceite**

- App debug e release compilam; ponte disponível no Hermes, sem módulo legado.
- `writePolicySnapshot` grava `tmp` + `rename` e rejeita JSON inválido sem apagar o anterior.
- Nenhuma mudança de comportamento de bloqueio ainda.

**Testes**

- Jest do wrapper com mock (método ausente não explode em teste).
- JUnit de DTO/idade/status e escrita atômica (diretório temporário).

### Etapa 2 — `feat(blocking): build policy snapshot v2`

**Entregáveis**

- Tipos v2 + `build-snapshot.ts` + `resolve-scope.ts` + `evaluate.ts` (espelho).
- Consulta de instâncias por intervalo (não só “hoje”) no repositório.
- `features/blocking/lib/sync.ts`: lê DB → monta → grava → agenda limites (stub).
- Kotlin: `PolicyModels` v2, `SnapshotParser` v2, `PolicyEngine` v2 sem matemática de fuso.
- Fixtures compartilhadas em `fixtures/policy/*.json`; Gradle inclui como test resource.
- Remover/limitar o demo seed; atualizar `DemoSnapshotFactory` ou aposentá-lo.

**Aceite**

- Snapshot gerado no boot contém segmentos das rotinas ativas e futuras.
- Escopos `all`/`routines`/`schedule`, exceções e desabilitados corretos.
- v1/JSON inválido ⇒ allow; nenhum crash.
- Paridade TS × Kotlin nos mesmos fixtures.

**Testes**

- Builder: gap, sobreposição, madrugada, DST, janela custom cruzando meia-noite, exceção,
  app desabilitado, rotina sem obrigatória, horizonte, troca de dia.
- JUnit: tabela de decisões + paridade; parser inválido; stale.
- Jest: idempotência do builder (mesmas entradas ⇒ mesmo JSON, IDs/timestamps estáveis).

### Etapa 3 — `fix(blocking): keep overlay while blocked app is foreground`

**Entregáveis**

- `ForegroundTracker` (só `WINDOW_STATE_CHANGED`; transientes ignorados).
- `BlockCoordinator` extraído do service: decide mostrar/esconder/atualizar.
- `FileObserver` + polling 15 s só com overlay; `SCREEN_ON`; atualização de textos.
- Overlay: BACK, botão “Voltar”, “Abrir Rotina” e espaço para “Pausar” (handler vazio até 7).
- Resolver foreground no `onServiceConnected` (UsageStats se `PACKAGE_USAGE_STATS` concedido;
  senão primeira janela).

**Aceite**

- Overlay persiste ≥10 min com Instagram aberto e eventos `Allow` de outros pacotes.
- Sai ao ir para launcher/Configurações; volta ao reabrir o app bloqueado.
- Concluir a última obrigatória no app e voltar: overlay fecha em ≤2 s.
- Desmarcar: overlay volta (relock).
- BACK não fecha o app bloqueado; `onDestroy`/`onUnbind` não deixam view órfã.

**Testes**

- JUnit do coordenador com fake overlay: transiente, troca real de foreground, allow por
  política, atualização sem recriar, destroy.
- Manual roteirizado (não automatizável com Maestro): BACK, tela apagada 30 min, split-screen.

### Etapa 4 — `feat(catalog): list installed apps with icons`

**Entregáveis**

- `PackageCatalog` + `IconCache` + FileProvider (`file_paths.xml`).
- `listInstalledApps(refresh)` com `packageName`, `label`, `isSystem`, `iconUri`, `versionCode`.
- Cache por pacote + versão; limpeza de ícones órfãos.
- Filtro do próprio app e ordenação por label (locale atual).

**Aceite**

- Tela de teste/wrapper lista ≥ todos os apps com launcher do Poco M3 em <1,5 s (cache quente).
- Ícones renderizam no RN via `content://`; app desinstalado não quebra a lista.
- Sem permissão extra além de `QUERY_ALL_PACKAGES` já existente.

**Testes**

- JUnit de mapeamento/filtro com `PackageManager` fake; cache/invalidação.
- Jest do wrapper/DTO.

### Etapa 5 — `feat(auth): confirm device credential`

**Entregáveis**

- `DeviceCredential` nativo: `isDeviceSecure`, `authenticate(reason)` com
  `BiometricPrompt` e fallback `KeyguardManager`; dependência `androidx.biometric`.
- Serialização de chamadas concorrentes; cancelamento ⇒ `false`.
- Hook JS `useSensitiveAction` (janela de 60 s para não pedir duas vezes na mesma tela).

**Aceite**

- Aparelho com PIN/desenho/senha: prompt aparece e retorna verdadeiro só após autenticar.
- Cancelar/negar: `false`, nenhuma ação executada, sem crash.
- Aparelho sem bloqueio de tela: `isDeviceSecure=false`; UI explica e bloqueia a ação.
- Sem biometria: cai para credencial do keyguard; nunca “sem autenticação”.

**Testes**

- JUnit do wrapper/estado (sem depender da UI do sistema); manual no aparelho.
- Jest do hook com ponte mockada (sucesso, cancelamento, 60 s).

### Etapa 6 — `feat(blocking): select apps, scopes and exceptions`

**Entregáveis**

- Migração 005 + repositórios não destrutivos + transação de salvamento.
- `BlockedAppsScreen` (busca, lote, sistema, escopo), `ScopeSheet`, `WindowEditor`,
  `ExceptionsScreen`; entrada em Ajustes e card de status real no dashboard.
- Escopo por app; rotinas específicas; janelas com dias da semana e faixa de horário.
- Salvar exige credencial (etapa 5); snapshot regenerado ao salvar.
- Editar/desativar rotina em andamento e transferir ocorrência também exigem credencial
  (`useSensitiveAction`); cancelar não altera nada.
- Aviso para app de sistema e para conflito exceção × bloqueio.

**Aceite**

- Selecionar 5 apps (ex.: Instagram, YouTube, WhatsApp, X, Facebook), escopo `all`: snapshot
  contém os 5 em todas as rotinas bloqueantes.
- Mudar um app para `routines` (só Noite) e outro para `schedule` (22:00–05:30): segmentos
  corretos, inclusive cruzando a meia-noite.
- Exceção vence e nunca aparece nos pacotes; app desabilitado idem.
- Salvar/cancelar autenticação não deixa dados pela metade (transação).
- Editar/desativar rotina em andamento e transferir ocorrência: prompt aparece; cancelar
  mantém o estado anterior; autenticar aplica a mudança e regenera o snapshot.
- Status no dashboard mostra acessibilidade/pausa/idade do snapshot.

**Testes**

- Migração 005 em banco existente e em banco vazio; rollback em erro.
- Repositórios: upsert, troca de escopo limpando tabelas laterais, exceções.
- Domínio: resolução de escopo + recorte de janelas (casos da etapa 2).
- UI: hooks com repositório fake; busca/filtro; proteção de rotina em andamento; nenhum
  componente >100 linhas.

### Etapa 7 — `feat(blocking): pause with device credential and audit`

**Entregáveis**

- `PauseScreen`/modal + deep link `rotina://pause` (intent-filter + `Linking` no app).
- Overlay “Pausar bloqueio” abre o app na pausa.
- Durações 15/30/60; limite diário configurável em Ajustes (padrão 2, faixa 1–10); cálculo
  por dia local; `pausedUntil` no settings/snapshot.
- Auditoria JS (`block_events` tipo `pause`) + ingestão do JSONL nativo com `INSERT OR IGNORE`
  e limpeza dos IDs ingeridos.
- Histórico simples de eventos na tela de bloqueio (últimos 20).

**Aceite**

- Pausar 15 min: overlay some e volta automaticamente ao expirar (mesmo com app fechado).
- 3ª pausa no dia (com limite 2) é recusada com explicação; aumentar o limite em Ajustes
  libera a próxima; amanhã volta ao limite configurado.
- Cancelar o prompt não pausa e não grava evento.
- Aparelho sem bloqueio de tela: pausa indisponível, bloqueio continua.
- Auditoria ingerida uma única vez; arquivo nativo não cresce sem limite.

**Testes**

- Jest: limite diário, virada de dia local, expiração, ingestão/dedupe, falha de ponte.
- JUnit: leitura/rotação/limpeza do JSONL.
- Manual: pausa com app bloqueado aberto e retorno a ele.

### Etapa 8 — `feat(blocking): boundary alarms, boot and resync`

**Entregáveis**

- `BoundaryScheduler` (tetos, persistência, exact/inexact), `BoundaryAlarmReceiver`,
  `BootReceiver`; extensão do receiver de tempo para `DATE_CHANGED`/`MY_PACKAGE_REPLACED`.
- Unificar `NotificationSyncService` em `RoutineSyncService` + task headless única
  (`startApp` → reconcile → notificações → snapshot → alarmes).
- JS calcula e envia limites (segmentos + `pausedUntil` + refresh diário) e agenda no boot.
- Sem duplicar alarmes; cancelar os que ficaram no passado.

**Aceite**

- Fronteira de início/fim bloqueia/libera sem abrir o app.
- Reboot: alarmes reagendados, serviço de acessibilidade (se voltar) bloqueia com o snapshot.
- Mudança manual de hora/fuso: resync, sem overlaps/duplicatas.
- JS morto: alarme dispara, tenta subir o JS; se falhar, snapshot anterior decide.
- Nenhum `setTimeout`/`setInterval` de rotina.

**Testes**

- JUnit do scheduler com clock fake: próximo limite, teto, passado, wrap, exact negado.
- Jest do cálculo de limites e do task headless (dependências fake).
- Manual: reboot, mudança de hora, `force-stop` e alarme de fronteira.

### Etapa 9 — `feat(watchdog): health service and accessibility alert`

**Entregáveis**

- `WatchdogService` FGS `specialUse`, canais nativos `rotina-health`/`rotina-alerts`.
- Início no boot/app/serviço de acessibilidade; toggle em Ajustes.
- Checagem de acessibilidade (manager + secure settings), alerta com deep link, throttle,
  cancelamento ao voltar; alerta de snapshot velho.
- `getBlockStatus` reflete serviço/watchdog ao vivo.

**Aceite**

- Desativar acessibilidade nas Configurações: alerta em ≤60 s com botão que abre a tela certa.
- Reativar: alerta some e status fica saudável.
- Watchdog sobrevive 30 min de tela apagada; notificação persistente discreta.
- Sem permissão de notificação (13+): serviço não quebra; status no app continua correto.
- Desligar o watchdog em Ajustes para o FGS e a notificação.

**Testes**

- JUnit: máquina de estados de saúde, throttle, snapshot velho.
- Manual no MIUI (economia de bateria, autostart, force-stop).

### Etapa 10 — `feat(permissions): wizard with real status and MIUI links`

**Entregáveis**

- `PermissionStatus` completo + links com fallback.
- `PermissionWizardScreen`: acessibilidade, notificações, exact alarm, bateria, bloqueio de
  tela, MIUI (autostart/bateria/recentes/pop-ups) e acesso de uso (**recomendado**).
- Checklist MIUI manual persistido; “verificar novamente”; entrada em Ajustes e aviso no
  dashboard quando algo essencial está desligado.
- Card de status do bloqueio deixa de ser placeholder.

**Aceite**

- Cada status verde/vermelho corresponde ao estado real do aparelho.
- Deep links abrem a tela certa no Poco M3; quando não existir, abre detalhes do app.
- Passos manuais não ficam verdes sozinhos; o usuário confirma.
- Negar tudo mantém o app utilizável (fail-open) com avisos claros.

**Testes**

- Jest: mapeamento de status/links, estado do wizard, persistência do checklist.
- Manual: percorrer o wizard no MIUI com permissões ligadas/desligadas.

### Etapa 11 — `chore(blocking): soak test, diagnostics and docs`

**Entregáveis**

- `exportDiagnostics` + ring buffer de logs nativo + tela “Diagnóstico”.
- Ajustes finais: split-screen, tela apagada, BACK, ícones, desempenho do overlay.
- Ingestão de auditoria no boot/foreground validada; alerta de snapshot velho.
- Teste de 24 h com uso normal + reboot no meio + `force-stop` + modo economia.
- Atualizar `PLAN.md` (status da Fase 4), `docs/spike-blocking.md` (limitações resolvidas),
  ADR-07/ADR-16 se necessário e checklist manual em `docs/fase-4-bloqueador.md`.

**Aceite**

- Todos os critérios da §7 verdes, com evidência de data/hora e aparelho.
- Nenhuma regressão dos gates; cobertura de domínio ≥85%, `PolicyEngine` ≥90%.
- Documento final com limitações assumidas (Device Owner, force-stop, split-screen).

---

## 6. Testes

### Fixtures compartilhadas (paridade)

- `fixtures/policy/evaluate-cases.json`: `{ name, now, snapshot, pkg, expected }`.
- `fixtures/policy/snapshot-invalid.json`, `snapshot-v1.json`.
- Jest lê da raiz; Gradle adiciona `fixtures/policy` como `test.resources` — um único arquivo
  evita divergência TS × Kotlin.
- CI compara o resultado dos dois motores para todos os casos.

### Casos obrigatórios

- Gap, sobreposição, rotina desabilitada, rotina sem tarefa obrigatória.
- Janela 22:00–05:30 (madrugada) e virada de mês/ano; DST com clock fake.
- Escopos `all`, `routines`, `schedule`; janela custom cruzando meia-noite; exceções.
- Conclusão antecipada, desmarcar (relock), edição no meio da rotina.
- Snapshot v1/inválido/velho; relógio adiantado/atrasado; `reconcile` idempotente.
- Pausa ativa, expirada, limite diário e virada de dia local.
- Fronteiras: próximo alarme, teto, passado, exact alarm negado.

### Gates

- `npm run lint`, `npm run typecheck`, `npm test -- --coverage --runInBand`, `make size`.
- Android: `testDebugUnitTest` (PolicyEngine ≥90%), `assembleDebug` e `assembleRelease`.
- Toda mudança nativa: checklist manual no Poco M3; sem “passou no emulador”.

---

## 7. Critérios de aceite

- [ ] 5 apps selecionados são bloqueados de fato, com overlay consistente por ≥10 min.
- [ ] Concluir as obrigatórias libera em ≤2 s; desmarcar rebloqueia na hora.
- [ ] Fronteira da próxima rotina rebloqueia sem abrir o app.
- [ ] Overlay não some com eventos de teclado/SystemUI/outros pacotes.
- [ ] Back, tela apagada 30 min, split-screen e launcher se comportam como documentado.
- [ ] Reboot, mudança de hora/fuso e `force-stop` convergem para o estado correto.
- [ ] Snapshot velho/corrompido libera os apps e alerta; nunca trava o celular.
- [ ] Nenhum app essencial é bloqueado, mesmo se selecionado.
- [ ] Pausa exige credencial, respeita 15/30/60 e o limite configurável (padrão 2/dia),
      expira sozinha e é auditada.
- [ ] Editar/desativar rotina em andamento e transferir ocorrência exigem credencial.
- [ ] Acesso de uso aparece como recomendado no wizard e, se concedido, melhora o foreground.
- [ ] Wizard reflete o estado real e abre as telas do MIUI.
- [ ] Acessibilidade desligada gera alerta em ≤60 s; reativar normaliza.
- [ ] 24 h de uso normal + reboot + `force-stop` sem perder bloqueio nem travar.
- [ ] Todos os gates verdes; arquivos ≤100 linhas; sem rede/telemetria/timer de estado.

---

## 8. Decisões confirmadas

1. **Escopo `schedule`** (etapa 2): janela personalizada **estreita** o bloqueio dentro de
   rotina ativa; não bloqueia fora de rotina.
2. **Pausa** (etapa 7): 15/30/60 min; limite diário **configurável em Ajustes**, padrão 2/dia.
3. **Watchdog** (etapa 9): ligado por padrão, com opção de desligar em Ajustes.
4. **Ícones** (etapa 4): FileProvider `content://` com cache por pacote + `versionCode`.
5. **Autenticação** (etapa 6): proteger apps, escopos, exceções, pausa **e** edição/desativação
   de rotina em andamento + transferência de ocorrência nesta fase.
6. **Acesso de uso** (etapa 10): `PACKAGE_USAGE_STATS` entra no wizard como passo
   **recomendado**; fallback de foreground em `ForegroundTracker`; negar não quebra o bloqueio.

---

## 9. Riscos e mitigações

| Risco                                             | Mitigação                                                            |
| ------------------------------------------------- | -------------------------------------------------------------------- |
| MIUI desativa acessibilidade após force-stop      | Watchdog detecta + alerta com deep link; fail-open; checklist manual |
| HeadlessJS não sobe após boot/fronteira           | Snapshot cobre 36 h; alarmes persistidos; alerta de snapshot velho   |
| FGS bloqueado/morto no MIUI                       | Watchdog é complementar; acessibilidade é bindada pelo sistema       |
| Overlay ainda instável com eventos de janela      | ForegroundTracker + só WINDOW_STATE_CHANGED + testes de 10 min       |
| Snapshot grande (segmentos × pacotes)             | Horizonte 36 h, tetos de 200 segmentos/500 pacotes, cache por mtime  |
| Divergência TS × Kotlin                           | Fixtures compartilhadas + espelho `evaluate.ts` + CI                 |
| `targetSdk 36` e regras novas de FGS/permissão    | Tipos declarados, checagens em runtime, fallback sem quebrar         |
| Authenticação indisponível (sem bloqueio de tela) | UI explica; pausa indisponível; bloqueio continua                    |
| Escopo creep                                      | Este documento é o corte; 12 critérios de aceite viram o gate        |
