# Ligar um sistema da empresa ao agente

Uma API da conta é o cadastro de um sistema da empresa (ERP, loja, agenda) no Connecta DESK. Cada chamada cadastrada vira uma ferramenta que o agente usa durante a conversa: consultar um pedido, ver o estoque, abrir uma troca.

## Sumário

- [É o caminho certo?](#é-o-caminho-certo)
- [Antes de cadastrar](#antes-de-cadastrar)
- [Cadastrar](#cadastrar)
- [A chave do sistema](#a-chave-do-sistema)
- [Descrever a chamada para o agente](#descrever-a-chamada-para-o-agente)
- [De onde vem cada valor](#de-onde-vem-cada-valor)
- [Testar](#testar)
- [Ligar no agente](#ligar-no-agente)
- [Consultar ao abrir a conversa](#consultar-ao-abrir-a-conversa)
- [Guardar no contato](#guardar-no-contato)
- [Compostas](#compostas)
- [Mudar uma API em uso](#mudar-uma-api-em-uso)

## É o caminho certo?

| Precisa de | Use |
| --- | --- |
| Informação que muda pouco (política, horário, endereço) | Base de conhecimento |
| Um dado de outro sistema, na hora, durante a conversa | **API da conta** |
| Várias chamadas do mesmo sistema, sempre na mesma ordem | **Composta** da API da conta |
| Consulta com regras, avisos à equipe ou passos no Connecta DESK | Automação com o gatilho Chamado por agente de IA |
| Contatos, cards, conversas e agenda do próprio Connecta DESK | As ferramentas da plataforma. A API da conta não aponta para o Connecta DESK |

As APIs da conta pedem o plano Essencial ou acima.

## Antes de cadastrar

Peça à pessoa, ou leia na documentação do sistema:

- o endereço base (HTTPS e público) e como ele autentica;
- as chamadas que o agente vai precisar: comece por uma ou duas de consulta;
- um exemplo de resposta de cada uma;
- um dado de teste, como um número de pedido que existe.

**Veja se já existe:** `ai_apis_list`. Duas cópias da mesma API confundem quem edita depois.

## Cadastrar

```json
{
  "name": "Sistema da loja",
  "description": "Pedidos e trocas da loja.",
  "baseUrl": "https://api.exemplo.com.br/v1",
  "auth": { "type": "bearer" },
  "calls": [
    {
      "key": "consultar_pedido",
      "name": "Consultar pedido",
      "description": "Devolve a situação e a previsão de entrega de um pedido, pelo número. Não devolve os produtos.",
      "when": "Quando a pessoa perguntar onde está o pedido ou quando ele chega.",
      "method": "GET",
      "path": "/pedidos/{numero}",
      "params": [
        { "key": "numero", "label": "Número do pedido", "in": "path", "type": "text", "required": true, "source": "agent", "description": "Só os números, sem # nem espaço. Ex.: 10482." }
      ],
      "response": { "fields": [
        { "path": "status", "as": "situacao" },
        { "path": "entrega.previsao", "as": "previsao" }
      ] }
    },
    {
      "key": "pedidos_do_contato",
      "name": "Pedidos do contato",
      "description": "Lista os últimos pedidos de quem está na conversa, pelo telefone.",
      "when": "Quando a pessoa não souber o número do pedido.",
      "method": "GET",
      "path": "/pedidos",
      "params": [
        { "key": "telefone", "in": "query", "type": "text", "required": true, "source": "contact", "contactField": "numberLocal" }
      ],
      "response": { "root": "dados", "limit": 5, "fields": [
        { "path": "numero", "as": "numero" },
        { "path": "status", "as": "situacao" },
        { "path": "criado_em", "as": "data" }
      ] }
    }
  ]
}
```

- A `key` vira parte da ferramenta (`api.<id da API>.consultar_pedido`). Escolha um nome que diga o que faz: trocar depois, com agentes usando, é recusado.
- Um parâmetro no endereço vai entre chaves no `path` e precisa estar em `params` com `"in": "path"`.
- `response.root` aponta a parte da resposta que interessa, e `fields` escolhe os campos. Até 50 chamadas por API.

## A chave do sistema

**A pessoa informa a chave na tela, nunca na conversa.** Cadastre a API sem `auth.value`, como no exemplo, e peça: "Abra a API na área de agentes de IA do Connecta DESK, em Ferramentas, e preencha a chave em Acesso". Até lá, as chamadas voltam com erro 401. Depois de preenchida, ela não volta nas leituras: aparecem só o tipo e os 4 últimos caracteres.

Se a pessoa colar a chave aqui mesmo assim, não a use nem repita, porque ela já ficou no histórico da conversa. Recomende trocá-la no sistema de origem e preencher a nova na tela. A chave também não vai em parâmetro fixo, descrição nem instrução do agente.

| `auth.type` | Onde a chave vai | `auth.name` |
| --- | --- | --- |
| `none` | A API não pede chave | |
| `bearer` | No cabeçalho `Authorization` | |
| `header` | Num cabeçalho com outro nome | O nome do cabeçalho |
| `query` | Num parâmetro do endereço | O nome do parâmetro |
| `path` | Dentro do endereço base, em `{nome}` | O nome entre as chaves |
| `basic` | Usuário e senha, como `usuario:senha` | |

## Descrever a chamada para o agente

O agente escolhe a ferramenta pelo que está escrito em `description` e `when`. É o campo que mais falha.

- Antes: "Endpoint de pedidos."
- Depois: "Devolve a situação e a previsão de entrega de um pedido, pelo número. Não devolve os produtos."

Diga o que volta **e o que não volta**, quando usar e o formato de cada valor ("a data no formato AAAA-MM-DD"). Mande ao agente só os campos que ele vai usar: uma resposta com 60 campos custa mais e aumenta a chance de ele pegar o errado.

## De onde vem cada valor

| `source` | Quem preenche | Use para |
| --- | --- | --- |
| `agent` | O agente, com o que a pessoa disse | O número do pedido, a data, a cidade |
| `contact` | O cadastro do contato da conversa, em `contactField`: `name`, `number` (com o código do país), `numberLocal`, `email`, `cpfcnpj` ou `custom:<id>` | O que identifica o contato |
| `fixed` | Sempre o mesmo, em `value` | A filial, o canal, um filtro |

**Para dado pessoal, prefira `contact`.** O agente consulta só o que é de quem está na conversa, e ninguém recebe o pedido de outra pessoa digitando um telefone qualquer. Quando a consulta for por um número que qualquer um pode chutar, devolva só o que não expõe ninguém: a situação e o prazo, e não o nome, o endereço ou o valor.

## Testar

Teste cada chamada antes de ligar no agente:

```json
{ "apiId": 3, "callKey": "consultar_pedido", "inputs": { "numero": "10482" } }
```

`ai_apis_calls_test` chama o sistema **de verdade** e devolve a resposta e o que o agente receberia (`shaped`). Confira se os campos vieram preenchidos: um `null` ali quase sempre é um caminho errado em `fields`.

Uma chamada que grava ou apaga muda o sistema de verdade também no teste. Use um dado de teste, confirme com a pessoa e só então mande `confirmWrite: true`.

## Ligar no agente

```json
{
  "agentId": 42,
  "baseRevision": 9,
  "changes": [
    { "path": "tools.api.3.consultar_pedido.enabled", "value": true },
    { "path": "tools.api.3.pedidos_do_contato.enabled", "value": true }
  ]
}
```

Depois, **cite cada uma no roteiro, com quando usar e o que fazer se não achar**. A citação leva o id da API, um hífen e a chave:

```text
Quando a pessoa perguntar do pedido, peça o número e use @[Consultar pedido](api:3-consultar_pedido).
Se ela não souber o número, use @[Pedidos do contato](api:3-pedidos_do_contato).
Se nenhum dos dois achar, transfira para Suporte.
```

- Quem publica o agente precisa das ferramentas das APIs que gravam no token. Sem elas, `ai_agents_check` traz `tool_token_permission_required`.
- Uma chamada de nível `destructive` pede `confirmDestructive: true` ao ligar, depois do ok da pessoa.

## Consultar ao abrir a conversa

Uma chamada que tira tudo do contato ou de valores fixos pode rodar antes da primeira resposta. O agente já começa sabendo dos pedidos, sem perguntar:

```json
[{ "path": "service.openingCalls", "value": ["api.3.pedidos_do_contato"] }]
```

Até 3. Use só para o que quase toda conversa precisa: elas rodam sempre.

## Guardar no contato

`saveToContact` leva um campo da resposta para o contato quando a chamada dá certo. `to` é um campo personalizado (`custom:<id>`, que a equipe vê) ou um dado só da IA (`meta:<chave>`). No teste, nada é guardado.

Em `ai_apis_calls_update`:

```json
{ "apiId": 3, "callKey": "consultar_pedido", "saveToContact": [{ "from": "situacao", "to": "custom:21" }] }
```

## Compostas

Quando a mesma sequência se repete em toda conversa, junte as chamadas numa composta: o agente chama uma vez e recebe só o resultado. Sai mais rápido, mais barato e sem errar a ordem. Esta acha o último pedido do contato e já traz a previsão:

```json
{
  "apiId": 3,
  "name": "Último pedido do contato",
  "description": "Devolve o número, a situação e a previsão de entrega do pedido mais recente de quem está na conversa.",
  "when": "Quando a pessoa perguntar do pedido sem dizer o número.",
  "inputs": [],
  "steps": [
    { "id": "p1", "type": "call", "call": "pedidos_do_contato", "args": {}, "as": "pedidos" },
    {
      "id": "p2", "type": "pick", "list": "{{pedidos}}", "as": "ultimo",
      "where": [{ "left": "{{item.situacao}}", "op": "neq", "right": "cancelado" }],
      "sort": { "by": "data", "dir": "desc" },
      "missing": { "action": "fail", "status": "sem_pedido", "message": "O contato não tem pedido em aberto." }
    },
    { "id": "p3", "type": "call", "call": "consultar_pedido", "args": { "numero": "{{ultimo.numero}}" }, "as": "pedido" }
  ],
  "output": [
    { "key": "numero", "value": "{{ultimo.numero}}" },
    { "key": "situacao", "value": "{{pedido.situacao}}" },
    { "key": "previsao", "value": "{{pedido.previsao}}" }
  ]
}
```

| Passo | O que faz | Campos |
| --- | --- | --- |
| `call` | Faz uma chamada da mesma API | `call`, `args`, `as` |
| `filter` | Fica com os itens que atendem às condições | `list`, `where`, `sort`, `limit`, `as` |
| `pick` | Pega o primeiro item | `list`, `where`, `sort`, `missing`, `as` |
| `check` | Para com um aviso se a condição não valer | `when`, `fail` com `status` e `message` |
| `forEach` | Repete passos para cada item, até 20 voltas | `list`, `as`, `max`, `steps`, `keep`, `into` |

- `as` dá o nome do resultado, usado nos passos seguintes entre `{{ }}`. As entradas ficam em `{{entrada.nome}}`, e o item da lista, em `{{item.campo}}`.
- Comparações em `op`: `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `contains`, `exists`, `empty`, `notEmpty`.
- Até 15 passos e uma escrita só, que precisa ser o último passo.
- `ai_apis_composites_test` simula por padrão. Com `real: true`, chama o sistema de verdade; a que grava pede também `confirmWrite: true`, depois do ok da pessoa.

A composta liga no agente como uma chamada: `tools.api.<id>.<chave>.enabled`. Ligue a composta e deixe desligadas as chamadas que só ela usa.

## Mudar uma API em uso

- **Vale na hora**, para todos os agentes que usam, sem publicar. Veja quais são em `ai_apis_get` e confirme com a pessoa.
- Trocar o endereço para outro servidor pede a chave de novo: a pessoa preenche na tela.
- Para tirar uma chamada de uso sem apagar, mande `enabled: false`. Excluir fica na tela.
