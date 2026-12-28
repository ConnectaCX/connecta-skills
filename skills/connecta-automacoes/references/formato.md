# Formato do fluxo

Leia antes de escrever ou editar o JSON de uma automação. O catálogo (`automation_builder_catalog`) traz a versão oficial e atual. Aqui está o que mais gera erro.

## Sumário

- [Estrutura](#estrutura)
- [Grupos](#grupos)
- [Saídas](#saídas)
- [Variáveis](#variáveis)
- [Ids](#ids)
- [Segredos](#segredos)
- [Condição](#condição)
- [Perguntas e prazos](#perguntas-e-prazos)
- [Menus de cada canal](#menus-de-cada-canal)
- [O que recusa ou apaga](#o-que-recusa-ou-apaga)

## Estrutura

```json
{
  "name": "Nome que diz o que ela faz",
  "trigger": { "type": "started-chat", "options": { "channelIds": ["3"] } },
  "start": "aviso",
  "groups": [
    { "id": "g_entrada", "title": "Entrada: avisar e transferir", "position": { "x": 420, "y": 0 } }
  ],
  "steps": [
    { "id": "aviso", "group": "g_entrada", "type": "text", "options": { "text": "Olá! Já vamos falar com você." }, "next": "fila", "onError": "fila" },
    { "id": "fila", "group": "g_entrada", "type": "Connecta DESK", "options": { "queueId": "4", "chatStatus": "pending" } }
  ]
}
```

- `start` é o id do primeiro passo.
- `id` de passo e de grupo: letras, números, `_` e `-`, até 64 caracteres, sem repetir.
- Passo sem `next` termina ali. É o certo no último passo e um esquecimento em todos os outros.
- `folderId`, opcional, põe a automação numa pasta (`automation_builder_folders_list`).

## Grupos

O grupo é a caixa que aparece na tela, com um título e os passos em sequência.

- Dentro de um grupo, o caminho padrão (`next`) vai para o passo seguinte dele, na ordem da lista.
- Uma ligação de fora entra sempre no **primeiro** passo do grupo.
- Uma decisão (menu, condição, teste A/B) é o último passo do grupo. Cada saída leva a outro.
- Todo grupo tem ao menos um passo. O limite é 50; a boa prática é parar em 8.
- Título de até 100 caracteres, no formato "Etapa: o que faz".
- Ou todos os passos têm `group`, ou nenhum.

Se você não mandar `groups`, o construtor junta os passos em grupos sozinho: prefira mandar, com títulos que contam a história. A `position` de cada grupo só vale quando a lista de ferramentas não tem `automation_builder_layout`; as duas situações estão em [disposicao.md](disposicao.md).

## Saídas

| Saída | Em quais passos | Quando segue |
| --- | --- | --- |
| `next` | quase todos | O passo terminou bem |
| `onError` | todos, **menos a Condição** | O passo falhou. `{{error.code}}` e `{{error.message}}` trazem o motivo |
| `onTimeout` | perguntas e menus | O contato não respondeu em `timeout` minutos |
| `outputs[].next` | menu, condição, teste A/B | O botão tocado ou a regra que valeu |
| `else` | condição | Nenhuma regra valeu |

- `else` e `next` são o mesmo caminho padrão: mande só um. Na Condição, use `else`.
- **Sem `onError`, a automação para no passo que falhou.** Se há um contato esperando, ele fica sem resposta.
- Vários passos podem apontar para o mesmo grupo de falha. Um "Falha: anotar e passar para a equipe" por automação costuma bastar.
- O próprio grupo de falha não aponta para si mesmo. O último passo dele fica sem `onError`, ou com um destino mais simples.

## Variáveis

| Escreva | Para |
| --- | --- |
| `{{interesse}}` | Usar uma variável em qualquer texto |
| `{ "$var": "interesse" }` | Dizer em qual variável guardar (`variableId`). Ela é criada se não existir |
| `{{object.contact.name}}` | Um dado do gatilho. Os caminhos estão em [gatilhos.md](gatilhos.md#os-dados-que-chegam) |
| `{{data.id}}` | O resultado do último passo que devolve algo (criar contato, criar card, transferir…) |
| `{{data[0].id}}` | O primeiro resultado de um passo de busca, que devolve uma lista |
| `{{error.message}}` | O motivo, no caminho do `onError` |
| `{{global.telefone_loja}}` | Uma variável global da empresa, cadastrada na tela |
| `{{= 10 * 3 =}}` | Uma conta curta em JavaScript, no meio do texto |

- `{{data...}}` muda a cada passo que devolve algo. Se vai usar o valor mais adiante, guarde antes numa variável, com Definir variável.
- Em `variableId`, `"interesse"` ou `"{{interesse}}"` não funcionam: use `{ "$var": "interesse" }`. Os campos que terminam só em `Variable` são outra coisa: veja [Ids](#ids).
- Nome de variável curto e claro, sem espaço nem acento: `data_visita`, e não `Data da visita`.
- **Num código, a variável vai sem aspas:** `"Olá, " + {{nome}}`. Entre aspas, chega o id interno dela, e não o valor. Para gravar o resultado, `setVariable("nome", valor)`, com o nome sem as chaves.

## Ids

- Ids de fila, tag, conexão, card, horário e os outros vão **como texto**: `"queueId": "5"`. Número é recusado.
- **Tag leva o id e o nome:** `"tags": [{ "id": "7", "name": "Orçamento" }]`. O mesmo vale para as listas de Buscar contatos e Buscar conversas.
- O catálogo diz, em cada campo, qual ferramenta lista aquele id.

**Prefira o id fixo.** Se a fila depende da resposta do contato, faça uma saída para cada fila, com um passo em cada: quem abre a tela vê o nome, e o id é conferido na gravação.

**Id que só existe na hora de rodar** (o card achado, o contato que chegou) vem de uma variável. O jeito de escrever muda com o passo:

| Passo | Como escrever |
| --- | --- |
| Os do CRM e Contexto | A variável no próprio campo: `"cardId": "{{card_id}}"` |
| Transferir, Qualificação, Adicionar e Remover tags | `"useVariable": true` e o nome dela em `queueIdVariable`, `wrapupTypeIdVariable` ou `tagsVariable` |
| Buscar contatos | `"useVariableTags": true` e o nome em `tagsVariable`; `"useVariableChannels": true` e o nome em `channelsVariable` |
| Buscar conversas e Agendar mensagem | Só o nome, em `contactsVariable`, `queuesVariable`, `queueIdVariable`… |

Campo que termina em `Variable` leva **só o nome, sem chaves**: `"queueIdVariable": "fila_escolhida"`.

**O id de alguém da equipe que vem do gatilho** (`{{object.user.id}}`) serve para os passos da própria automação, como devolver a conversa a quem atendia. Ele não é o de `users_list`: numa Condição, compare pelo nome.

## Segredos

Token, senha e chave são de só escrita: na leitura, vêm como `{ "$secret": "set" }`.

| Você manda | O que acontece |
| --- | --- |
| nada, ou `{ "$secret": "set" }` | Mantém o que está guardado |
| `null` | Apaga |
| um texto | Troca |

O valor guardado só continua valendo enquanto o cabeçalho (ou o parâmetro) tem o mesmo nome e o endereço fica no mesmo servidor. Trocou um dos dois, a chave precisa ser preenchida de novo, para não ir parar em outro lugar: tire o `value`, avise a pessoa e peça que ela preencha na tela. Mudar o caminho, os parâmetros do endereço ou o corpo não mexe na chave.

Não peça a chave na conversa. Num cabeçalho de requisição, crie só o nome, sem `value`, e peça à pessoa que preencha na tela, dizendo o passo:

```json
{
  "id": "erp_pedido", "type": "Webhook",
  "options": {
    "webhook": {
      "method": "GET",
      "url": "https://api.exemplo.com.br/pedidos/{{numero}}",
      "headers": [{ "id": "h1", "key": "Authorization" }]
    },
    "timeout": 15
  },
  "next": "resposta", "onError": "falha"
}
```

Antes de publicar, leia de novo: se o cabeçalho ainda vier sem `value`, falta preencher.

## Condição

```json
{
  "id": "e_vip", "type": "Condition",
  "outputs": [
    { "id": "vip",
      "content": {
        "logicalOperator": "AND",
        "comparisons": [
          { "id": "c1", "type": "tag", "comparisonOperator": "Contains", "value": "{\"id\":\"7\",\"name\":\"VIP\"}" }
        ]
      },
      "next": "fila_vip" }
  ],
  "else": "fila_geral"
}
```

- As saídas são conferidas de cima para baixo, e vale a primeira que bater. Ponha a mais específica primeiro.
- Toda comparação tem um `id`. `logicalOperator` é `AND` (todas) ou `OR` (qualquer uma).
- **Sempre ligue o `else`.** Sem ele, a automação termina em silêncio para quem não bate em nenhuma regra. Só deixe sem quando "não fazer nada" for a intenção, como num lembrete que não vale mais.

| Comparar | `type` | Campos |
| --- | --- | --- |
| Uma variável | `variable` | `variableId`, `comparisonOperator`, `value` |
| A tag do contato | `tag` | `Contains` ou `Does not contain`. O `value` é um texto com o id e o nome da tag, como no exemplo, nunca só o número |
| A conexão, a fila | `channel`, `queue` | `Equal to` ou `Not equal`, com o `value` no mesmo formato |
| O tipo do canal | `channelType` | `Equal to` ou `Not equal`; `value` é o tipo, como em `channels_list` |
| Um campo do contato | `contact_field` | `contactField` (`name`, `number`, `email`… ou `custom:<chave>`), `comparisonOperator`, `value` |
| O horário | `time_interval` | Com um horário cadastrado: `timeIntervalMode: "template"` e `scheduleTemplateId` (de `work_schedules_list`). Avulso: `timeIntervalMode: "custom"`, `weekdays` (0 é domingo), `intervalStart` e `intervalEnd` (`"08:00"`), `timezone` |
| O card do contato | `crm` | `crmMode`: `board` (tem card no painel), `board_step` (está na etapa), `board_won`, `board_lost`; `crmBoardId`, `crmListId` |

Operadores: `Equal to`, `Not equal`, `Contains`, `Does not contain`, `Greater than`, `Less than`, `Is set`, `Is empty`, `Starts with`, `Ends with`, `Matches regex`, `Does not match regex`.

- Prefira o horário cadastrado ao avulso: ele conhece feriados e exceções, e a empresa muda num lugar só. Quando está fechado, `{{data.nextAvailableAt}}` traz a hora da reabertura (no horário universal, não no da empresa).
- A comparação de tag olha as tags que o contato tinha **quando a automação começou**. Uma tag que a própria automação adicionou não conta.
- `Contains`, `Starts with` e `Ends with` não diferenciam maiúscula de minúscula; `Equal to` diferencia. Nenhum ignora acento. Para conferir um formato (um número, uma data, um CEP), use `Matches regex`.

## Perguntas e prazos

```json
{
  "id": "pergunta_data", "type": "text input",
  "options": { "variableId": { "$var": "data_visita" }, "timeout": 120, "concatenateMessages": true, "waitingReplySeconds": 8 },
  "next": "confere_data", "onTimeout": "sem_resposta", "onError": "falha"
}
```

- **`timeout` é em minutos**, mesmo que a descrição de uma saída fale em segundos: 120 são duas horas. (Na Requisição HTTP, o `timeout` é em segundos.)
- A pergunta em si é um passo de Texto antes deste. Faça uma por vez, e diga como responder: "Qual dia? Exemplo: 15/03".
- **A resposta decide o caminho? Ofereça opções** num menu, em vez de procurar palavras no texto. No Template (WhatsApp), prefira um modelo com botões de resposta rápida: o toque chega como o texto do botão, e uma Condição com `Equal to` resolve. Se o modelo não tem botões, mande o menu depois da primeira resposta do contato, quando a janela de 24 horas já está aberta.
- `concatenateMessages` com `waitingReplySeconds` (0 a 15) junta mensagens mandadas em sequência. Ligue quando a resposta costuma vir em pedaços.
- Depois da resposta, confira o que chegou se o próximo passo depende do formato. Resposta inválida: explique e pergunte **mais uma vez**, e então passe para a equipe. Sem esse limite, a conversa vira um laço.

## Menus de cada canal

O passo do menu depende da conexão. Veja o `type` dela em `channels_list`:

| Conexão | Passo | Limites principais |
| --- | --- | --- |
| WhatsApp oficial (`whatsapp_business_account`) | `Connecta DESK Interactive Message` | Botões: até 3, título de 20 caracteres. Lista: até 10 linhas, título de 24, descrição de 72. Texto de até 1.024 |
| WhatsApp Web (`web_whatsapp`, `web_whatsapp_premium`) | `Connecta DESK WhatsApp Web Interactive` | Até 3 botões. Botão de link ou de ligação não cria saída |
| Webchat (`webchat`) | `Connecta DESK Webchat Interactive` | Até 20 opções. O clique devolve o **título**: use títulos diferentes |
| Instagram (`instagram`) | `Connecta DESK Instagram Interactive` | Texto de até 640 com 1 a 3 botões, ou até 13 respostas rápidas de 20 caracteres |

Uma automação que vale para mais de um tipo de conexão precisa de uma Condição por `channelType` antes do menu, ou de uma automação para cada canal. O detalhe do passo traz os limites completos.

Regras do menu:

- **Cada botão ou linha tem uma saída com o mesmo `id` e o mesmo `title`**, mais o `kind` (`button` para botões, `row` para linhas de lista).
- Resposta fora das opções vai para `onError`, não para `else`. Com `maxAttempts` e `retryMessageContent`, o contato é avisado e tenta de novo antes disso.
- A variável do menu guarda o **título** da opção.
- Mais de 3 opções no WhatsApp oficial: use a lista. Mais de 10: repense o menu, porque ninguém lê.

Lista no WhatsApp oficial:

```json
{
  "id": "menu_assunto", "type": "Connecta DESK Interactive Message",
  "options": {
    "interactive": {
      "type": "list",
      "body": { "text": "Sobre o que você quer falar?" },
      "action": {
        "button": "Ver opções",
        "sections": [
          { "title": "Assuntos", "rows": [
            { "id": "orcamento", "title": "Pedir orçamento" },
            { "id": "pedido", "title": "Acompanhar pedido" },
            { "id": "troca", "title": "Troca ou devolução" },
            { "id": "outro", "title": "Outro assunto" }
          ] }
        ]
      }
    },
    "timeout": 60, "maxAttempts": 2, "retryMessageContent": "Escolha uma das opções da lista, por favor."
  },
  "outputs": [
    { "id": "orcamento", "title": "Pedir orçamento", "kind": "row", "next": "fila_vendas" },
    { "id": "pedido", "title": "Acompanhar pedido", "kind": "row", "next": "fila_pedidos" },
    { "id": "troca", "title": "Troca ou devolução", "kind": "row", "next": "fila_pedidos" },
    { "id": "outro", "title": "Outro assunto", "kind": "row", "next": "fila_geral" }
  ],
  "onTimeout": "sem_resposta", "onError": "falha"
}
```

## O que recusa ou apaga

- `onError` na Condição: recusado.
- `else` e `next` juntos: recusado.
- Grupo sem passo, `group` que não existe, dois grupos com o mesmo id: recusado.
- `contactExecutionGating` dentro de `options`: recusado. Fica ao lado.
- Passo que volta como `"type": "opaque"`: é antigo e a tela não oferece mais. Mande de volta igual, ou ele some.
- `automation_builder_update` a partir de uma leitura parcial: apaga o que não veio.
