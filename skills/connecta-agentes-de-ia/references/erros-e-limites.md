# Pendências, erros e limites

## Sumário

- [Pendências que impedem publicar](#pendências-que-impedem-publicar)
- [Avisos que valem corrigir](#avisos-que-valem-corrigir)
- [Erros ao criar e editar](#erros-ao-criar-e-editar)
- [Erros ao publicar, pausar e excluir](#erros-ao-publicar-pausar-e-excluir)
- [Erros das bases de conhecimento](#erros-das-bases-de-conhecimento)
- [Erros do repositório de mídia](#erros-do-repositório-de-mídia)
- [Erros ao testar](#erros-ao-testar)
- [Erros das APIs da conta](#erros-das-apis-da-conta)
- [Erros nas conversas reais](#erros-nas-conversas-reais)
- [Limites](#limites)

Os erros de qualquer ferramenta (permissão, limite por minuto, tempo esgotado) estão na skill connecta-mcp. A lista completa dos códigos é pública: https://docs.connectadesk.com/essentials/erros.

## Pendências que impedem publicar

`ai_agents_check` devolve em `issues`, cada uma com um `code`:

| `code` | O que falta | Onde resolver |
| --- | --- | --- |
| `name_required` | O nome do agente | `name` |
| `block_required`, `markdown_empty` | O texto de um bloco obrigatório, ou o texto único vazio | `instructions` |
| `instructions_too_long` | Passou de 50.000 caracteres | Leve informação para a base |
| `connections_required` | O atendimento direto está ligado sem conexão | `channels.direct.connectionIds` |
| `schedule_missing` | O horário de trabalho escolhido foi excluído | `channels.direct.workScheduleId` |
| `channel_conflict` | Outro agente publicado já atende essa conexão e fila | Troque a conexão ou a fila, ou pause o outro com o ok da pessoa |
| `conversation_entry_required` | Ninguém chama o agente: direto, automação, equipe e outro agente estão desligados | `channels` |
| `transfer_queue_required` | A fila padrão da transferência | `behaviors.transfer.queueId` |
| `agent_transfer_empty` | Passar para outro agente está ligado, sem nenhum agente na lista | `behaviors.agentTransfer.agents` |
| `limit_queue_required` | A fila do limite de respostas. É pedida mesmo com o limite em 0 | `service.limitQueueId` |
| `balance_queue_required` | A fila para quando os créditos acabam | `behaviors.outOfBalance` |
| `finish_wrapups_missing`, `wrapup_unavailable` | Ele encerra sem ter uma qualificação ativa, ou com uma que foi excluída | `wrapups`, dentro de `behaviors.finish`, que vai inteiro |
| `mention_wrapup_finish_off` | O texto cita uma qualificação, e ele não pode encerrar | Tire a citação, ou deixe ele encerrar |
| `inactivity_wrapup_missing`, `inactivity_wrapup_unavailable` | Encerrar por inatividade sem a qualificação, ou com uma que foi excluída | `behaviors.inactivity` |
| `followup_message_required`, `followup_template_required` | Um follow-up sem texto, ou sem o modelo aprovado depois de 24 horas | `behaviors.followUps` |
| `followup_template_missing`, `followup_template_values` | O modelo do follow-up deixou de existir ou de estar aprovado, ou falta o valor de uma variável dele | `behaviors.followUps` |
| `voice_cases_required`, `voice_required` | Responder em áudio está ligado sem dizer em quais casos, ou sem a voz | `service.voice`. A voz se escolhe na tela |
| `knowledge_missing`, `tool_missing` | A base ou a ferramenta ligada não existe mais | Tire da lista |
| `knowledge_removed` | O agente está no ar e ficaria com menos bases | Troque por outra, ou pause o agente antes de tirar, com o ok da pessoa |
| `tool_config_required`, `tool_config_invalid` | A ferramenta pede uma configuração, como o painel, ou a que está lá foi excluída | `tools.<chave>.config` |
| `tool_inactive` | A automação ligada como ferramenta não está publicada | Publique a automação (skill connecta-automacoes) ou desligue |
| `tool_plan_required` | A ferramenta pede o plano Essencial ou acima | Desligue. Mudar de plano é na tela |
| `booking_missing`, `booking_unavailable`, `booking_no_attendees` | A agenda está ligada sem nenhum tipo, com um tipo que deixou de ser agendável, ou sem ninguém que atenda | `scheduling.bookings`, no agente. Para o tipo voltar a ser agendável ou ter quem atenda, `activity_types_update` com o `booking` |
| `opening_call_inputs` | A consulta ao abrir a conversa pede algo que só o agente saberia | `service.openingCalls`: só chamadas que tiram tudo do contato ou de valores fixos |
| `mapping_field_required` | Um campo para preencher não foi escolhido ou foi excluído | `mappings` |
| `objective_title_required`, `limit_title_required`, `limit_value_required` | Um objetivo sem nome, ou um limite reservado sem nome ou sem valor | `objectives` ou `reservedLimits` |
| `task_entry_required` | O agente de tarefa não tem gatilho e ninguém pode chamá-lo | `triggers` ou `callable` |
| `trigger_board_required`, `trigger_stage_required`, `trigger_weekdays_required` | O gatilho está incompleto | `triggers` |
| `io_label_required`, `io_example_invalid` | Um campo de entrada ou saída sem nome, ou o exemplo em JSON inválido | `io` |
| `model_missing` | O modelo saiu do catálogo | `model.modelId` |
| `tool_token_permission_required` | O token do MCP não alcança uma ferramenta que está ligada no agente | Quem administra Integrações inclui a permissão, ou a pessoa publica pela tela |
| `screen_only` | O rascunho tem algo que só liga na tela | A pessoa publica pela tela |

## Avisos que valem corrigir

Vêm à parte, em `warnings`. Não impedem a publicação, mas quase todos viram uma resposta ruim:

| `code` | O que quer dizer |
| --- | --- |
| `instructions_tool_off`, `instructions_transfer_off`, `instructions_finish_off`, `instructions_followup_off` | O texto manda fazer algo que está desligado. O agente promete e não cumpre. Ligue ou tire do texto |
| `transfer_queue_when_missing`, `wrapup_when_missing`, `booking_when_missing` | Há mais de uma opção sem dizer quando usar cada uma |
| `instructions_queue_not_listed` | O texto cita uma fila que não está na lista |
| `agent_transfer_unavailable`, `agent_transfer_missing` | O agente da lista não recebe agora (sem publicar, pausado ou com `channels.viaAgent` desligado), ou foi excluído. A conversa não vai para ele |
| `agent_transfer_when_missing` | Um agente da lista está sem o `when`, e o texto não o cita: não está dito quando passar |
| `mention_agent_conversation` | Um agente de tarefa cita um agente de conversa. Ele não tem conversa para passar: tire do texto |
| `mention_missing` e os `mention_..._off` | Uma citação aponta para algo que não existe mais ou está desligado |
| `mention_type_unknown` | A citação usa um tipo que não existe, e o agente a lê como texto comum. Os tipos estão em [instrucoes.md](instrucoes.md#citações) |
| `mention_image_missing`, `mention_image_unlinked`, `mention_image_failed` | A mídia citada saiu do repositório, é de um repositório que não está ligado no agente, ou não passou na conferência. O agente não a envia |
| `actions_not_mentioned` | Uma automação, uma chamada de API ou um agente ligado que o texto não cita. O nome por extenso não conta: use a citação, como em [instrucoes.md](instrucoes.md#citações) |
| `tool_auth_missing` | A API está sem a chave: as chamadas voltam com erro 401. A pessoa informa na tela |
| `mapping_tool_off` | Há campo para preencher, e a ferramenta que grava está desligada |
| `instructions_secret` | Algo com cara de senha ou chave no texto. Tire na hora |
| `instructions_limit` | Um valor que o contato não deveria saber. Vai em `reservedLimits` |
| `knowledge_empty` | A base ligada não tem nenhuma fonte pronta: ele consulta e não acha nada |
| `connection_missing`, `direct_queue_missing` | Uma das conexões ou filas em que ele atende foi excluída |
| `model_fallback_invalid` | O modelo de backup é do mesmo provedor do principal, ou saiu do catálogo |
| `objectives_empty` | Sem objetivo, os relatórios não dizem se a conversa deu certo |
| `block_short`, `markdown_short` | Texto curto demais para orientar |
| `io_outputs_empty` | O agente de tarefa devolve só um texto solto |

## Erros ao criar e editar

| Código | O que fazer |
| --- | --- |
| `ERR_AI_REVISION_REQUIRED` | Mande a `baseRevision` que veio em `ai_agents_get` |
| `ERR_AI_DRAFT_CONFLICT` | Alguém editou no meio. Leia de novo e refaça **só a sua mudança** sobre o que está lá |
| `ERR_AI_CHANGES_INVALID` | Nada foi gravado. `error.details.problems` diz cada mudança recusada, com `path` e `message`. Corrija só essas e mande tudo de novo |
| `ERR_AI_PATH_NOT_ALLOWED` | O caminho não existe para esse tipo de agente. Confira em `ai_agents_catalog` com `part: "paths"` |
| `ERR_AI_TOOL_SCREEN_ONLY` | Só liga na tela. Diga à pessoa onde: no agente, em Ferramentas |
| `ERR_AI_TOOL_INVALID` | A chave não existe para esse tipo. Confira em `part: "tools"` |
| `ERR_AI_DESTRUCTIVE_CONFIRMATION_REQUIRED` | A automação ou a API apaga dados. Explique o quê, espere o ok e mande `confirmDestructive: true` |
| `ERR_API_INVALID_REFERENCE` | Um id não é desta empresa. Busque em `part: "resources"` |
| `ERR_AI_AGENT_LIMIT_EXCEEDED` | Passou de um tamanho. `error.details.limits` diz qual |
| `ERR_AI_FLOW_UNAVAILABLE` | As automações não puderam ser conferidas agora, e nada foi gravado nem excluído. Tente de novo em instantes |
| `ERR_AI_AGENT_NOT_FOUND` | O agente não existe nesta empresa. Confira com `ai_agents_list` |

## Erros ao publicar, pausar e excluir

| Código | O que fazer |
| --- | --- |
| `ERR_AI_AGENT_HAS_ISSUES` | Há pendência que impede publicar. Veja a primeira tabela |
| `ERR_AI_AGENT_RESUME_HAS_ISSUES` | A versão que estava no ar ficou com pendência enquanto ele estava pausado, como uma fila excluída. Corrija no rascunho e publique |
| `ERR_AI_CHANNEL_CONFLICT` | Outro agente assumiu a conexão enquanto este estava pausado. Pergunte qual dos dois deve atender |
| `ERR_AI_AGENT_HAS_LIVE_SESSIONS` | Há conversas em andamento. Diga quantas (`error.details.liveSessions`) e só mande `handOverLiveSessions: true` com o ok |
| `ERR_AI_AGENT_IN_USE` | Uma automação ou outro agente usa este, como ferramenta ou para passar a conversa. Diga quais (`error.details.agents` e `error.details.automations`; sem a lista das automações, a contagem em `error.details.automationsCount`) e tire o agente de lá antes de excluir |
| `ERR_AI_NOTHING_TO_DISCARD` | O rascunho já é igual ao que está no ar |

## Erros das bases de conhecimento

| Código | O que fazer |
| --- | --- |
| `ERR_AI_KNOWLEDGE_NAME_EXISTS` | Já existe uma base com esse nome. Use ela ou dê outro nome |
| `ERR_AI_SOURCE_URL_INVALID` | O link precisa ser HTTPS e público |
| `ERR_AI_SOURCE_FILE_UNAVAILABLE` | O arquivo não baixou. O link pede login, ou leva a uma página em vez do arquivo |
| `ERR_AI_SOURCE_TYPE_INVALID` | Aceita pdf, docx, doc, txt, md, csv, xlsx, pptx e html |
| `ERR_AI_SOURCE_TOO_LARGE`, `ERR_AI_SOURCE_LIMIT` | Passou de 50 MB, ou a base já tem 50 fontes. Divida |
| `ERR_AI_SOURCE_DUPLICATE` | A fonte já está lá |
| `ERR_AI_SOURCE_FILE_BUSY` | Muitos arquivos ao mesmo tempo. Espere alguns segundos |
| `ERR_AI_BALANCE_INSUFFICIENT` | Sem créditos de IA. Só quem administra a conta resolve, na tela |

Uma fonte que termina em `error` na leitura continua na base sem servir para nada. Diga à pessoa qual foi e o motivo que veio em `error`.

## Erros do repositório de mídia

| Código | O que fazer |
| --- | --- |
| `ERR_AI_IMAGE_KEY_TAKEN` | A chave já está em outra mídia do repositório. Escolha outra |
| `ERR_AI_IMAGE_KEY_INVALID` | A chave usa só letras minúsculas sem acento, números, `-` e `_`, até 60 |
| `ERR_AI_MEDIA_URL_INVALID` | O link precisa ser HTTPS e público |
| `ERR_AI_MEDIA_FILE_UNAVAILABLE` | O arquivo não baixou: o link pede login, leva a uma página em vez do arquivo, ou passou de 30 segundos. Arquivo grande ou lento, a pessoa envia pela tela |
| `ERR_AI_IMAGE_TYPE_INVALID` | Aceita imagem (jpg, jpeg, png, webp, gif), PDF, vídeo (mp4, m4v, mov, 3gp, webm) e áudio (mp3, m4a, aac, ogg, opus, wav, amr) |
| `ERR_AI_IMAGE_TOO_LARGE` | Passou de 100 MB |
| `ERR_MAX_USEDSTORAGE_REACHED` | O armazenamento do plano está cheio. Só quem administra a conta resolve, na tela |
| `ERR_AI_IMAGE_UPLOAD_BUSY`, `ERR_AI_MEDIA_FILE_BUSY` | Muitos envios ao mesmo tempo. Espere os outros terminarem |
| `ERR_AI_MEDIA_SCREEN_ONLY` | A edição do repositório não tira nem põe mídias: cada mídia sai com `ai_media_items_remove`, e cada arquivo entra com `ai_media_items_upload` |
| `ERR_AI_IMAGE_NOT_FOUND` | A mídia não é deste repositório ou já saiu. Confira em `ai_media_items_list` |

Uma mídia que termina em `failed` não é enviada. Diga à pessoa qual foi e o código que veio em `error`.

## Erros ao testar

| Código | O que fazer |
| --- | --- |
| `ERR_AI_STREAM_BUSY` | A resposta anterior ainda não saiu. Leia o resultado primeiro |
| `ERR_AI_SESSION_CLOSED` | Aquela conversa de teste terminou. Mande sem `sessionId` |
| `ERR_AI_SESSION_NOT_FOUND`, `ERR_AI_TEST_NOT_FOUND` | O teste é de outra conexão do MCP, ou não existe. Comece outro |
| `ERR_AI_TEST_MESSAGE_INVALID` | Passou de 2.000 caracteres, ou é um agente de tarefa, que usa `input` |
| `ERR_AI_RUN_INPUT_INVALID` | Uma entrada falta, está no formato errado ou aponta para um registro que não existe. `error.details.fields` diz qual. Com `other_contact`, o registro é de outra pessoa, e não do contato do teste |
| `ERR_AI_TEST_CONTACT_INVALID` | O `contactId` só vale ao abrir o teste, com `toolsMode: "real"`, e o `confirmDestructive`, só junto com ele. `error.details.field` diz qual corrigir |
| `ERR_API_NOT_FOUND` | O contato do teste não existe nesta empresa. Confira com `contacts_list` |
| `ERR_API_FORBIDDEN_SCOPE` | O teste com um contato pede no token a leitura de contatos e a ferramenta `automations_start_flow`. Quem administra Integrações inclui |
| `ERR_AI_RATE_LIMITED` | Espere os segundos de `retryAfter` |

## Erros das APIs da conta

| Código | O que fazer |
| --- | --- |
| `ERR_AI_PLAN_REQUIRED` | As APIs da conta pedem o plano Essencial ou acima |
| `ERR_AI_API_URL_INVALID` | O endereço precisa ser HTTPS e público |
| `ERR_AI_API_SELF_NOT_ALLOWED` | O endereço é do próprio Connecta DESK. Use as ferramentas da plataforma |
| `ERR_AI_API_SECRET_REQUIRED` | O endereço mudou de servidor. A pessoa informa a chave de novo, na tela |
| `ERR_AI_API_CALL_INVALID` | `error.details.field` diz qual campo |
| `ERR_AI_API_COMPOSITE_INVALID` | `error.details.problems` diz o passo e o motivo. O mais comum é um `{{nome}}` que nenhum passo anterior criou |
| `ERR_AI_API_RISK_BELOW_METHOD` | Uma chamada que grava não pode ser marcada como leitura |
| `ERR_AI_API_WRITE_CONFIRMATION_REQUIRED` | O teste muda o sistema de verdade. Peça o ok e mande `confirmWrite: true` |
| `ERR_AI_API_CALL_IN_USE` | Agentes usam essa chave. Mude o nome, e não a `key` |

## Erros nas conversas reais

`ai_agents_sessions_list` com `failed: true` traz `errorCodes` e `failedTools` de cada conversa:

| Código | O que aconteceu | O que fazer |
| --- | --- | --- |
| `ERR_AI_TOOL_TIMEOUT` | Uma ferramenta demorou demais | Veja qual em `failedTools`. Se é uma API da empresa, teste a chamada |
| `ERR_AI_PROVIDER_ERROR` | O modelo de IA não respondeu | Se repete, escolha um modelo de backup em `model.fallbackModelId` |
| `ERR_AI_STREAM_INTERRUPTED` | A resposta parou no meio | Se for uma vez só, siga. Se repete, avise quem administra a conta |
| `ERR_AI_REPLY_LEAK` | A resposta copiava as instruções e foi segurada | O contato pediu as instruções, ou há dado interno no texto. Tire o que não devia estar lá |

## Limites

O que o Connecta DESK aceita por empresa. Passou, a resposta é `ERR_AI_RATE_LIMITED` com o tempo de espera.

| O quê | Por minuto | Por dia |
| --- | --- | --- |
| Criar agentes | 10 | 50 |
| Editar agentes | 30 | |
| Conferir pendências | 10 | |
| Descartar o rascunho e restaurar uma versão | 10 | |
| Publicar, pausar e retomar | 10 | 60 |
| Excluir agentes | 10 | 50 |
| Criar bases e adicionar fontes | 10 | 200 |
| Mensagens de teste | 20 | |
| Cadastrar e editar APIs da conta | 20 | 200 |
| Testar APIs da conta | 10 | |
| Criar e editar repositórios de mídia | 30 | 300 |
| Enviar arquivos aos repositórios de mídia | 20 | 500 |
| Tirar mídias e excluir repositórios de mídia | 20 | 200 |

| O quê | Até |
| --- | --- |
| Nome, descrição e nota da versão | 60, 240 e 200 caracteres |
| Instruções | 50.000 caracteres |
| Mudanças numa chamada de `ai_agents_update` | 50 |
| Mensagem fixa (saudação, transferência, despedida) | 1.000 caracteres |
| Objetivos, follow-ups e gatilhos | 5 de cada |
| Outras filas, agentes que recebem a conversa e agendamentos | 10 de cada |
| Qualificações para encerrar | 20 |
| Consultas ao abrir a conversa | 3 |
| Fontes por base | 50. Texto de até 100.000 caracteres, arquivo de até 50 MB, site de até 50 páginas |
| Chamadas por API | 50, mais 20 compostas |
| Arquivo no repositório de mídia | 100 MB, baixado em até 30 segundos |
