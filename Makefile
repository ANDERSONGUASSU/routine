SHELL := /bin/bash
.DEFAULT_GOAL := help
APK := android/app/build/outputs/apk/release/app-release.apk

.PHONY: help hooks deps lint typecheck test size ci usage android dev apk install e2e clean version

help: ## Lista os comandos
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-12s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

hooks: ## Instala os git hooks do lefthook
	@command -v lefthook >/dev/null || { echo "Instale o lefthook: https://github.com/evilmartians/lefthook"; exit 1; }
	lefthook install

deps: ## Instala dependências JS
	npm ci

lint: ## ESLint
	npm run lint

typecheck: ## tsc --noEmit
	npm run typecheck

test: ## Jest com cobertura
	npm test -- --coverage --runInBand

size: ## Limite de 100 linhas por arquivo
	bash scripts/check-file-size.sh

usage: ## Uso local do OpenCode (tokens/steps)
	opencode stats --days 1 --models --cost

ci: size lint typecheck test ## Gates locais completos

android: ## Roda o app no aparelho/emulador
	npx react-native run-android

dev: ## Metro com cache limpo
	npx react-native start --reset-cache

apk: ## APK release assinado
	cd android && ./gradlew assembleRelease

install: ## Instala o APK release via adb
	@test -f "$(APK)" || { echo "APK não encontrado. Rode 'make apk'."; exit 1; }
	adb install -r "$(APK)"

e2e: ## Fluxos Maestro
	maestro test e2e

clean: ## Limpa build/coverage
	cd android && ./gradlew clean
	rm -rf coverage

version: ## Mostra a versão
	@grep -E '^VERSION_(MAJOR|MINOR|PATCH|CODE)=' version.properties
