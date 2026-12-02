# Spike — Bloqueador nativo (Fase 0)

Prova de conceito: `AccessibilityService` + overlay `TYPE_ACCESSIBILITY_OVERLAY`
decidindo bloqueio a partir de `filesDir/policy_snapshot.json`, sem depender do JS.

## Como habilitar no MIUI (Poco M3 / MIUI 14 / Android 12)

1. Instale o APK debug: `make android` ou `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`.
2. Abra **Configurações > Acessibilidade > Aplicativos baixados > Rotina** e ative o serviço.
3. No MIUI, confirme também: **Configurações > Apps > Gerenciar apps > Rotina > Autostart** (ligado)
   e **Economia de bateria > Sem restrições**.
4. Se o MIUI bloquear a tela de acessibilidade, use "Configurações restritas" no menu do app em Ajustes.

## Snapshot demo (build debug)

Em `BuildConfig.DEBUG`, o `SnapshotStore` semeia automaticamente `policy_snapshot.json` quando
ausente ou velho (>24h). O demo cobre `[agora-1h, agora+6h]`, bloqueia YouTube/Instagram/WhatsApp
e define 2 tarefas pendentes na rotina "Manhã". Em release não há seed: snapshot ausente = fail-open.

## Comandos adb úteis

```bash
# Verificar serviço de acessibilidade ativo
adb shell settings get secure enabled_accessibility_services
adb shell dumpsys accessibility | grep -A5 dev.anderson.rotina

# Disparar abertura de app bloqueado
adb shell monkey -p com.instagram.android -c android.intent.category.LAUNCHER 1
adb shell monkey -p com.google.android.youtube -c android.intent.category.LAUNCHER 1

# Forçar parada (testar fail-open/reconcile futuro)
adb shell am force-stop dev.anderson.rotina

# Inspecionar snapshot no aparelho (debug)
adb shell run-as dev.anderson.rotina cat files/policy_snapshot.json
```

## Resultados da validação (2026-12-02)

Validado no Poco M3 (MIUI 14 / Android 12), com o serviço habilitado e bound
(`TYPE_WINDOW_STATE_CHANGED|TYPE_WINDOWS_CHANGED`):

- **Instagram** (`com.instagram.android`) → `Block`; overlay `TYPE_ACCESSIBILITY_OVERLAY` em foco
  (`Window{... dev.anderson.rotina}`) e **persistente** (verificado em t+1/4/10 s).
- **YouTube** (`com.google.android.youtube`) → `Block`.
- **Launcher** (`com.mi.android.globallauncher`) e **Configurações** (`com.android.settings`) → `Allow`;
  overlay some corretamente.
- Janelas de sistema (`com.miui.securitycenter`, telecom, discador) tratadas como **transitórias**:
  não derrubam o overlay.
- Gates: 15 testes JUnit, `assembleDebug`, `npm run ci` e `check-file-size` verdes (PR #2, `d9e2d40`).

**Ainda pendente:** teclado/IME real, botão BACK físico (`adb input` falha por falta de `INJECT_EVENTS`),
tela apagada (30 min / 12 h), reboot, split-screen e autostart após limpar recentes.

## Checklist manual

- [x] Instagram e YouTube: overlay cobre; launcher e Configurações: sem overlay (WhatsApp/Chrome pendentes).
- [ ] Botão "Voltar" leva ao launcher; "Abrir Rotina" abre o app (BACK não injetável via adb — testar manualmente).
- [ ] Tela apagada por 30 min e reabrir app bloqueado: estado correto.
- [ ] Reboot: reativar acessibilidade se necessário; serviço volta e snapshot demo é semeado.
- [ ] `am force-stop` no Rotina: serviço de acessibilidade permanece; decisão segue pelo snapshot.
- [x] Launcher e Configurações nunca bloqueados no aparelho; SystemUI/discador/teclado cobertos pela allowlist e testes.

## Limitações conhecidas

- **Split-screen/janelas flutuantes:** evento pode variar; validar no MIUI 14.
- **Desativar acessibilidade:** usuário pode desligar o serviço; Fase 4 adicionará watchdog/UX de permissão.
- **Sem bridge JS:** snapshot é semeado localmente em debug; escrita pelo app JS virá nas fases seguintes.
- **Snapshot stale:** >24h resulta em fail-open com log; sem notificação de diagnóstico nesta fase.
- **Conteúdo do overlay:** atualiza por evento de janela; mesma app bloqueada não rebind enquanto pkg não muda.
