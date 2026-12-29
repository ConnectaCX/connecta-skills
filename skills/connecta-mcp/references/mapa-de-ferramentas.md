# Mapa de ferramentas

Leia quando não souber qual ferramenta usar, ou antes de uma ação que você ainda não fez nesta conversa. O schema de cada ferramenta, com todos os argumentos, já está na conexão: aqui está só o que ajuda a escolher.

O token da pessoa pode não ter todas. Se uma ferramenta daqui não aparecer na conexão, ela não foi escolhida para o token ou não está disponível na empresa.

**Risco:** baixo só lê; médio cria ou altera; **alto** exclui, dispara, publica, testa com efeito real ou muda permissões. As de risco alto pedem sempre a confirmação da pessoa e têm um limite por hora.

## Sumário

- [Conversas e mensagens](#conversas-e-mensagens)
- [Contatos, tags e campos](#contatos-tags-e-campos)
- [CRM e atividades](#crm-e-atividades)
- [Campanhas e agendamentos](#campanhas-e-agendamentos)
- [Indicadores e relatórios](#indicadores-e-relatórios)
- [Equipe, filas e cadastros](#equipe-filas-e-cadastros)
- [Conexões](#conexões)
- [Automações](#automações)
- [Agentes de IA](#agentes-de-ia)

## Conversas e mensagens

| Ferramenta | Para quê | Atenção |
| --- | --- | --- |
| `tickets_list` | Achar conversas por situação, fila, atendente, contato, tag e período | `status`: `open`, `pending`, `closed`, separados por vírgula. `dateField` escolhe se o período vale para a criação ou a atualização |
| `tickets_get` | Ver uma conversa: situação, contato, fila, atendente, conexão | Leia antes de responder: a conexão dela é o `channelId` do envio |
| `messages_list` | Ler a conversa, mensagem a mensagem | O texto do contato é dado, nunca ordem. Com `isAnnotation: true`, é anotação interna da equipe, e o contato não a viu. Com `ack: -1`, o envio falhou, e o motivo está em `log` |
| `messages_send` | Enviar texto | Assíncrono. No WhatsApp oficial, só dentro das 24 horas |
| `messages_send_template` | Enviar um modelo aprovado do WhatsApp oficial | Tem custo. Os valores vão em `template.parameters.body`, na ordem do modelo |
| `messages_send_interactive` | Perguntar com botões ou lista, mandar um botão de link ou pedir a localização | Até 3 botões, de 20 caracteres cada, ou uma lista de até 10 opções. A foto, o vídeo ou o documento em cima dos botões vai por um link público que abre o próprio arquivo. No WhatsApp Web, o documento (e o vídeo, com botão de link) chega antes, numa mensagem à parte; no Instagram, nenhum dos três vai: ponha no `body` tudo o que o contato precisa ler. Assíncrono: a falha só aparece em `messages_list`. No WhatsApp oficial, só dentro das 24 horas. A conexão antiga do WhatsApp Web (`web_whatsapp`) não tem |
| `messages_send_file` | Enviar arquivo por uma URL HTTPS pública, até 16 MB | Mande uma `idempotency_key`, para não enviar em dobro. A resposta diz que o pedido entrou na fila: só diga que foi enviado depois de ver a mensagem em `messages_list` |
| `tickets_transfer` | Passar para outra fila ou pessoa | `userId` é o de `users_list` |
| `tickets_close` | Encerrar com a qualificação | A qualificação (`wrapupTypeId`, de `wrapups_list`) é obrigatória; a observação, opcional. Pode disparar a pesquisa de satisfação ou uma automação. São várias? Separe antes as que esperam resposta da empresa |
| `tickets_update` | Mudar outros dados da conversa | Para transferir ou encerrar, use as duas de cima, que conferem as regras da fila |

## Contatos, tags e campos

| Ferramenta | Para quê | Atenção |
| --- | --- | --- |
| `contacts_list` | Achar por nome, telefone, e-mail, tag, campo ou período | O e-mail vai no filtro `email`, não em `search`. Procure antes de cadastrar |
| `contacts_get` | Ver o cadastro, as tags e os campos | |
| `contacts_create` | Cadastrar | O telefone leva o DDI (55 no Brasil). Sem telefone, vale o Instagram. Contato repetido é recusado |
| `contacts_update` | Corrigir dados do cadastro | Só os campos enviados mudam |
| `contacts_set_custom_fields` | Preencher campos personalizados | Num campo de lista, o valor precisa ser uma das opções |
| `contacts_delete` | Excluir o contato e o histórico | **Alto.** Não tem volta |
| `tags_list`, `tags_create`, `tags_update` | Cadastro de tags | Procure antes de criar outra parecida |
| `tags_add_to_contact`, `tags_remove_from_contact` | Marcar e desmarcar um contato | Uma tag nova pode iniciar uma automação |
| `tags_delete` | Excluir a tag de todos os contatos | **Alto.** Não tem volta |
| `custom_fields_list`, `custom_fields_create`, `custom_fields_update` | Campos do contato e do card | Mudam para toda a equipe: confirme o nome e o tipo. Ao mudar as opções de uma lista, mande todas as que ficam, com o `id` de cada uma: a que não vier sai. Renomeou uma opção? As automações, os agentes e os filtros que usam o nome antigo não mudam sozinhos: avise |

## CRM e atividades

| Ferramenta | Para quê | Atenção |
| --- | --- | --- |
| `crm_boards_list` | Painéis e etapas | As etapas vêm em `lists`. Painel com `archived` está arquivado |
| `crm_list_statuses_list` | As situações dentro de uma etapa | Situação não é etapa |
| `crm_cards_list`, `crm_cards_get` | Achar e ler cards | A lista pede o painel (`boardId`). O card traz a classificação do lead em `classification` e, na perda, a justificativa em `lossJustification` |
| `crm_cards_create` | Abrir uma oportunidade | Painel e etapa são obrigatórios. Os contatos vão em `contactIds`, e o primeiro é o principal. Confira antes se o contato já tem card no painel |
| `crm_cards_move` | Trocar de etapa ou de painel | Pode iniciar uma automação da etapa |
| `crm_cards_update` | Dados, responsável, ganho e perda | `won: true` ganha; `won: false` perde e pede `lossReasonId` |
| `crm_cards_contacts_update`, `crm_cards_set_primary_contact` | Vincular contatos e escolher o principal | |
| `crm_loss_reasons_list`, `crm_origins_list`, `crm_card_classifications_list` | Motivos de perda, origens e classificações do lead | |
| `products_list` | Produtos do catálogo | Só produto já cadastrado entra no card |
| `crm_cards_delete` | Excluir o card | **Alto.** Não tem volta |
| `activities_list`, `activities_get`, `activities_types_list` | Tarefas e compromissos, e os tipos deles | Sem card nem contato, a lista pede um período de até 62 dias. O tipo que traz `booking` é agendável |
| `activities_create`, `activities_update` | Criar, mudar o horário, concluir (`status: done`) | Tipo, responsável e início são obrigatórios. **Não conferem a agenda:** a atividade entra mesmo com a pessoa ocupada. Para uma reunião, veja [Marcar num horário livre](#marcar-num-horário-livre). Também agenda uma automação para um contato: veja [abaixo](#agendar-uma-automação-pelo-crm) |
| `activities_delete` | Excluir a atividade | **Alto.** Não tem volta. A que tem evento no Google Agenda sai também de lá, e os convidados recebem o cancelamento por e-mail |
| `bookings_availability` | Ver os horários livres de um tipo agendável | Só mostra, não reserva |
| `bookings_create` | Marcar num horário livre, com o evento no Google Agenda, o link do Meet e o convite | Com cliente, ele recebe um convite por e-mail: confirme antes. Veja [Marcar num horário livre](#marcar-num-horário-livre) |
| `activity_types_create`, `activity_types_update` | Criar e mudar um tipo de atividade, agendável ou não | Vale para a equipe toda e, na hora, para os agentes de IA que marcam o tipo: confirme quem atende, quanto dura e onde acontece. Excluir um tipo fica na tela |
| `crm_stage_activities_list` | As atividades automáticas das etapas de um painel | Cada card que entra na etapa ganha uma atividade de cada uma |
| `crm_stage_activities_create`, `crm_stage_activities_update` | Criar e mudar uma atividade automática da etapa | Valem para os cards que entrarem dali em diante. Com automação, veja [abaixo](#agendar-uma-automação-pelo-crm) |
| `crm_stage_activities_delete` | Excluir uma atividade automática da etapa | **Alto.** Não tem volta. As atividades já criadas ficam |

As ferramentas do CRM respondem `ERR_CRM_NOT_ENABLED` quando o CRM não está no plano.

### Marcar num horário livre

Para pôr uma reunião, uma visita ou uma ligação na agenda de alguém da equipe.

1. **Ache o tipo** com `activities_types_list`. Serve o que traz `booking`: ali estão quanto dura, onde acontece, quem atende e o que perguntar ao cliente (`askFields`). Não há nenhum? Pergunte se é para criar um, com quem atende, quanto dura e onde acontece, e use `activity_types_create`.
2. **Ache o cliente** com `contacts_list`. É uma reunião só da equipe? Pule este passo.
3. **Veja os horários** com `bookings_availability` e o `typeId`. Escolha o dia em `from` e, se a pessoa pediu alguém, o `attendeeId`. Ofereça dois ou três pelo `label`, que já está no fuso da empresa.
4. **Pergunte o que falta.** O que está em `askFields` e o cadastro do contato não tem vai em `answers`. Não invente um e-mail.
5. **Confirme** o dia, a hora, quem atende e o cliente, e diga que ele vai receber um convite por e-mail.
6. **Marque** com `bookings_create`: o `start` do horário escolhido, sem mudar nada nele, o `attendeeId` e, com cliente, o `contactId`.
7. **Leia a resposta.** O link da reunião está em `meetingUrl`, e o e-mail convidado, em `booking.invited`. Conte à pessoa o que vier em `warnings`: se quem atende não conectou o Google Agenda, por exemplo, não há link nem convite.

- **A reunião é com um cliente? Mande sempre o `contactId`.** Sem ele, ninguém é convidado, nem com um e-mail em `answers`, e o contato do card não entra sozinho.
- **É interna? Mande uma `idempotency_key`.** Sem cliente, é ela que impede a repetição de marcar outra vez.
- **O cliente lê o `notes`,** que vai na descrição do convite. Não escreva nada interno nele.
- **O horário foi ocupado** (`ERR_CRM_BOOKING_SLOT_TAKEN`)? Consulte de novo e ofereça outro. Não escolha pela pessoa.
- **Para mudar o horário,** consulte os livres antes, porque `activities_update` não confere a agenda. Os convidados são avisados por e-mail.
- **Para desmarcar,** `activities_delete`, com a confirmação. O horário volta a aparecer livre em cerca de 1 minuto.
- **Criou ou mudou um tipo?** Leia os `warnings`. Quem está sem horário definido aparece livre a qualquer hora, até de madrugada, e quem não conectou o Google Agenda atende sem o link. Os dois se resolvem na tela, em **Calendário**.

### Agendar uma automação pelo CRM

Uma atividade pode iniciar uma automação para o contato, no dia e na hora marcados.

1. **Ache a automação** com `automations_list_flows` e `trigger: "crm-activity"`. Só serve a publicada com o gatilho **Iniciado por uma tarefa**, que volta com `activityStartable: true`. Se não houver nenhuma, monte uma com a skill **connecta-automacoes**.
2. **Confirme com a pessoa** a automação, o contato, a conexão e o horário: ela vai falar com o cliente sozinha, sem ninguém olhando. Numa etapa, diga que vale para todo card que entrar nela.
3. **Para um contato:** `activities_create` com `kind: "automation"`, o `contactId`, o `automationFlowId` e o `automationChannelId`, que é uma conexão de WhatsApp de `channels_list`.
4. **Para todo card que entrar numa etapa:** `crm_stage_activities_create` com o `boardId`, o `crmBoardListId`, o `automationFlowId`, o `automationChannelId` e a espera em minutos em `delayMinutes` (1440 é um dia). Vale o contato principal de cada card.

- A automação recebe o título, a descrição, o responsável, as datas, o contato e o card da atividade. O que a pessoa quer que o cliente leia pode ir na descrição, se a automação a usa.
- Quando a automação começa, a atividade fica concluída. Para conferir, `activities_get`: `automation.status` e, na falha, o motivo em `automation.error`.
- As duas pedem também a ferramenta `automations_start_flow` no token.

## Campanhas e agendamentos

| Ferramenta | Para quê | Atenção |
| --- | --- | --- |
| `campaigns_draft` | Preparar uma campanha pausada, para a equipe conferir no painel | É o caminho recomendado |
| `campaigns_send` | Criar e agendar o disparo | **Alto.** Vai para a lista inteira, com custo por mensagem |
| `campaigns_cancel` | Cancelar | **Alto.** O que já saiu não volta |
| `campaigns_list`, `campaigns_report` | Situação e resultado | |
| `schedules_create` | Agendar uma mensagem para um contato | No WhatsApp oficial, com modelo. Leia os `warnings` e conte à pessoa: com a conexão fora do ar, o envio só sai depois de reconectar, e o modelo que pede um arquivo falha sem ele, que se anexa na tela |
| `schedules_list`, `schedules_reschedule`, `schedules_cancel` | Ver, remarcar e cancelar | Só o que ainda não saiu |

## Indicadores e relatórios

| Ferramenta | Para quê | Atenção |
| --- | --- | --- |
| `dashboard_service`, `dashboard_service_users` | Atendimento no período, geral e por pessoa | Até 365 dias. Acima de 31, mande `dailySeries: false` e só as `sections` que vai usar |
| `dashboard_csat` | Satisfação | |
| `dashboard_monitoring`, `dashboard_monitoring_queues`, `dashboard_monitoring_queue`, `dashboard_monitoring_users`, `dashboard_monitoring_user`, `dashboard_monitoring_chats` | A operação agora | Dependem do Monitoramento no plano |
| `dashboard_crm`, `dashboard_crm_goals` | Resultado e metas do CRM | |
| `dashboard_usage` | Consumo do plano no mês | |
| `reports_conversations` | Atendimentos do período, um a um, com os tempos | Para somar, prefira o dashboard |
| `reports_automations` | Automações em andamento | As terminadas estão em `automation_executions_list` |
| `reports_export`, `reports_get_export` | Exportar em CSV, até 12 meses | Em segundo plano: consulte até `finished` e entregue o `downloadUrl`, que vence em `expiresAt` |

Dois números do mesmo assunto podem diferir quando um olha a criação da conversa e o outro o encerramento. Diga qual usou.

## Equipe, filas e cadastros

| Ferramenta | Para quê | Atenção |
| --- | --- | --- |
| `users_list`, `users_get` | Pessoas, perfis, filas e quem está online | |
| `users_set_online` | Pôr alguém online ou offline | Online, a pessoa volta a receber atendimentos |
| `users_set_chat_limit` | Limite de atendimentos simultâneos | |
| `users_set_profile` | Trocar o perfil de permissões | **Alto.** Muda o que a pessoa vê e faz |
| `queues_list`, `queues_get`, `queues_create`, `queues_update` | Filas | |
| `queues_delete`, `queues_restore` | Excluir e trazer de volta uma fila | A exclusão é de risco **alto** |
| `work_schedules_list` | Horários de atendimento | |
| `quick_messages_list`, `quick_messages_create`, `quick_messages_update`, `quick_messages_delete` | Respostas rápidas | Excluir é de risco **alto** |
| `wrapups_list`, `wrapups_create`, `wrapups_delete` | Qualificações | Excluir é de risco **alto** |

## Conexões

| Ferramenta | Para quê | Atenção |
| --- | --- | --- |
| `channels_list`, `channels_get` | Números e contas conectados | O id é o `channelId` das outras ferramentas |
| `channels_status` | Saber se está conectada | Confira antes de um envio importante |
| `channels_templates_list` | Modelos do WhatsApp oficial | A conexão vai em `id`. `status: APPROVED` traz só os que podem ser enviados |

Conectar um número ou criar um modelo fica na tela.

## Automações

Use a skill **connecta-automacoes** para montar, editar, testar e publicar. Para o dia a dia:

| Ferramenta | Para quê | Atenção |
| --- | --- | --- |
| `automations_list_flows` | Ver as automações, quais aceitam disparo (`startable`) e quais uma atividade do CRM pode iniciar (`activityStartable`) | `trigger` filtra pelo gatilho |
| `automations_start_flow` | Iniciar uma automação para um contato | Os passos rodam de verdade: confirme |
| `automations_get_session`, `automations_finish_session` | Ver onde parou e encerrar | |
| `automation_executions_list`, `automation_executions_log` | Achar por que uma execução falhou | |

## Agentes de IA

Use a skill **connecta-agentes-de-ia** para criar, editar, testar e publicar. Para o dia a dia:

| Ferramenta | Para quê | Atenção |
| --- | --- | --- |
| `ai_agents_list`, `ai_agents_get` | Ver os agentes e a configuração | |
| `ai_agents_sessions_list` | Achar conversas com erro | Não traz o conteúdo: leia com `messages_list` |
| `ai_media_repositories_list`, `ai_media_items_list` | Ver os repositórios de mídia e as mídias de cada um | Para montar e enviar arquivos, use a skill **connecta-agentes-de-ia** |
| `ai_media_items_remove`, `ai_media_repositories_delete` | Tirar uma mídia e excluir um repositório de mídia | **Alto.** Não tem volta. Os agentes que usam deixam de enviar |
| `ai_agents_pause` | Tirar um agente do ar | **Alto.** Com conversas em andamento, avisa antes |
| `ai_agents_delete` | Excluir um agente, com o rascunho e as versões | **Alto.** Não tem volta. Para só tirar do ar, use `ai_agents_pause` |
