---
description: Prepara release ou hotfix seguindo GitFlow (sem publicar sem confirmação)
agent: orchestrator
---

Prepare o ship para: $ARGUMENTS

1. Confirme branch/tipo: `release/X.Y.Z` (de `develop`) ou `hotfix/X.Y.Z` (de `main`).
2. Rode gates: `make ci` (ou equivalentes), verifique changelog/versão/ADRs.
3. Atualize `version.properties` e notas de release quando aplicável.
4. Liste checklist manual do aparelho: instalação, permissões, bloqueio, reboot.
5. **Não** faça push, tag, merge ou GitHub Release sem autorização explícita.

Relate: versão, branch, gates, checklist e comandos exatos pro usuário aprovar.
