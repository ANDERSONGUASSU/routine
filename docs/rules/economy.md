# Economia de cota (modelos free)

## Princípio

- A cota free é um limite de **requisições**, não um saldo de tokens.
- Cada ida e volta do modelo conta: prompt, leitura, edição, comando, subagente e retry.
- Um modelo só: **Big Pickle**. Não distribua especialistas free; a cota tende a ser
  compartilhada e trocar de modelo não contorna o limite.
- Economize **passos**, não apenas texto. Contexto grande causa compactação e retrabalho.

## Sessão

- Uma tarefa por sessão; abra outra ao mudar de assunto, PR ou feature.
- Se o contexto crescer demais, resuma as decisões e reinicie em vez de compactar várias vezes.
- Não peça "leia o repositório inteiro". Informe caminhos e use `rg`/`glob` antes de `read`.
- Pare no primeiro loop ou erro repetido; corrija à mão e retome com instrução objetiva.
- Evite anexar arquivos inteiros quando um trecho ou um `git diff --stat` resolve.

## Pipeline

- Tarefa pequena: um agente direto (ou o orquestrador), sem pipeline completo.
- Tarefa média: orquestrador + um especialista + validação focada.
- Pipeline `backend → frontend → test → qa` só para mudança transversal.
- Não paralelize subagentes sem independência real; cada um é uma conversa com vários passos.
- Handoff mínimo: objetivo, arquivos, critérios de aceite, testes e o que não tocar.
  Isso evita exploração e retrabalho.

## Comandos e validação

- Agrupe comandos independentes numa rodada (ex.: lint + typecheck).
- Rode teste direcionado durante a implementação; `make ci` uma vez no fim.
- Limite saída de comandos com `head`, `rg -n` ou `--silent`; não despeje arquivos inteiros.
- Não repita a mesma suíte após cada linha alterada.
- Use `git diff --stat` e leia só os arquivos tocados.

## Monitoramento

- `make usage` mostra tokens, steps e custo local do dia.
- `steps` é um bom proxy de requisições, mas não é a cota oficial do servidor.
- Não há medidor confiável do free antes do erro; `Free usage limit reached` é o aviso real.

## Exceções

- Segurança, bloqueio nativo no aparelho e QA crítico não entram em modo econômico.
- Nesses casos, valide de verdade: o custo de um bug é maior que algumas requisições.
