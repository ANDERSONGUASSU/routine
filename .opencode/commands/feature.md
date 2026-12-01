---
description: Implementa uma feature de ponta a ponta (backend → frontend → test → qa)
agent: orchestrator
---

Implemente: $ARGUMENTS

Siga o pipeline de `docs/rules/agents.md`:
1. Leia `AGENTS.md`, `PLAN.md`, regras e o estado do git.
2. Se estiver em `main`/`develop`, crie `feature/<slug>` a partir de `develop`.
3. Escreva um plano curto (arquivos, contratos, critérios de aceite, testes).
4. Delegue: **backend → frontend → test → qa**. Paralelize só sem dependência.
5. Rode os gates disponíveis (`make ci` ou equivalentes) e corrija falhas.
6. Não faça commit, push, tag ou release sem autorização explícita.

Relate: mudanças, testes/gates, riscos e próximo passo.
