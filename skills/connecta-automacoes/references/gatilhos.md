# Gatilhos: o que inicia a automação

Leia para escolher o gatilho, filtrar quando ele vale e saber quais dados chegam. O detalhe de cada um, com todos os campos, vem de `automation_builder_catalog_type`.

## Sumário

- [Escolher](#escolher)
- [Filtros de cada gatilho](#filtros-de-cada-gatilho)
- [Os dados que chegam](#os-dados-que-chegam)
- [Mais de um gatilho](#mais-de-um-gatilho)
- [Não atender o mesmo contato duas vezes](#não-atender-o-mesmo-contato-duas-vezes)
- [Webhook](#webhook)
- [Agendado](#agendado)
- [Iniciado por uma tarefa do CRM](#iniciado-por-uma-tarefa-do-crm)
- [Chamado de fora: API, MCP, agente de IA e outra automação](#chamado-de-fora-api-mcp-agente-de-ia-e-outra-automação)
- [Pesquisa de satisfação](#pesquisa-de-satisfação)
- [Comentários do Instagram](#comentários-do-instagram)

## Escolher

| A pessoa quer | Gatilho (`type`) | Atenção |
| --- | --- | --- |
| Receber quem chega e encaminhar | Conversa iniciada (`started-chat`) | Dispara uma vez por atendimento. Filtre com `startedFromSources: ["receptive"]` para não responder a uma conversa que a própria equipe ou uma campanha abriu |
| Reagir a cada mensagem | Mensagem recebida (`message-incoming`) | Dispara em **toda** mensagem. Sem filtro, fala no meio do atendimento humano. Para boas-vindas, use o de cima |
| Reagir ao que a equipe envia | Mensagem enviada (`message-outgoing`) | Se a automação também envia mensagem, vira laço |
| Agir quando a conversa para | Inatividade de conversas (`conversation-inactivity`) | O tempo é configurado na conexão, na tela |
| Agir no fim do atendimento | Conversa finalizada (`closed-chat`) | Use para registrar, etiquetar ou avisar outro sistema. Para pedir a nota ao contato, use a pesquisa de satisfação |
| Pesquisa de satisfação | Iniciar NPS (`nps-start`) | Veja [abaixo](#pesquisa-de-satisfação) |
| Seguir a conversa entre filas e pessoas | Conversa transferida (`transferred-chat`), Status da conversa (`status-change`) | |
| Reagir a uma marcação | Tag adicionada (`tag-added`), Tag removida (`tag-removed`) | Não adicione a mesma tag dentro dela |
| Reagir ao cadastro | Contato criado (`contact-created`), Contato editado (`contact-edited`) | Vale para o cadastro feito na tela, pela API ou por outra automação. Quem chega escrevendo dispara Conversa iniciada, e a importação por planilha não dispara. Não há conversa |
| Acompanhar o CRM | `card-created`, `card-moved`, `card-status`, `card-assigned`, `card-won`, `card-lost` | Informe o painel e, se for o caso, a etapa. "Quando entrar na etapa" pede dois gatilhos, `card-moved` e `card-created`: um card criado direto nela não conta como movido. Os cards que já estão na etapa não entram. Não mova o card de volta dentro dela |
| Rodar no dia e na hora de uma tarefa do CRM | Iniciado por uma tarefa (`crm-activity`) | Precisa ser o único gatilho. A tarefa traz o contato, a conexão e o horário: veja [abaixo](#iniciado-por-uma-tarefa-do-crm) |
| Receber dados de um site ou sistema | Webhook (`webhook-incoming`) | Veja [abaixo](#webhook) |
| Rodar num horário | Agendado (`schedule`) | Não há contato: busque quem vai receber |
| Deixar a equipe iniciar numa conversa | Início manual (`manual-start`) | A conversa continua com quem atende |
| Ser iniciada pelo MCP ou pela API | Pela API/MCP (`mcp`) | Precisa ser o único gatilho |
| Servir de ferramenta a um agente de IA | Chamado por agente de IA (`ai-agent-call`) | Termina com o passo Responder ao agente |
| Ser chamada por outra automação | Receber evento de outra automação (`automation-event`) | Precisa estar publicada antes da que chama |
| Responder comentários | Comentários do Instagram (`instagram-comment`) | Veja [abaixo](#comentários-do-instagram) |

## Filtros de cada gatilho

Filtre no gatilho sempre que der. Uma automação que dispara à toa e desiste no primeiro passo enche a lista de execuções e esconde as falhas de verdade. Lista vazia quer dizer "todos".

| Gatilho | Filtros em `options` |
| --- | --- |
| `started-chat` | `channelIds`, `queueIds`, `startedFromSources` (`receptive` o contato chamou, `campaign`, `api`, `user` alguém da equipe, `automation`) |
| `message-incoming`, `message-outgoing` | `channelIds`, `queueIds`, `ticketStatuses` (`open` em atendimento, `pending` na fila, `closed` encerrada), `messageGroupingSeconds` (junta mensagens mandadas em sequência) |
| `closed-chat` | `channelIds`, `closedWrapupIds` |
| `nps-start` | `wrapupIds`, `npsTimeoutMinutes` |
| `transferred-chat` | `channelIds`, `transferQueueIds`, `transferUserIds` (ids de `users_list`) |
| `conversation-inactivity` | `channelIds`, `queueIds`, `statusValues` (`pending` na fila, `open` em atendimento; conversa que está em automação não dispara) |
| `status-change` | `channelIds`, `queueIds`, `statusValues` (`automation` em automação, `pending` na fila, `open` em atendimento) |
| `tag-added`, `tag-removed` | `tagIds` |
| `contact-edited` | `watchField` (o campo observado), `triggerMode` (`any` qualquer mudança ou `specific`), `compareOperator`, `compareValue` |
| `card-created`, `card-moved`, `card-status`, `card-won`, `card-lost` | `crmBoardId`, `crmBoardListId` (a etapa) |
| `card-assigned` | `crmBoardId`, `assignedUserIds` (ids de `users_list`) |

Exemplo, só para conversas abertas pelo contato em uma conexão:

```json
{ "type": "started-chat", "options": { "channelIds": ["3"], "startedFromSources": ["receptive"] } }
```

## Os dados que chegam

Os dados do gatilho ficam em `{{object.<caminho>}}`. Cada gatilho traz os seus: a lista está em `objectFields`, no detalhe do tipo. Não suponha que um campo exista porque existe em outro gatilho.

| Gatilho | Onde está o contato | Outros dados úteis |
| --- | --- | --- |
| Conversa iniciada, finalizada, transferida, inatividade, status, início manual | `{{object.contact.name}}`, `{{object.contact.number}}` | `{{object.channel.name}}`, `{{object.queue.name}}`, `{{object.user.name}}`, `{{object.contact.tags}}` |
| Mensagem recebida e enviada | `{{object.contact.name}}` | `{{object.body}}` (o texto), `{{object.mediaUrl}}`, `{{object.ticket.status}}`. Só na recebida, `{{object.received_call}}` (veja abaixo) |
| Tag adicionada e removida | `{{object.contact.name}}` | `{{object.tagsIncluded}}`, `{{object.tagsExcluded}}` |
| Contato criado e editado | na raiz: `{{object.name}}`, `{{object.number}}`, `{{object.email}}` | `{{object.fieldsChanged}}` |
| Os do card | o principal: `{{object.contacts[0].name}}`, `{{object.contacts[0].number}}`. Veja abaixo | na raiz, o card: `{{object.id}}`, `{{object.name}}`, `{{object.productsTotal}}`, `{{object.crmBoardList.label}}`, `{{object.assignedToUser.name}}` |
| Iniciado por uma tarefa | `{{object.contact.name}}`, `{{object.contact.number}}` | `{{object.activity.title}}`, `{{object.activity.description}}`, `{{object.activity.responsible.name}}`, `{{object.card.name}}`, `{{object.card.stage.name}}`, `{{object.channel.name}}` |
| Iniciar NPS | `{{object.protocol.contact.name}}` | `{{object.protocol.user.name}}`, `{{object.protocol.queue.name}}` |
| Webhook | não há: crie ou busque | o corpo recebido: `{{object.nome}}`, `{{object.pedido.id}}` |
| Pela API/MCP | `{{object.context.contactId}}` (só o id) | `{{object.inputs.<entrada>}}` |
| Chamado por agente de IA | `{{object.context.contactId}}`, quando há | `{{object.inputs.<entrada>}}` |
| Agendado | não há | |

**Uma ligação também é uma mensagem recebida.** Quando o contato liga para um número conectado no WhatsApp Web Premium, a conversa recebe uma mensagem com o texto "Chamada de voz perdida" ou "Chamada de vídeo perdida", e `{{object.received_call}}` vem `true`. Para responder só às ligações, ou para deixá-las de fora, comece por uma Condição que compara esse campo com `true`. Nas outras mensagens e nas outras conexões ele vem `false`.

**Nos gatilhos do card, comece por um Contexto.** Um card não diz por qual conexão falar e pode ter mais de um contato. Use o principal, que é o primeiro da lista do card, e só troque se a pessoa pedir.

```json
{ "id": "contexto", "type": "Context", "options": { "contactId": "{{object.contacts[0].id}}", "channelId": "3" }, "next": "aviso", "onError": "falha" }
```

Nos textos, escreva `{{object.contacts[0].name}}`, que é sempre o do principal.

Um campo vazio deixa um buraco no texto: "Olá, !". Quando o nome pode faltar (contato novo, webhook), escreva uma frase que funcione sem ele.

## Mais de um gatilho

```json
{
  "type": "any",
  "triggers": [
    { "type": "card-won", "options": { "crmBoardId": "12" } },
    { "type": "tag-added", "options": { "tagIds": ["7"] } }
  ]
}
```

Só junte gatilhos que entregam os mesmos dados que os passos usam. Aqui, `{{object.name}}` é o nome do card num e não existe no outro. Se os passos precisam de caminhos diferentes, faça duas automações.

## Não atender o mesmo contato duas vezes

`contactExecutionGating` fica **no gatilho, ao lado de `options`**, e não dentro dele:

```json
{
  "type": "message-incoming",
  "options": { "channelIds": ["3"], "ticketStatuses": ["pending"] },
  "contactExecutionGating": {
    "ignoreIfActiveInSameAutomation": true,
    "ignoreIfActiveInOtherAutomations": { "enabled": true, "scope": "any" }
  }
}
```

- `ignoreIfActiveInSameAutomation`: não começa de novo enquanto o contato ainda está nesta.
- `ignoreIfActiveInOtherAutomations`: não começa se ele estiver em outra. Com `scope: "selected"`, diga quais em `automationIds`.
- `finalizeOtherAutomations`, com o mesmo formato: encerra as outras e começa esta. Use quando esta é a mais importante, e avise a pessoa.

## Webhook

O serviço externo manda um POST, e o corpo chega em `{{object.<campo>}}`.

```json
{ "type": "webhook-incoming", "options": { "webhookIdempotencyFields": ["id"] } }
```

- **`webhookIdempotencyFields`**: os campos que identificam o pedido. Se o serviço mandar o mesmo duas vezes, a automação roda uma só. Pergunte qual campo é o número do pedido ou do lead.
- **A URL** vem em `webhookUrl`, na resposta da criação ou da importação e em `automation_builder_get`. A pessoa cola no serviço externo. Se ela não vier, não monte o endereço: a pessoa copia a URL na tela da automação, no gatilho Webhook. A URL só dispara a versão **publicada**.
- **Os segredos** (o token e o segredo da assinatura) aparecem uma única vez, em `issuedSecrets`, na resposta que os gerou. Avise a pessoa na hora, para ela guardar no cofre de senhas e configurar no serviço. Não repita depois.
- **A assinatura é obrigatória** no webhook criado ou importado pelo MCP: o serviço precisa assinar cada pedido com o segredo. O formato exato está em `webhookSignatureEnabled`, no detalhe do gatilho (`automation_builder_catalog_type`). Se o serviço externo não consegue assinar assim (a maioria dos formulários prontos não consegue), peça à pessoa que crie o gatilho na tela e continue daí. Diga isso **antes** de montar. Na automação importada o gatilho já existe: a pessoa só desliga a exigência nele, pela tela.
- Peça um exemplo real do corpo enviado antes de escrever os `{{object...}}`. Nome de campo adivinhado vira cadastro vazio.
- Não há contato nem conversa: use Criar contato (ou Buscar contatos) e depois Contexto. Veja [passos.md](passos.md#contato-e-contexto).

## Agendado

```json
{ "type": "schedule", "options": { "cronMode": "expression", "expression": "0 9 * * 1-5", "timezone": "America/Sao_Paulo" } }
```

- `expression` é o cron de cinco partes: este roda às 9h, de segunda a sexta. Sempre mande o `timezone`.
- De tempos em tempos: `"cronMode": "interval"` com `intervalMinutes`, no mínimo 15.
- Não há contato. Use Buscar contatos ou Buscar conversas com filtro, e lembre que cada busca traz até 20 resultados. Buscar card não serve de começo: ele traz os cards de um contato. Para falar com muita gente, uma campanha serve melhor do que uma rotina.

## Iniciado por uma tarefa do CRM

Alguém marca o dia no CRM, e a automação fala com o contato na hora. A tarefa escolhe a automação, o contato e a conexão.

```json
{ "type": "crm-activity", "options": { "activityDescription": "Manda a proposta e pergunta se ficou alguma dúvida." } }
```

- **Precisa ser o único gatilho**, e não há o que declarar: chegam os dados que a tarefa tem na hora.
- **Só a publicada aparece na tarefa** (o campo **Fluxo**, na atividade de automação e na atividade automática da etapa). `activityDescription`, opcional e de até 200 caracteres, aparece ali: diga o que o contato vai receber.
- **Não precisa de Contexto.** Ela já começa com o contato e a conexão da tarefa, WhatsApp Web ou oficial.
- **O que pode faltar:** a descrição, o responsável e o card, na tarefa sem card. Escreva frases que funcionem sem eles.
- **As datas já vêm prontas**, no fuso da empresa: `{{object.activity.startDate}} às {{object.activity.startTime}}`.
- **No WhatsApp oficial, comece por um modelo aprovado.** No dia marcado, quase sempre já passaram as 24 horas da última mensagem do contato.
- **Ela começa mesmo com o contato em atendimento.** Se não deve se meter na conversa, ponha antes Buscar conversas e uma Condição: veja [passos.md](passos.md#buscas).

A tarefa fica concluída quando a automação começa. Para marcar pelo MCP, `activities_create` com `kind: "automation"`; para toda oportunidade que entrar numa etapa, `crm_stage_activities_create`. O passo a passo está na skill connecta-mcp.

## Chamado de fora: API, MCP, agente de IA e outra automação

**Pela API/MCP** (`mcp`). Precisa ser o único gatilho. Só ela aceita `automations_start_flow` (em `automations_list_flows`, vem com `startable`).

```json
{
  "type": "mcp",
  "options": {
    "mcpDescription": "Avisa o contato da entrega e guarda a resposta dele na conversa.",
    "mcpInputs": [
      { "key": "pedido", "label": "Número do pedido", "type": "text", "required": true }
    ]
  }
}
```

Escreva em `mcpDescription` o que ela faz e quando usar: é o que um assistente lê para decidir. Os dados chegam em `{{object.inputs.pedido}}`. O nome do contato não vem: se precisar dele, peça como entrada.

**Chamado por agente de IA** (`ai-agent-call`). O agente chama a automação como uma ferramenta e espera a resposta. Declare o que entra (`aiInputs`), o que sai (`aiOutputs`), o risco (`aiRisk`) e o tempo (`aiTimeoutSec`), e termine **todo** caminho em Responder ao agente (só o que passa a conversa para outro agente, com Transferir para agente de IA, não precisa). A receita [consultar-pedido.json](../assets/receitas/consultar-pedido.json) mostra completo.

**Outra automação** (`automation-event`). Recebe o JSON que o passo Enviar para outra automação mandou, em `{{object.<campo>}}`. Publique primeiro esta e depois a que chama. Serve para dividir um fluxo que passou de uns 40 passos.

**Início manual** (`manual-start`). Aparece para a equipe na tela de conversas. Explique em `manualDescription` para que serve. A conversa continua com a pessoa que atende: não transfira sem avisar.

## Pesquisa de satisfação

- `wrapupIds` diz quais qualificações disparam a pesquisa. `npsTimeoutMinutes` (de 5 a 1.440, 60 por padrão) é o tempo total para o contato responder.
- Os dados estão em `object.protocol`, e não em `object.contact`.
- O passo Pesquisa NPS **registra a nota** que está em `options.value`: a pergunta é uma mensagem sua, antes dele. Ele fica sozinho no grupo e é o último.
- Não use Enviar para outra automação junto com este gatilho.

A receita [pesquisa-nps.json](../assets/receitas/pesquisa-nps.json) confere se a resposta é um número de 0 a 10 antes de registrar.

## Comentários do Instagram

```json
{ "type": "instagram-comment", "options": { "channelId": "9", "igMode": "comment", "igPostScope": "all", "igCommentMatch": "contains", "igCommentTexts": ["preço", "valor"] } }
```

- `igMode`: `comment` (posts e reels) ou `comment-live` (durante a live).
- `igPostScope: "specific"` com `igPostIds` limita aos posts escolhidos.
- `igCommentMatch`: `any` (todo comentário), `contains` ou `exact`.
- Responda em público com Responder comentário, e no privado com Chamar no direct. Não ponha dado pessoal na resposta pública.
