# Projeto: Aplicativo pessoal de rotina, tarefas e bloqueio inteligente de aplicativos

## 1. Objetivo do projeto

Desenvolver um aplicativo mobile pessoal para Android, utilizando React Native e TypeScript, com foco em organização pessoal, gerenciamento de rotinas, execução de tarefas, criação de hábitos e controle de acesso a aplicativos instalados no celular.

O principal diferencial do aplicativo será um sistema inteligente de bloqueio de aplicativos.

O usuário poderá selecionar quais aplicativos deseja bloquear (Instagram, Facebook, YouTube, TikTok, jogos etc.). Esses aplicativos permanecerão bloqueados durante as rotinas programadas e serão liberados automaticamente quando todas as tarefas obrigatórias da rotina forem concluídas.

O objetivo é incentivar disciplina, produtividade e cumprimento das responsabilidades diárias, oferecendo liberdade para utilizar os aplicativos bloqueados durante o tempo livre.

O aplicativo será de uso pessoal, instalado diretamente no meu próprio celular. Não preciso de sistema multiusuário, planos pagos, assinaturas ou infraestrutura de SaaS.

## 2. Tecnologias

Utilizar:

- React Native.
- TypeScript.
- Android como plataforma prioritária.
- Kotlin para funcionalidades nativas do Android.
- SQLite ou banco local equivalente para persistência dos dados.
- Arquitetura modular, organizada e escalável.
- Notificações locais do Android.
- Armazenamento persistente das configurações e rotinas.

O aplicativo deve funcionar offline, sem depender de servidores externos.

**Atenção:** o bloqueio de outros aplicativos precisa ser implementado por meio de recursos nativos do Android, como AccessibilityService, UsageStatsManager e mecanismos apropriados de controle de abertura de aplicativos. Criar um módulo nativo integrado ao React Native.

Não utilizar somente notificações ou alertas visuais como mecanismo de bloqueio. O bloqueio precisa funcionar efetivamente quando o usuário tentar abrir um aplicativo selecionado.

## 3. Sistema de rotinas

O aplicativo deverá permitir organizar o dia em três rotinas principais:

- Manhã.
- Tarde.
- Noite.

Cada rotina deverá possuir:

- Nome personalizável.
- Horário de início.
- Horário de término.
- Lista de tarefas vinculadas.
- Configuração de recorrência.
- Indicador de progresso.
- Status da rotina.
- Opção de ativar ou desativar.
- Possibilidade de editar horários e tarefas.

Exemplo de configuração:

Manhã: 05:30 às 12:00.
Tarde: 12:00 às 18:00.
Noite: 18:00 às 22:00.

Os horários devem ser totalmente configuráveis pelo usuário.

### Funcionamento das rotinas

Quando uma rotina começar, o aplicativo deverá identificar as tarefas pendentes e verificar quais aplicativos devem permanecer bloqueados.

A rotina será considerada concluída quando todas as tarefas obrigatórias forem finalizadas.

Quando isso acontecer, os aplicativos bloqueados deverão ser liberados imediatamente, mesmo que ainda falte tempo para terminar o horário da rotina.

Exemplo:

Rotina da manhã:
- Início: 05:30.
- Término: 12:00.
- Cinco tarefas programadas.

Se o usuário terminar todas as tarefas às 09:30, os aplicativos serão desbloqueados às 09:30, permitindo que ele aproveite o tempo restante livremente.

Se o usuário não terminar as tarefas até as 12:00, o aplicativo deverá encerrar a rotina conforme as regras configuradas e iniciar a próxima rotina.

### Transição entre rotinas

Quando uma rotina terminar, verificar se existem tarefas não concluídas.

As tarefas pendentes deverão ser transferidas automaticamente para a próxima rotina, respeitando as configurações do usuário.

Exemplo:

A rotina da manhã possui cinco tarefas, mas somente três foram concluídas.

As duas tarefas restantes deverão ser transferidas para a rotina da tarde.

O usuário também poderá transferir manualmente uma tarefa para outra rotina.

Disponibilizar opções:
- Transferir para a próxima rotina.
- Escolher outra rotina.
- Adiar para amanhã.
- Ignorar tarefa.
- Marcar como não realizada.

## 4. Gerenciamento de tarefas

Cada rotina deverá permitir cadastrar diversas tarefas.

Informações de cada tarefa:

- Nome.
- Descrição.
- Horário específico.
- Data de execução.
- Duração estimada.
- Prioridade.
- Categoria.
- Cor ou ícone.
- Lembretes.
- Recorrência.
- Status de conclusão.
- Rotina vinculada.

### Funcionalidades das tarefas

