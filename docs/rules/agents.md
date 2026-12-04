# Agentes — orquestração e handoff

## Papéis

| Agente         | Papel                                                | Edita                                                                    |
| -------------- | ---------------------------------------------------- | ------------------------------------------------------------------------ |
| `orchestrator` | decompõe, cria branch, delega, valida gates, integra | tudo (com aprovação para git)                                            |
| `backend`      | domínio, dados, migrations, TurboModule, Kotlin      | `src/domain`, `src/data`, `src/native`, `src/core`, `src/lib`, `android` |
| `frontend`     | telas, componentes, hooks, design system             | `src/app`, `src/features`, `src/ui`                                      |
| `test`         | Jest, SQLite, JUnit, Maestro                         | apenas testes/fixtures/e2e                                               |
| `qa`           | revisão independente e veto                          | nada (read-only)                                                         |

## Pipeline

```
orchestrator → backend → frontend → test → qa
                   ↑                    │
                   └──── reprovado ─────┘
```

- **Ordem padrão:** contratos primeiro (backend), UI depois, testes em paralelo quando o
  contrato estabilizar, QA por último.
- **Pipeline mínimo:** tarefa pequena usa um especialista (ou o orquestrador) + validação
  focada; não acione todos os papéis. Ver `docs/rules/economy.md`.
- **Paralelismo:** permitido entre backend e frontend **somente** após o contrato de tipos
  estar escrito; entre test e frontend quando a UI já tem estrutura estável.
- **QA veta:** achado crítico volta ao dono do arquivo; o orquestrador não "conserta por cima".

## Pacote de handoff (obrigatório)

Todo subagente recebe:

1. **Objetivo** em uma frase + critérios de aceite verificáveis.
2. **Arquivos/permissões**: onde pode mexer e o que não tocar.
3. **Contratos**: tipos, schema, eventos, endpoints internos (se houver mudança).
4. **Contexto**: decisões do `PLAN.md` que afetam a tarefa.
5. **Testes esperados**: casos e comando para rodar.
6. **Restrições**: 100 linhas, sem rede, sem timer, offline.

E devolve:

- o que mudou (arquivos);
- o que validou (comando + resultado);
- riscos/decisões pendentes;
- o que **não** fez.

## Propriedade de arquivos

- Um arquivo tem um dono por tarefa. Não edite o arquivo de outro agente em paralelo.
- Ajuste pequeno no arquivo do outro? Peça no handoff; não invada o escopo.
- Testes são do `test`; o autor pode criar teste colocalizado, mas não sobrescrever a suíte.

## Git

- Apenas o orquestrador cria branch, commita ou faz push — sempre com autorização explícita.
- Nenhum agente faz `git reset --hard`, `push --force` ou tag sem confirmação.
- Branch de feature nasce de `develop`; hotfix nasce de `main`.

## Quando parar e perguntar

- Requisito ambíguo ou conflitante com `PLAN.md`.
- Mudança de schema/contrato que afeta outra feature.
- Dependência nova, permissão sensível ou decisão de produto.
- Qualquer ação destrutiva (apagar dados, reescrever histórico).
