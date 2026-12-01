# Código — TypeScript, React Native e Kotlin

## TypeScript

- `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`.
- Proibido `any`. Na borda externa use `unknown` + validação (Zod quando entrar dependência).
- Prefira `type` para uniões/contratos e `interface` para objetos extensíveis.
- Exporte nomeado; evite `default export` (exceto telas exigidas pelo navegador).
- Sem `enum`; use união de strings + `as const`.
- Funções ≤40 linhas; early return em vez de `else` aninhado.

## Resultado e erros

- Domínio retorna `Result<T, E>` (`ok`/`err`), não lança exceção para fluxo esperado.
- Infraestrutura pode lançar; o repositório converte em `Result` na borda.
- Mensagem de erro para o usuário é curta e em pt-BR; log técnico em inglês, sem PII.

## Tempo e datas

- Persistência: `epoch_ms` (UTC) para eventos e `local_date` (`YYYY-MM-DD`) para o dia lógico.
- Cálculo: `date-fns` (locale `pt-BR`), nunca `moment`.
- `new Date()`/`Date.now()` só no `SystemClock`; domínio recebe `Clock`.
- Semana começa na segunda (padrão pt-BR), configurável apenas se necessário.
- DST: compare por `local_date` e minutos; nunca por diferença de 24 h.

## React Native

- Componentes de função, um por arquivo, ≤100 linhas.
- Hooks: `use*`, sem efeito colateral em render; dependências completas.
- Estado global só para dado compartilhado (Zustand com seletor `shallow`).
- Estado derivado do banco/relógio; não duplique em store.
- Listas longas com `FlashList`; linha memoizada.
- Estilo via `src/ui/tokens`; nada de hex/espaçamento mágico.
- Acessibilidade: `accessibilityLabel`, `role`, alvo ≥44 dp, contraste AA.
- Toda tela trata loading, vazio, erro e sucesso.

## Kotlin

- Um conceito por arquivo; ≤100 linhas; funções ≤40.
- Corrotinas com `Dispatchers.IO` para disco; nunca bloquear a main thread.
- `data class` imutável para DTOs; snapshots com `@Serializable`.
- `AccessibilityService`: sempre remover overlay em `onDestroy`/`onUnbind` e tratar `onInterrupt`.
- Sem `GlobalScope`; escopo do serviço com `SupervisorJob`.
- Logs com tag curta; sem dados sensíveis.

## Proibido

- `fetch`, `axios`, SDK de analytics, crash reporter remoto ou qualquer rede.
- `AsyncStorage` para dados de domínio (use SQLite).
- `setTimeout`/`setInterval` para agenda ou bloqueio (use alarmes + reconcile).
- Segredo/token no repositório; keystore e `.env` são ignorados.
- Dependência nova sem justificativa e aprovação do orquestrador.

## Idioma

- Código, nomes, commits e logs: **inglês**.
- UI, mensagens e documentação de produto: **pt-BR**.
- Comentário só quando explica o "porquê"; o "o quê" deve estar no código.
