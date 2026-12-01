# GitFlow

## Modelo

```
main ─────●────────────────●────────────●──────────► (produção, tags)
           \              / \          /
            \    hotfix  /   \ release/
             \          /     \      /
develop ──────●───●────●───────●────●──────────────► (integração)
               \ /     \     /
                ●       ●───●   feature/*
```

- `main`: sempre instalável e marcada com tag `vX.Y.Z`.
- `develop`: integração contínua; próxima release.
- `feature/*`: uma funcionalidade; vida curta; nasce e morre em `develop`.
- `release/*`: estabilização; só bugfix, versão e documentação.
- `hotfix/*`: correção urgente; nasce de `main` e volta para `main` + `develop`.

## Ciclo de uma feature

```bash
git switch develop && git pull
git switch -c feature/blocking-overlay
# commits pequenos e convencionais
git push -u origin feature/blocking-overlay
# PR -> develop (CI verde, 1 review)
```

- Merge com **squash** em `develop`; o título do squash segue Conventional Commits.
- Delete a branch após o merge.
- PR > 400 linhas? Divida em PRs encadeados.

## Release

```bash
git switch develop && git pull
git switch -c release/0.2.0
# bump version.properties, changelog, correções finais
# PR -> main; após merge:
git tag -a v0.2.0 -m "v0.2.0"
git push origin v0.2.0
# back-merge:
git switch develop && git merge --no-ff release/0.2.0 && git push
```

O workflow `release.yml` roda na tag: build assinado, `SHA256SUMS`, GitHub Release.
Antes da tag, execute o checklist manual no aparelho.

## Hotfix

```bash
git switch main && git pull
git switch -c hotfix/0.2.1
# correção mínima + teste
# PR -> main; merge; tag v0.2.1
git switch develop && git merge --no-ff hotfix/0.2.1 && git push
```

## Versionamento

- `MAJOR.MINOR.PATCH` (SemVer).
- `MINOR` para feature, `PATCH` para correção, `MAJOR` para quebra de dados/contrato.
- `versionCode = MAJOR*10000 + MINOR*100 + PATCH` (mínimo 1).
- Fonte única: `version.properties`. A tag é a verdade do release.
- `0.y.z` enquanto o app não estiver em uso diário.

## Conventional Commits

```
feat(blocking): adiciona overlay de pausa
fix(recurrence): corrige wrap de rotina noturna
docs(rules): explica handoff do QA
chore(ci): cacheia Gradle
```

Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
Escopos sugeridos: `app`, `domain`, `data`, `native`, `blocking`, `ui`, `ci`, `docs`, `release`, `deps`.

## Regras de proteção (GitHub)

Em `main` e `develop`, configure:

- Require a pull request before merging (1 aprovação).
- Require status checks: `CI / size`, `CI / js`, `CI / android`.
- Require branches to be up to date.
- Do not allow force pushes ou deletions.

## Checklist de release

- [ ] `make ci` verde e branch atualizada.
- [ ] `version.properties` bumpado + changelog.
- [ ] Migração testada com banco da versão anterior.
- [ ] APK release instalado no aparelho (`adb install -r`).
- [ ] Bloqueio validado (5 apps, tela apagada, reboot, pausa).
- [ ] Backup exportado/restaurado.
- [ ] Tag `vX.Y.Z` criada e GitHub Release publicado.
- [ ] Back-merge em `develop` feito.
