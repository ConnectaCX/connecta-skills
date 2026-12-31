# O que cada configuração faz

A lista completa dos caminhos vem de `ai_agents_catalog` com `part: "paths"`. Aqui estão o que cada um muda na prática e o valor que costuma funcionar. Se esta página e o catálogo discordarem, vale o catálogo.

## Sumário

- [Como os valores entram](#como-os-valores-entram)
- [O mínimo para publicar](#o-mínimo-para-publicar)
- [Onde ele atende](#onde-ele-atende)
- [Ritmo e começo da conversa](#ritmo-e-começo-da-conversa)
- [O que ele lembra](#o-que-ele-lembra)
- [Passar para a equipe](#passar-para-a-equipe)
- [Passar para outro agente](#passar-para-outro-agente)
- [Encerrar e retomar](#encerrar-e-retomar)
- [Objetivos, assuntos e limites](#objetivos-assuntos-e-limites)
- [Agenda](#agenda)
- [Preencher campos](#preencher-campos)
- [Imagens, documentos e voz](#imagens-documentos-e-voz)
- [Modelo](#modelo)
- [Privacidade](#privacidade)
- [Agente de tarefa](#agente-de-tarefa)

## Como os valores entram

- **Listas e objetos trocam inteiros.** Para acrescentar uma fila ou mudar um campo de `behaviors.finish`, leia o valor atual, mude e mande completo.
- **Os ids vão como número** e vêm de `ai_agents_catalog` com `part: "resources"`: filas, conexões, usuários, qualificações, painéis com as etapas, campos personalizados, bases, repositórios de mídia, horários, agentes de tarefa e agentes de conversa.
- **Uma lista que vem `null` não está vazia:** o token não alcança aquele assunto. Diga qual falta, para quem administra Integrações incluir.
- **`agentId`, `baseRevision` e `changes`** vão juntos em `ai_agents_update`, até 50 mudanças por vez.

## O mínimo para publicar

Um agente de conversa novo nasce com o atendimento direto, a transferência e o encerramento ligados, e sem nada escolhido. Preencha sempre:

| Caminho | O quê |
| --- | --- |
| `instructions.blocks.0.content` e `instructions.blocks.1.content` | Quem é e o objetivo |
| `channels.direct.connectionIds` | Ao menos uma conexão, ou `channels.direct.enabled: false` se a conversa só vai chegar por uma automação, pela equipe ou por outro agente |
| `behaviors.transfer.queueId` | A fila padrão |
| `behaviors.finish` | Ao menos uma qualificação em `wrapups` |
| `service.limitQueueId` | A fila que recebe a conversa quando o limite de respostas chega |
| `behaviors.outOfBalance` | A fila para quando os créditos acabam |

## Onde ele atende

| Caminho | O que faz | Recomendado |
| --- | --- | --- |
| `channels.direct.enabled` | Ele responde quem escreve nas conexões escolhidas, antes da equipe | `true` se ele é a porta de entrada |
| `channels.direct.connectionIds` | As conexões | Comece por uma |
| `channels.direct.queueIds` | Só estas filas. Vazia: todas | Vazia, ou uma fila de teste no começo |
| `channels.direct.scope` | `new`: só atendimentos abertos depois de publicar. `new_and_transferred`: também os que a equipe transferir para as filas dele | `new` |
| `channels.direct.workScheduleId` | Só atende dentro deste horário. Fora dele, a conversa fica na fila em que chegou. `null`: sempre | `null`, ou o horário fora do expediente para cobrir a noite |
| `channels.viaAutomation` | Pode ser chamado pelo passo Transferir para agente de IA | `true` |
| `channels.viaTeam` | Quem atende pode passar a conversa para ele | `false`, até a equipe conhecer o agente |
| `channels.viaAgent` | Outro agente de IA pode passar a conversa para ele | `true` só em quem recebe de outro agente |
| `service.observer` | O "Modo observador". Ligado, ele para de responder nas conexões diretas e também não acompanha a conversa nem atualiza o card | `false` |

**Dois agentes publicados não atendem a mesma conexão e fila:** o segundo não publica. **Uma automação que começa na mesma conexão atende primeiro**, e o agente direto só entra quando ela não está cuidando da conversa. Se as duas coisas são precisas, deixe a automação receber e passar para o agente.

## Ritmo e começo da conversa

| Caminho | O que faz | Recomendado |
| --- | --- | --- |
| `service.responseDelaySec` | Quanto espera sem mensagem nova antes de responder. Junta as mensagens picadas numa resposta só | 5 a 10 |
| `service.waitWhileTyping` | Onde o "digitando..." aparece, só começa a contar quando o contato para | `true` |
| `service.split` | Manda a resposta em até `maxParts` mensagens curtas | `{ "enabled": true, "maxParts": 3 }` para WhatsApp |
| `service.greeting` | Uma saudação fixa antes da primeira resposta | Desligada: ele cumprimenta do jeito das instruções |

## O que ele lembra

| Caminho | O que faz | Recomendado |
| --- | --- | --- |
| `service.historyMessages` | Quantas mensagens **deste atendimento** ele lê. Os anteriores não entram | 20. Suba se ele repetir perguntas |
| `service.toolMemory` | De quantas respostas atrás ele lembra o que as ferramentas devolveram | 5 |
| `service.contactContext` | Dados do cadastro que ele recebe sempre, sem perguntar. Já recebe o nome e o telefone | Só o que o roteiro usa. Ex.: `{ "fields": ["email", "custom:21"], "metaKeys": [] }` |
| `service.contactMemory` | `enabled`: guarda fatos curtos do contato (como prefere ser chamado). `episodes`: guarda o assunto e o desfecho dos últimos atendimentos. `guide`: o que vale lembrar | Desligada no começo. Gasta créditos no fim de cada atendimento |

Mais memória gasta mais créditos em toda resposta. Aumente uma coisa por vez, quando um teste mostrar que falta.

## Passar para a equipe

| Caminho | O que faz | Recomendado |
| --- | --- | --- |
| `behaviors.transfer.queueId` | A fila padrão | Obrigatória |
| `behaviors.transfer.queues` | Outras filas, cada uma com o `when` | Uma situação concreta por fila, até 10 |
| `behaviors.transfer.message` | O que o contato lê ao ser transferido. Vazia: ele avisa com as próprias palavras | Vazia |
| `behaviors.transfer.userId` | Uma pessoa fixa, só na fila padrão | Sem pessoa: quem estiver livre pega |
| `behaviors.transfer.notify` | Avisa a equipe pelo WhatsApp ou por e-mail | Desligado. Na conexão oficial, cada aviso é uma mensagem cobrada |
| `behaviors.teamMessage.stop` | Alguém da equipe escreveu na conversa: ele sai daquele atendimento | `true` |
| `service.interactionLimit` | Quantas respostas ele dá antes de passar para `service.limitQueueId`. `0`: sem limite | 30. Sem limite, uma conversa que não anda não tem fim |
| `behaviors.outOfBalance` | Sem créditos: `transfer` passa para a fila; `silent` para de responder | `transfer`. Com `silent`, quem escrever fica sem resposta |

Quem assume recebe o resumo da conversa numa nota interna, que o contato não vê.

## Passar para outro agente

Um agente de conversa passa a conversa para outro, mais preparado para o assunto. Ele avisa o contato, passa e sai. O outro responde em seguida, com as últimas mensagens e sem a saudação fixa.

| Caminho | O que faz | Recomendado |
| --- | --- | --- |
| `behaviors.agentTransfer.enabled` | Liga a passagem | `true` só quando já existe quem receba |
| `behaviors.agentTransfer.agents` | Quem recebe, cada um com o `when`. Até 10 | Uma situação concreta por agente, diferente das situações das filas |

1. **Em quem recebe:** ligue `channels.viaAgent` e publique.
2. **Em quem passa:** ponha o outro na lista e publique também.

```json
[
  { "path": "behaviors.agentTransfer.enabled", "value": true },
  { "path": "behaviors.agentTransfer.agents", "value": [{ "agentId": 58, "when": "Quando a pessoa quiser falar de pagamento ou de boleto." }] }
]
```

- **Os ids vêm de `conversationAgents`,** em `part: "resources"`. O `viaAgent` de cada um diz se ele recebe agora. Pausado, ele não recebe.
- **Só entra agente de conversa.** O agente de tarefa não recebe a conversa: ligue como ferramenta, em `tools.agent.<id>.enabled`, e ele devolve o resultado para quem chamou.
- **Separe bem os assuntos.** Se cada um acha que o assunto é do outro, o contato fica no meio. Sem mensagem nova do contato, a conversa troca de agente até 3 vezes seguidas.
- **Quem pede uma pessoa vai para a equipe,** e não para outro agente: a fila de `behaviors.transfer` continua valendo.

## Encerrar e retomar

```json
[
  { "path": "behaviors.finish", "value": { "enabled": true, "message": "", "wrapups": [
    { "wrapupTypeId": 9, "when": "Quando a dúvida for resolvida e a pessoa se despedir." },
    { "wrapupTypeId": 10, "when": "Quando a pessoa disser que não tem interesse." }
  ] } },
  { "path": "behaviors.followUps", "value": [
    { "id": "f1", "afterMinutes": 60, "mode": "ai", "message": "Retome o último assunto e ofereça ajuda, sem insistir." },
    { "id": "f2", "afterMinutes": 1200, "mode": "fixed", "message": "Oi! Se ainda precisar, é só responder por aqui." }
  ] },
  { "path": "behaviors.inactivity", "value": { "enabled": true, "afterMinutes": 240, "wrapupTypeId": 11, "message": "Como não tivemos retorno, vou encerrar por aqui. Se precisar, é só chamar." } }
]
```

- **`finish`:** com mais de uma qualificação, diga quando usar cada uma. Se o agente não deve encerrar, mande `"enabled": false`: a conversa fica aberta para a equipe.
- **`followUps`:** até 5. `afterMinutes` conta do passo anterior. Em `mode: "ai"`, `message` é a orientação para o agente escrever; em `fixed`, é o texto que sai.
- **A janela de 24 horas:** no WhatsApp oficial, no Instagram e no Messenger, a empresa só escreve livremente até 24 horas depois da última mensagem do contato. Passou disso, o WhatsApp oficial pede um modelo aprovado em `template`, e nos outros dois a mensagem não sai. Some os tempos da lista: no exemplo, 60 + 1.200 = 21 horas, dentro da janela.
- **`inactivity`:** conta depois do último follow-up (ou da última resposta, sem follow-up). De 15 minutos a 7 dias.
- **Um ou dois follow-ups bastam.** Cinco cobranças cansam o contato.

**Lembretes** (`reminders`) escrevem antes de cada atendimento marcado. São muitas escolhas (de onde vem a agenda, a conexão, o modelo aprovado): monte o primeiro na tela e leia com `ai_agents_get` para copiar o formato.

## Objetivos, assuntos e limites

- **`objectives`:** até 5, com até 2 em `"main": true`. É por eles que os relatórios dizem se a conversa deu certo. Escreva em `description` quando conta como cumprido: "O contato confirmou dia e horário".
- **`service.allowedTopics` e `service.blockedTopics`:** até 20 assuntos curtos cada. Use quando o agente foge do tema. Vazias: qualquer assunto ligado ao objetivo.
- **`reservedLimits`:** o que ele precisa respeitar e o contato não pode saber. O agente pergunta se pode conceder e recebe só sim ou não, até 3 vezes por conversa em cada limite.

```json
[
  { "path": "reservedLimits", "value": [
    { "id": "desconto", "title": "Desconto no pedido", "mode": "max", "value": 10, "unit": "%", "guidance": "Ofereça o parcelamento. Se a pessoa insistir, transfira para vendas." }
  ] }
]
```

Na leitura, o valor volta como `{ "$secret": "set" }`. Mande assim de volta para manter, ou um número para trocar. Não escreva o valor em `guidance` nem nas instruções.

## Agenda

O agente marca só os tipos que estão em `scheduling.bookings`. Os tipos vêm de `activities_types_list`, e só servem os agendáveis: os que trazem `booking`, com a duração, o local e quem atende.

Falta o tipo? Crie com `activity_types_create`, depois de perguntar quem atende, quanto dura e onde acontece. Para ajustar um que já existe, `activity_types_update`, com o ok da pessoa: a mudança vale na hora para todo agente que marca o tipo, inclusive os publicados. Leia os `warnings` das duas: quem está sem horário definido é oferecido a qualquer hora, até de madrugada, e quem não conectou o Google Agenda atende sem o link do Meet. Os dois se resolvem na tela, em **Calendário**.

```json
[
  { "path": "scheduling.bookings", "value": [{ "typeId": 6, "when": "Quando a pessoa quiser marcar uma visita." }] },
  { "path": "tools.calendar.availability.enabled", "value": true },
  { "path": "tools.calendar.schedule.enabled", "value": true },
  { "path": "tools.activity.list.enabled", "value": true },
  { "path": "tools.activity.read.enabled", "value": true }
]
```

As duas últimas deixam o agente dizer ao contato o que ele já tem marcado. No roteiro, peça para oferecer dois horários por vez e confirmar o dia e a hora antes de marcar.

## Preencher campos

`mappings` diz o que guardar num campo personalizado do contato (`contact_field`) ou do card (`card_field`):

```json
[
  { "path": "mappings", "value": [{ "id": "cidade", "target": { "type": "contact_field", "fieldId": 21 }, "instruction": "A cidade de entrega, só o nome da cidade." }] },
  { "path": "tools.contact.update.enabled", "value": true }
]
```

O campo do contato pede a ferramenta `contact.update` ligada; o do card, `crm.card.update`. Os ids estão em `customFields`, na parte `resources`: `application` diz se o campo é do contato ou do card.

## Imagens, documentos e voz

| Caminho | O que faz | Recomendado |
| --- | --- | --- |
| `service.media` | Lê as fotos (`images`) e os arquivos (`documents`) que o contato manda | Ligado. Cada arquivo soma créditos |
| `knowledge.imageRepositoryIds` | Os repositórios de mídia que ele pode **enviar**: imagem, PDF, vídeo e áudio. Pede a ferramenta `conversation.image.send` ligada, e só saem as mídias citadas nas instruções ([instrucoes.md](instrucoes.md#citações)) | Só os que o roteiro usa |
| `service.voice` | Responder em áudio: `never`, `conditional` ou `always` | `never`. A voz se escolhe e se ouve na tela |

Os áudios que o contato manda são sempre transcritos, e isso gasta créditos.

## Modelo

O modelo padrão serve para a maioria. Mexa só com um motivo que apareceu nos testes:

| Caminho | Quando mexer |
| --- | --- |
| `model.modelId` | Ele erra o raciocínio mesmo com boas instruções. Compare o custo em `ai_agents_catalog` com `part: "models"` antes |
| `model.fallbackModelId` | Vale escolher um, sempre de outro provedor: ele responde se o principal cair |
| `model.temperature` | 0,4 é um bom meio-termo. Mais baixa, mais previsível |
| `model.maxOutputTokens` | Só se as respostas saem cortadas |
| `model.reasoningEffort` | `low`. Mais alto demora e gasta mais |
| `model.maxSteps` | Suba só se ele encadeia muitas consultas numa resposta |

## Privacidade

`privacy` vale para o que o módulo de IA guarda das conversas:

- `maskDocuments`: CPF, CNPJ e cartão ficam mascarados. Mantenha `true`.
- `retentionDays`: por quantos dias o conteúdo fica guardado. 7, 15, 30, 90, 180 ou 365.
- `healthData`: `true` em clínicas e consultórios. O conteúdo fica no máximo 30 dias.

## Agente de tarefa

Trabalha sem conversar: roda por um gatilho, por uma automação ou por outro agente, e entrega um resultado. Este exemplo prepara quem vai montar a proposta: quando o card chega na etapa, ele lê a conversa e deixa um resumo numa nota do card.

```json
{
  "kind": "task",
  "name": "Resumo para a proposta",
  "description": "Quando o card chega em Proposta, resume a conversa com o cliente numa nota do card.",
  "changes": [
    { "path": "instructions.blocks.0.content", "value": "Resumir o que o cliente pediu e combinou na conversa, para quem vai montar a proposta não precisar ler tudo." },
    { "path": "instructions.blocks.1.content", "value": "1. Procure o card pelo nome que veio na entrada. Se vier mais de um com o mesmo nome, use o que está na etapa Proposta.\n2. Ache a conversa do contato principal do card e leia as mensagens.\n3. Separe o pedido, o que ficou combinado e o próximo passo.\n4. Se não achar a conversa, devolva só: \"Sem conversa recente para resumir.\"" },
    { "path": "instructions.blocks.2.content", "value": "Um resumo de até 5 linhas, nesta ordem: pedido, combinado, próximo passo. Se não houver próximo passo, escreva \"sem próximo passo\"." },
    { "path": "instructions.blocks.3.content", "value": "Use só o que está na conversa e no card. Não suponha preço, prazo nem condição. Não escreva telefone, e-mail nem documento." },
    { "path": "triggers", "value": [{ "id": "proposta", "type": "crm_stage", "config": { "boardId": 2, "listId": 31 } }] },
    { "path": "io", "value": {
      "inputs": [{ "key": "card", "label": "Card", "type": "crm_card", "required": true }],
      "outputs": [{ "key": "resumo", "label": "Resumo", "type": "text" }]
    } },
    { "path": "tools.crm.card.search.enabled", "value": true },
    { "path": "tools.conversation.find.enabled", "value": true },
    { "path": "tools.conversation.read.enabled", "value": true },
    { "path": "tools.conversation.read.config", "value": { "days": 30 } },
    { "path": "tools.crm.note.create.enabled", "value": true }
  ]
}
```

| Caminho | O que faz |
| --- | --- |
| `triggers` | Até 5. `crm_stage` (`boardId`, `listId`), `crm_card_created` (`boardId`), `conversation_closed` (`queueIds`, vazia para todas) e `schedule` (`frequency` `daily`, `weekly` ou `monthly`, `time` como `"09:00"`, `weekdays` de 0 a 6 com 0 no domingo, `day` do mês), no fuso da empresa |
| `callable` | Quem pode chamar: `{ "automations": true, "agents": true }` |
| `io.inputs` | O que ele recebe: `key`, `label`, `type` (`text`, `number`, `date`, `boolean`, `crm_card`, `contact`, `conversation`) e `required`. Até 10 |
| `io.outputs` | O que devolve, para a automação usar nos passos seguintes: `text`, `number`, `date`, `boolean`, `list` ou `json`. Até 10 |
| `execution` | `timeoutSec`, `maxSteps`, `onError` (`notify` avisa no sino; `retry` tenta mais duas vezes antes de avisar) e `notifyUserIds` |

Três coisas que o nome dos campos não conta:

- **O gatilho entrega o registro num campo do tipo certo.** Os de card preenchem a primeira entrada `crm_card`; o de atendimento encerrado, a primeira `conversation` e a primeira `contact`; o de horário não preenche nada, e um campo obrigatório faz a execução falhar. Sem o campo certo, o agente roda sem saber de qual card ou conversa se trata.
- **O card e o contato podem chegar só pelo nome.** Ligue a busca (`crm.card.search` ou `contact.search`) e diga no passo a passo como achar, como no exemplo. Se o agente vai ler ou mudar o card, ligue também a ferramenta que faz isso, como `crm.card.read` ou `crm.card.update`: com ela, o card pode chegar com o id, e o agente vai direto nele. A conversa chega com o número.
- **A nota no card sai sozinha, no fim.** Com `crm.note.create` ligada e uma entrada `crm_card`, os campos `text` e `date` da saída viram a nota. Escreva pensando em quem vai ler, e deixe em `number`, `boolean`, `list` ou `json` o que não é para aparecer nela. Se os próximos passos precisam aparecer, peça em `text`, e não em `list`.

E dois cuidados:

- **Cada disparo gasta créditos.** Um gatilho de atendimento encerrado em todas as filas roda centenas de vezes por dia numa operação grande. Estime com a pessoa antes: disparos por dia vezes o custo de um teste. Existe um teto por hora: o que passa dele espera as horas seguintes, e quem administra os agentes recebe um aviso no sino.
- **Depois de publicado, não mude o `key` de uma saída:** as automações usam essa chave.
