# Spike — Bloqueador nativo (Fase 0)

Prova de conceito: `AccessibilityService` + overlay `TYPE_ACCESSIBILITY_OVERLAY`
decidindo bloqueio a partir de `filesDir/policy_snapshot.json`, sem depender do JS.

## Como habilitar no MIUI (Poco M3 / MIUI 14 / Android 12)

1. Instale o APK debug: `make android` ou `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`.
2. Abra **Configurações > Acessibilidade > Aplicativos baixados > Ritmo** e ative o serviço.
3. No MIUI, confirme também: **Configurações > Apps > Gerenciar apps > Ritmo > Autostart** (ligado)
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
adb shell dumpsys accessibility | grep -A5 Ritmo

# Disparar abertura de app bloqueado
adb shell monkey -p com.instagram.android -c android.intent.category.LAUNCHER 1
adb shell monkey -p com.google.android.youtube -c android.intent.category.LAUNCHER 1

# Forçar parada (testar fail-open/reconcile futuro)
adb shell am force-stop dev.anderson.ritmo

# Inspecionar snapshot no aparelho (debug)
adb shell run-as dev.anderson.ritmo cat files/policy_snapshot.json
```

## Checklist manual

- [ ] Abrir 5 apps da lista (Instagram, YouTube, WhatsApp, Chrome, outro): overlay cobre os 3 bloqueados.
- [ ] Botão "Voltar" leva ao launcher; "Abrir Ritmo" abre o app.
- [ ] Tela apagada por 30 min e reabrir app bloqueado: estado correto.
- [ ] Reboot: reativar acessibilidade se necessário; serviço volta e snapshot demo é semeado.
- [ ] `am force-stop` no Ritmo: serviço de acessibilidade permanece; decisão segue pelo snapshot.
- [ ] Verificar que launcher, SystemUI, Configurações, discador e teclado nunca são bloqueados.

## Limitações conhecidas

- **Split-screen/janelas flutuantes:** evento pode variar; validar no MIUI 14.
- **Desativar acessibilidade:** usuário pode desligar o serviço; Fase 4 adicionará watchdog/UX de permissão.
- **Sem bridge JS:** snapshot é semeado localmente em debug; escrita pelo app JS virá nas fases seguintes.
- **Snapshot stale:** >24h resulta em fail-open com log; sem notificação de diagnóstico nesta fase.
- **Conteúdo do overlay:** atualiza por evento de janela; mesma app bloqueada não rebind enquanto pkg não muda.