- Criar, editar e excluir tarefas.
- Marcar como concluída.
- Desmarcar tarefa concluída.
- Arrastar e reorganizar tarefas.
- Alterar prioridade.
- Duplicar tarefas.
- Transferir tarefas entre rotinas.
- Adicionar observações.
- Adicionar subtarefas ou checklist.
- Definir horários e duração.
- Adicionar lembretes por notificação.
- Visualizar histórico de execução.

### Recorrência

Permitir configurar tarefas recorrentes:

- Todos os dias.
- Dias específicos da semana.
- Dias úteis.
- Finais de semana.
- Mensalmente.
- A cada determinado número de dias.
- Personalizada.

Exemplo:

Tomar suplemento: todos os dias às 06:00.

Estudar programação: segunda a sexta às 19:00.

Limpar a casa: sábado às 09:00.

As tarefas recorrentes devem gerar automaticamente suas próximas ocorrências, sem duplicar tarefas indevidamente.


## 6. Sistema de bloqueio de aplicativos

Esta será a principal funcionalidade do projeto.

O usuário deverá conseguir visualizar os aplicativos instalados no celular e selecionar quais deseja bloquear.

Exemplo:
- Instagram.
- Facebook.
- TikTok.
- YouTube.
- Jogos.
- Outros aplicativos escolhidos.

### Regras de bloqueio

1. No início de uma rotina, bloquear os aplicativos selecionados.
2. Verificar o progresso das tarefas obrigatórias.
3. Quando todas as tarefas obrigatórias forem concluídas, liberar os aplicativos.
4. Caso existam tarefas pendentes no término da rotina, transferi-las para a próxima rotina.
5. Quando a próxima rotina começar, aplicar novamente as regras de bloqueio.
6. Quando não houver rotina ativa, permitir acesso aos aplicativos.
7. Permitir configurar exceções para aplicativos essenciais.

O usuário deverá poder escolher se deseja bloquear aplicativos durante:
- Todas as rotinas.
- Somente determinadas rotinas.
- Horários personalizados.
- Períodos específicos.

### Tela de bloqueio

Quando o usuário tentar abrir um aplicativo bloqueado, apresentar uma tela informando:

- Aplicativo bloqueado.
- Rotina atualmente ativa.
- Quantidade de tarefas pendentes.
- Progresso da rotina.
- Lista de tarefas ainda não concluídas.
- Horário previsto para término da rotina.
- Mensagem motivacional.

Exemplo:

"Você ainda tem responsabilidades para concluir!"

Progresso: 3 de 5 tarefas concluídas.

Tarefas pendentes:
- Estudar por 30 minutos.
- Organizar o quarto.

Os aplicativos serão liberados automaticamente quando as condições de desbloqueio forem atendidas.

### Proteção contra desativação acidental

Implementar mecanismos para evitar que o serviço de bloqueio seja encerrado facilmente pelo sistema Android.

Orientar o usuário sobre as permissões necessárias, otimização de bateria e funcionamento em segundo plano.

O aplicativo deve funcionar mesmo com a tela desligada e após reiniciar o celular, respeitando as limitações do Android.

Não bloquear aplicativos essenciais do sistema, chamadas de emergência ou configurações necessárias para recuperação do próprio aplicativo.

## 7. Lembretes e notificações

Implementar um sistema completo de notificações locais.

O usuário poderá configurar lembretes para tarefas e rotinas.

Funcionalidades:
- Notificação em horário específico.
- Notificação antes do horário programado.
- Notificações recorrentes.
- Lembretes de tarefas atrasadas.
- Notificação de início de rotina.
- Notificação de término de rotina.
- Notificação de conclusão de todas as tarefas.
- Lembrete de tarefas pendentes.

Permitir configurar diferentes antecedências, como 5, 10, 15 ou 30 minutos.

## 8. Painel principal (Dashboard)

Criar uma tela inicial moderna e intuitiva.

Apresentar:

- Data atual.
- Saudação personalizada.
- Rotina atual.
- Horário de início e término.
- Progresso da rotina.
- Quantidade de tarefas concluídas.
- Quantidade de tarefas pendentes.
- Próxima rotina.
- Próximo compromisso.
- Tempo livre disponível.
- Status do bloqueador de aplicativos.

O usuário deverá conseguir marcar tarefas como concluídas diretamente no painel.

O progresso deverá ser atualizado em tempo real.

## 9. Histórico e estatísticas

Criar uma área para acompanhar a evolução pessoal.

Exibir:

- Rotinas concluídas.
- Tarefas concluídas.
- Tarefas não realizadas.
- Taxa de conclusão diária.
- Taxa de conclusão semanal.
- Taxa de conclusão mensal.
- Sequência de dias produtivos.
- Hábitos mantidos.
- Tempo estimado dedicado às atividades.

