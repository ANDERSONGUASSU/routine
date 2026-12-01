---
description: Revisão independente (QA) do diff atual
agent: qa
subagent: true
---

Revise o estado atual do repositório: $ARGUMENTS

1. Leia `AGENTS.md`, `docs/rules/*.md` e `docs/gitflow.md`.
2. Inspecione `git status`, `git diff` e `git log --oneline -5`.
3. Rode gates relevantes (`bash scripts/check-file-size.sh`, testes/lint se existirem).
4. Verifique arquitetura, 100 linhas, testes, offline, bloqueio seguro e GitFlow.

Entregue veredito (aprovado/ressalvas/reprovado), achados com `arquivo:linha`,
comandos executados e o que não foi possível validar.
