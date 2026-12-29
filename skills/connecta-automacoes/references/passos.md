# O que observar em cada passo

Leia a parte do passo que vai usar. Os campos completos vêm de `automation_builder_catalog_type`; aqui está o que costuma dar errado e o jeito mais seguro.

## Sumário

- [Mensagens](#mensagens)
- [Transferir e encerrar](#transferir-e-encerrar)
- [Tags e anotações](#tags-e-anotações)
- [Contato e contexto](#contato-e-contexto)
- [CRM](#crm)
- [Buscas](#buscas)
- [Requisição HTTP](#requisição-http)
- [Esperas](#esperas)
- [Desvios: pular e teste A/B](#desvios-pular-e-teste-ab)
- [Agentes de IA](#agentes-de-ia)
- [Outra automação](#outra-automação)
- [E-mail, planilha e OpenAI](#e-mail-planilha-e-openai)

## Mensagens

- **Texto** (`text`): `options.text`, com variáveis. No WhatsApp e no Instagram, escreva o endereço completo (`https://www.exemplo.com.br/troca`): link com texto clicável só funciona no webchat.
- Mensagem curta, uma ideia por vez. Duas mensagens seguidas são melhores do que um parágrafo longo; quatro seguidas parecem spam.
- **Imagem, documento, vídeo e áudio** pedem um endereço HTTPS público do arquivo.
- **Template (WhatsApp)** (`templates`): a escolha do modelo é feita na tela. Crie o passo no lugar certo, com o `channelId`, e ajude na escolha: `channels_templates_list`, com a conexão em `id` e `status: "APPROVED"`, mostra os textos. Diga qual serve, ou que nenhum serve e é preciso criar um.
  - O problema "Selecione o canal do template" continua até a pessoa escolher a conexão e o modelo nesse passo.
  - Depois da escolha, ao trocar esse passo, mande de volta o que leu nele: `templateName`, `templateObject` e `templateVariables`. Mudar o `channelId` desfaz a escolha, porque o modelo é de cada conexão.
  - Editou a automação? Leia de novo antes de publicar e confira se o `templateName` continua no passo. Se não estiver, peça à pessoa que escolha o modelo outra vez.
  - Para repetir o modelo em outro passo, copie juntos `channelId`, `templateName` e `templateObject`. Só o nome é recusado.
- No WhatsApp oficial, mensagem livre fora das 24 horas da última mensagem do contato é recusada. Isso atinge os fluxos com espera longa, os agendados e os que começam por webhook ou por card.

## Transferir e encerrar

**Transferir para fila** (`Connecta DESK`):

```json
{ "id": "passa_vendas", "type": "Connecta DESK", "options": { "queueId": "5", "chatStatus": "pending" }, "onError": "falha" }
```

- `chatStatus: "pending"` deixa na fila, à espera de alguém. É o destino mais seguro: a fila continua de pé quando uma pessoa sai de férias ou da empresa.
- **Para alguém específico da equipe**, use `userId` com o id de `users_list`. O mesmo id vale para o responsável do card (`owner`), para o agendamento e para a busca de conversas. Depois de gravar, leia de novo e confira o nome ao lado do id. Se na leitura o id vier `null`, essa pessoa saiu da empresa: escolha outra ou tire o campo.
- **Começou por card, tag, webhook ou agenda? O contato pode já estar em atendimento**, e a transferência tira a conversa de quem está com ela e a põe na fila. Se for só um aviso, mande a mensagem e não transfira. Se a equipe precisa assumir, confira antes com Buscar conversas: veja [Buscas](#buscas).
- Avise o contato **antes** deste passo. Depois dele, a conversa é da equipe.
- Quase sempre é o último passo do caminho.

**Qualificação** (`Connecta DESK Wrapup`): registra o motivo **e encerra a conversa**. Não use no meio do fluxo para "marcar" um assunto: para isso há tag e anotação.

**Mudar status** (`Connecta DESK Change Status`): só `automation` ou `pending`.

## Tags e anotações

- **Adicionar e remover tags**: `"tags": [{ "id": "7", "name": "Orçamento" }]`, com o id e o nome. Uma tag nova pode iniciar outra automação: confira quais têm o gatilho Tag adicionada.
- **Anotação na conversa** (`Connecta DESK Annotation`): só a equipe vê. É o melhor lugar para resumir o que o contato respondeu e para registrar uma falha:

```json
{ "id": "falha_nota", "type": "Connecta DESK Annotation", "options": { "text": "A automação parou ({{error.code}}): {{error.message}}" }, "next": "falha_fila", "onError": "falha_fila" }
```

- **Observação no contato** (`Connecta DESK Add Contact Observation`): fica no cadastro, e não na conversa. Use para o que vale para sempre.

## Contato e contexto

**Criar contato** (`Connecta DESK Create Contact`): o telefone é obrigatório. Se já existir um contato com ele, os dados são atualizados. Mande `phoneCountryCode: "55"` quando o telefone vier sem o DDI. Devolve `{{data.id}}` e `{{data.number}}`.

**Contexto** (`Context`): diz com quem e por onde os próximos passos falam. É obrigatório nas automações que não começam numa conversa (webhook, agendado) antes de mandar mensagem, marcar tag ou criar card para o contato.

```json
{ "id": "contexto", "type": "Context", "options": { "contactPhone": "{{data.number}}", "channelId": "3" }, "next": "aviso" }
```

Informe o `channelId` se algum passo depois dele fala com o contato, transfere, qualifica ou anota na conversa: sem a conexão, esses passos falham com `NO_CHANNEL`. A observação no contato só precisa do contato. Numa automação que começa por card, use-o também para escolher o contato: veja [gatilhos.md](gatilhos.md#os-dados-que-chegam).

Não é preciso haver conversa em andamento. O primeiro passo que escreve, anota ou transfere cria uma na conexão do Contexto, e ela só aparece na fila da equipe quando um passo de transferir a põe lá.

**Editar contato** (`Connecta DESK Edit Contact`): só os campos preenchidos mudam. Num campo personalizado de lista, o valor precisa ser uma das opções cadastradas.

## CRM

```json
{
  "id": "vendas_card", "type": "Connecta DESK CRM",
  "options": { "action": "Create Card", "board": { "id": "12" }, "step": { "id": "45" }, "title": "{{object.contact.name}}: {{interesse}}" },
  "next": "vendas_aviso", "onError": "falha"
}
```

- Criar card pede o painel (`board.id`) e a etapa (`step.id`), os dois de `crm_boards_list`. O id do card novo volta em `{{data.id}}`.
- **Evite card repetido.** Antes de criar, uma Condição `crm` com `crmMode: "board"` diz se o contato já tem card no painel.
- Editar e Movimentar acham o card pelo id (`"searchBy": "id"` e `"cardId": "{{card_id}}"`) ou pelo painel e a etapa. Prefira o id. O do card que iniciou a automação é `{{object.id}}`; o de um card criado ou achado aqui, guarde numa variável.
- **Marcar como perdido** pede o motivo: `"lost": true` e `"lossReason": { "id": "4" }`, com o id de `crm_loss_reasons_list`. Sem ele, o passo falha. Se o motivo vier com `justificationRequired`, mande também `lossJustification`, em até 500 caracteres.
- Um card criado ou movido aqui pode iniciar outra automação do CRM.

## Buscas

Buscar contatos, Buscar conversas e Buscar card devolvem uma **lista** com até 20 resultados, dos mais recentes. O primeiro é `{{data[0].id}}`.

- **Buscar contatos** precisa de ao menos um filtro.
- **Buscar card** precisa do painel e de um contato. Sem `contactId`, vale o contato da automação.
- **Buscar conversas** olha as de todos os contatos, a não ser que você diga qual: veja o exemplo abaixo.

**Lista vazia não é falha:** o passo segue pelo `next`. Confira antes de usar o resultado, senão o próximo passo age sobre ninguém. E cada busca toma o lugar da anterior: o que você ainda vai usar, guarde numa variável antes da busca seguinte. Para conferir, guarde `{{data}}` e compare com `[]`:

```json
{ "id": "guarda_busca", "type": "Set variable", "options": { "variableId": { "$var": "achados" }, "type": "Custom", "expressionToEvaluate": "{{data}}" }, "next": "achou_card", "onError": "falha" }
```

```json
{
  "id": "achou_card", "type": "Condition",
  "outputs": [
    { "id": "nenhum",
      "content": { "logicalOperator": "AND", "comparisons": [
        { "id": "c1", "type": "variable", "variableId": { "$var": "achados" }, "comparisonOperator": "Equal to", "value": "[]" }
      ] },
      "next": "cria_card" }
  ],
  "else": "move_card"
}
```

No caminho do `else`, o card achado é `{{data[0].id}}`. Se for usar mais adiante, guarde numa variável.

**O contato já está em atendimento?** Busque as conversas dele que estão com alguém (`open`) ou na fila (`pending`), e confira a lista do mesmo jeito:

```json
{ "id": "busca_conversa", "type": "Connecta DESK Find Conversation", "options": { "contactsVariable": "object.contact.id", "contactsVariableKind": "id", "statuses": ["open", "pending"] }, "next": "guarda_conversas", "onError": "falha" }
```

- `contactsVariable` leva só o **nome** da variável, sem chaves.
- `contactsVariableKind` diz o que a variável guarda: `id` ou `phone`.
- Num gatilho do CRM, o contato principal é `object.contacts[0].id`.

## Requisição HTTP

O tipo é `Webhook`. Ela **chama** um serviço externo; o gatilho Webhook **recebe**.

```json
{
  "id": "busca_cep", "type": "Webhook",
  "options": {
    "webhook": { "method": "GET", "url": "https://api.exemplo.com.br/cep/{{cep}}" },
    "timeout": 15,
    "responseVariableMapping": [
      { "id": "m1", "variableId": { "$var": "cidade" }, "bodyPath": "data.cidade" }
    ]
  },
  "next": "confirma_cidade", "onError": "pede_cidade"
}
```

- Use `https://`. `timeout` aqui é em **segundos**. Um valor baixo (10 a 20) é melhor do que deixar o contato esperando.
- `bodyPath` começa por `data`, que é o corpo da resposta. Peça à pessoa um exemplo real da resposta antes de mapear.
- **Nova tentativa:** quando a falha é passageira, GET, PUT e DELETE já tentam até 2 vezes a mais, e POST e PATCH não tentam. Para mudar, use `retry`, ao lado de `timeout`: `"retry": { "attempts": 1, "waitSeconds": 5 }`. São até 3 tentativas a mais, com 1 a 60 segundos entre elas, e `attempts: 0` desliga. Num POST, repetir pode cobrar ou cadastrar duas vezes: só ligue se o serviço aceitar a repetição.
- O `timeout` vale para cada tentativa. Com um contato esperando, some as tentativas e as esperas antes de escolher.
- Resposta de erro (4xx, 5xx) segue pelo `onError`. Resposta 200 com "não encontrado" no corpo é sucesso para o passo: confira com uma Condição.
- Para mandar um corpo próprio: `isCustomBody: true` e `webhook.body`.
- **Confira o que vai no endereço.** O que o contato digitou, ou o agente mandou, só entra na `url` depois de uma Condição com `Matches regex`, como `^[0-9]{8}$` para um CEP. Sem ela, um texto como `../clientes/1` pode chegar a outra rota do sistema. A receita [consultar-pedido.json](../assets/receitas/consultar-pedido.json) mostra como.
- Chave de acesso: crie o cabeçalho sem o valor e deixe a pessoa preencher na tela. Veja [formato.md](formato.md#segredos).
- Mande só o dado necessário. Telefone e documento do contato só vão para fora se a integração precisar, e a pessoa tem de saber.

## Esperas

```json
{ "id": "espera", "type": "Wait", "options": { "waitMode": "days", "days": "2" }, "next": "ainda_vale" }
```

- `waitMode`: `seconds`, `minutes`, `hours`, `days`, `weekday-interval` (só segue dentro de dias e horários) ou `datetime`. O valor vai como texto.
- Depois de uma espera longa, **confira se ainda faz sentido**: o card continua na etapa? O contato já respondeu? Uma cobrança que chega depois do pagamento é pior do que nenhuma.
- Para não incomodar de madrugada, ponha um `weekday-interval` antes da mensagem.
- Espera curta de 1 a 3 segundos entre duas mensagens deixa a conversa mais natural. Mais do que isso parece travado.

## Desvios: pular e teste A/B

**Pular** (`Jump`): vai para outro passo sem desenhar uma linha comprida. O destino é `options.toStep`:

```json
{ "id": "volta_menu", "type": "Jump", "options": { "toStep": "menu" } }
```

Voltar para trás cria um laço. Só faça com um limite: uma variável que conta as voltas e uma Condição que sai na segunda ou terceira.

**Teste A/B** (`AB test`): divide os contatos. `aPercent` é a parte do caminho `a`:

```json
{ "id": "teste", "type": "AB test", "options": { "aPercent": 50 }, "outputs": [{ "path": "a", "next": "texto_a" }, { "path": "b", "next": "texto_b" }] }
```

Marque cada caminho com uma tag, para dar para comparar depois.

## Agentes de IA

**Transferir para agente de IA** (`Connecta DESK AI Transfer`): o agente assume a conversa.

```json
{
  "id": "ia", "type": "Connecta DESK AI Transfer",
  "options": {
    "agentId": "42",
    "context": "O contato escolheu {{interesse}} no menu.",
    "data": { "mode": "fields", "fields": [{ "id": "f1", "key": "Interesse", "value": "{{interesse}}" }] }
  },
  "onError": "falha"
}
```

- O agente precisa ser de conversa, estar publicado e aceitar conversas vindas de automação (`ai_agents_list` e `ai_agents_get` mostram).
- `context` (até 1.000 caracteres) e `data` evitam que o agente pergunte de novo o que o contato já disse.
- **Sempre ligue o `onError`** para uma fila: se o agente não puder assumir, alguém assume.
- Numa automação que começou por webhook ou agenda, mande antes uma mensagem ou espere uma resposta: o agente precisa de uma conversa.
- **Numa automação chamada por um agente** (`ai-agent-call`), ele troca o agente da conversa: quem chamou sai, e o novo responde em seguida, com o `context` e o `data`, sem a saudação fixa. Vale também na automação que recebeu o contato dela por Enviar para outra automação. No `onError`, prefira Responder ao agente com `status: "error"`: quem chamou continua na conversa.
- Nas outras automações, a conversa que já está com outro agente não passa: sai pelo `onError`.
- Sem mensagem nova do contato, a conversa troca de agente até 3 vezes seguidas. Depois disso, sai pelo `onError`.

**Executar agente de IA** (`Connecta DESK AI Run`): roda um agente de tarefa e espera o resultado, em `{{agentRun.<campo>}}`. Pode levar minutos: não deixe o contato esperando em silêncio.

**Responder ao agente** (`Connecta DESK Reply To Agent`): fecha a automação chamada por um agente. Todo caminho termina nele, inclusive os de falha. Só o que passou a conversa para outro agente não precisa, porque quem chamou já saiu:

```json
{ "id": "resposta_erro", "type": "Connecta DESK Reply To Agent", "options": { "status": "error", "message": "Não consegui consultar o pedido. Confirme o número com a pessoa ou passe para a equipe." } }
```

A `message` (até 500 caracteres) é o que o agente lê para decidir o que dizer. Escreva a orientação, e não só "erro".

## Outra automação

**Enviar para outra automação** (`Send to automation`): `targetAutomationId` e `payloadJson` (o JSON, com variáveis). O destino precisa ter o gatilho Receber evento de outra automação e já estar publicado. Lá, os dados chegam em `{{object.<campo>}}`.

Serve para dividir um fluxo grande e para reaproveitar uma parte comum, como "criar o card e avisar a equipe". Cuidado com duas automações que se chamam em círculo.

## E-mail, planilha e OpenAI

Pedem uma credencial já cadastrada: `automation_builder_credentials_list` traz o id e o nome. Se não houver, a pessoa cadastra na tela e você continua depois.

- Confira com a pessoa qual conta de e-mail e qual planilha usar, pelo nome.
- Na planilha, os nomes das colunas precisam ser iguais aos do cabeçalho.
- Texto gerado por IA que vai direto para o contato precisa de limites claros na instrução. Para uma conversa inteira, use um agente de IA em vez deste passo.