Apresentar gráficos simples e intuitivos.

## 10. Configurações adicionais

Disponibilizar:

- Tema claro e escuro.
- Personalização de cores.
- Sons de notificações.
- Configuração de dias da semana.
- Configuração de horários.
- Configuração de aplicativos bloqueados.
- Exceções de bloqueio.
- Backup e restauração local.
- Exportação dos dados.
- Proteção das configurações por PIN.
- Opção de pausar temporariamente o bloqueador, com regras configuráveis.

## 11. Design e experiência do usuário

Utilizar como referência visual e funcional o HabitNow.

Quero uma interface:
- Moderna.
- Minimalista.
- Intuitiva.
- Rápida.
- Organizada.
- Com excelente experiência mobile.

Utilizar cards, ícones, cores para categorias, indicadores de progresso e navegação inferior.

A navegação deve contemplar:

1. Início.
2. Rotinas.
3. Listas.
4. Estatísticas.
5. Configurações.

Evitar telas poluídas e excesso de informações.

Priorizar facilidade para adicionar tarefas, marcar atividades concluídas e visualizar o progresso diário.

## 12. Regras importantes de funcionamento

O sistema deverá trabalhar com uma máquina de estados para controlar corretamente as rotinas e o bloqueio.

Estados possíveis:

- Sem rotina ativa.
- Rotina aguardando início.
- Rotina em andamento.
- Rotina concluída.
- Rotina encerrada com tarefas pendentes.
- Próxima rotina aguardando início.

O bloqueador deverá consultar o estado atual das rotinas e tarefas.

Não depender exclusivamente de timers em memória, pois o Android pode encerrar processos em segundo plano.

Utilizar mecanismos persistentes e serviços nativos adequados para manter a sincronização dos horários, notificações e bloqueios.

Garantir que alterações de horário, reinicializações do celular e mudanças de data não deixem o sistema em estado inconsistente.

## 13. Arquitetura e organização do código

Desenvolver o projeto com separação clara entre:

- Componentes visuais.
- Telas.
- Navegação.
- Serviços.
- Hooks.
- Contextos ou gerenciamento de estado.
- Banco de dados.
- Modelos e tipos TypeScript.
- Módulos nativos Android.
- Sistema de notificações.
- Motor de rotinas.
- Motor de bloqueio.

Priorizar código limpo, reutilizável e de fácil manutenção.

## 14. Estratégia de desenvolvimento

Não tentar implementar tudo de uma vez.

Desenvolver por etapas:

**Etapa 1 — Estrutura inicial**
- Configuração do React Native.
- Navegação.
- Identidade visual.
- Banco de dados local.
- Dashboard.

**Etapa 2 — Rotinas e tarefas**
- Criação e edição de rotinas.
- Gerenciamento de tarefas.
- Recorrência.
- Transferência de tarefas.
- Listas personalizadas.

**Etapa 3 — Notificações**
- Lembretes.
- Agendamentos.
- Notificações recorrentes.
- Alertas de rotinas.

**Etapa 4 — Bloqueador Android**
- Listagem de aplicativos instalados.
- Seleção dos aplicativos.
- Permissões necessárias.
- Serviço nativo de bloqueio.
- Regras de bloqueio e desbloqueio.
- Integração com o motor de rotinas.

**Etapa 5 — Estatísticas e melhorias**
- Histórico.
- Gráficos.
- Relatórios.
- Backup.
- Personalização.

## 15. Critérios de aceitação

O projeto somente será considerado funcional quando:

1. For possível criar rotinas de manhã, tarde e noite com horários independentes.
2. For possível criar tarefas dentro de cada rotina.
3. For possível configurar tarefas recorrentes.
4. For possível criar listas independentes, conforme a experiência do HabitNow.
5. For possível transferir tarefas manualmente entre rotinas.
6. Tarefas pendentes forem transferidas automaticamente conforme as regras estabelecidas.
7. Os aplicativos selecionados forem efetivamente bloqueados durante as rotinas.
8. Todos os aplicativos bloqueados forem liberados assim que as tarefas obrigatórias forem concluídas.
9. Os aplicativos forem bloqueados novamente quando a próxima rotina começar.
10. Notificações funcionarem mesmo com o aplicativo fechado.
11. Os dados permanecerem salvos após fechar ou reiniciar o celular.
12. O sistema funcionar sem internet.

**Resultado esperado:** um aplicativo pessoal de produtividade que combine as melhores funcionalidades de gerenciamento de tarefas e hábitos do HabitNow com um bloqueador inteligente de aplicativos, utilizando o cumprimento das rotinas como condição para liberar o acesso às distrações digitais.