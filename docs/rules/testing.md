# Testes e qualidade

## Pirâmide

| Nível | Ferramenta | Alvo |
|---|---|---|
| Domínio | Jest + fake clock | ≥85% em `src/domain` |
| Dados | Jest + `better-sqlite3` | migrações e repositórios |
| Kotlin | JUnit + Robolectric | `PolicyEngine` ≥90% |
| UI | Testing Library | telas críticas (dashboard, tarefas, pausa) |
| E2E | Maestro | fluxo diário, bloqueio visual, pausa |

## Determinismo

- Tempo sempre injetado (`vi.setSystemTime` ou `Clock` fake). Proibido `sleep`.
- IDs e aleatoriedade injetados.
- Banco em memória ou arquivo temporário por teste; sem estado compartilhado.
- Teste independente de ordem; nada de depender de execução anterior.

## Cenários obrigatórios do motor

- Gap, sobreposição e rotina desabilitada.
- Janela que cruza a meia-noite (`22:00–05:30`).
- DST e virada de mês/ano.
- Conclusão antecipada (não reabre).
- Pendência no fim: `missed` × `accumulate`, teto e **não recorrente**.
- Desmarcar depois de desbloquear (relock).
- Edição no meio da rotina.
- Reboot/relógio alterado: `reconcile` idempotente.

## Bloqueio (JUnit)

- App na allowlist nunca é bloqueado.
- Snapshot velho (>24 h) ⇒ fail-open.
- Sem rotina ativa ⇒ não bloqueia.
- Pausa ativa ⇒ não bloqueia; expira ⇒ volta a bloquear.
- Rotina sem tarefa obrigatória ⇒ não bloqueia.
- Overlay removido ao sair do app bloqueado.

## Checklist manual no aparelho (quando tocar o nativo)

1. Abrir 5 apps da lista: overlay cobre e volta ao sair.
2. Concluir tarefas: desbloqueia só a rotina correspondente.
3. Desmarcar: relock imediato.
4. Tela apagada 30 min e reabrir: estado correto.
5. Reboot: serviço e snapshot restaurados.
6. `am force-stop` no app: reconcile ao abrir.
7. Configuração MIUI: autostart, economia e recentes.
8. Modo economia e split-screen.

## Gates

- `npm run lint`, `npm run typecheck`, `npm test -- --coverage --runInBand`.
- `bash scripts/check-file-size.sh`.
- Kotlin: `ktlintCheck`, `detekt`, `testDebugUnitTest`.
- PR com CI verde; cobertura não pode cair.

## Nomes

`deve <comportamento> quando <condição>` — o nome do teste é a documentação do caso.
