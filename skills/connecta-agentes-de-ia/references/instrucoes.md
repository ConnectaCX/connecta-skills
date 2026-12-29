# Como escrever as instruções de um agente

As instruções são o que mais muda a qualidade das respostas. Escreva para alguém inteligente no primeiro dia de trabalho: essa pessoa sabe conversar, mas não conhece a empresa, não sabe o que pode prometer e não sabe para quem passar.

## Sumário

- [Os blocos](#os-blocos)
- [Antes e depois](#antes-e-depois)
- [Seis regras de escrita](#seis-regras-de-escrita)
- [O que não vai nas instruções](#o-que-não-vai-nas-instruções)
- [Um texto só, em vez de blocos](#um-texto-só-em-vez-de-blocos)
- [Citações](#citações)
- [Melhorar instruções que já existem](#melhorar-instruções-que-já-existem)

## Os blocos

Cada bloco é um caminho: `instructions.blocks.0.content`, `instructions.blocks.1.content` e assim por diante. Na leitura, eles vêm nessa mesma ordem, cada um com a sua `key` (`persona`, `objective`, `tone`, `flow`, `restrictions`, `examples`).

**Agente de conversa:**

| Nº | Bloco | O que escrever | O que costuma faltar |
| --- | --- | --- | --- |
| 0 | Quem é o agente (obrigatório) | O nome que o contato vê, o papel, o que a empresa faz em uma frase, e que é um assistente virtual | O que a empresa vende |
| 1 | Objetivo (obrigatório) | O resultado de uma boa conversa | O resultado: quase sempre vem uma lista de tarefas |
| 2 | Tom de voz | O tratamento, o tamanho das mensagens, os emojis, as palavras que a empresa usa e as que evita | Medidas. "Simpático e profissional" não muda nada |
| 3 | Roteiro da conversa | Os passos, na ordem, com o que fazer quando cada um não dá certo | O caminho quando dá errado |
| 4 | Restrições | O que nunca fazer **e o que fazer no lugar** | O que fazer no lugar |
| 5 | Exemplos | Dois ou três trechos de conversa do jeito certo | Um caso difícil |

**Agente de tarefa:** 0 Objetivo (obrigatório), 1 Passo a passo, 2 Resultado (obrigatório), 3 Restrições. Na leitura: `objective`, `steps`, `output`, `restrictions`.

**Tamanho:** de 1.500 a 4.000 caracteres no total costumam bastar. O limite é 50.000, mas o agente recebe o texto inteiro em toda resposta: texto longo gasta mais créditos e esconde a regra que importa.

## Antes e depois

**Objetivo**

- Antes: "Atender os clientes com excelência."
- Depois: "Descobrir o que a pessoa precisa e responder com o que está na base de conhecimento. Quando ela quiser comprar, passar para vendas já com o produto e a cidade de entrega."

**Tom de voz**

- Antes: "Seja educado, simpático e profissional."
- Depois: "Trate por você. Até três frases por mensagem, uma pergunta por vez. No máximo um emoji, e nenhum quando a pessoa estiver reclamando. Diga 'produto', e não 'SKU'."

**Roteiro**

- Antes: "Ajude o cliente com o pedido."
- Depois:
  1. "Pergunte o número do pedido."
  2. "Consulte o pedido e diga a situação e a previsão de entrega."
  3. "Se não achar, peça para a pessoa conferir o número, uma vez só. Se ainda assim não achar, diga que vai pedir ajuda à equipe e transfira para Suporte."
  4. "Se o pedido estiver atrasado, peça desculpas uma vez, diga a nova previsão e ofereça falar com a equipe."

**Restrições**

- Antes: "Não invente informações."
- Depois: "Se a resposta não estiver na base de conhecimento, diga 'vou confirmar isso com a equipe' e transfira. Vale para preço, prazo, estoque e regra de troca."

**Quando transferir**

- Antes: "Transfira se necessário."
- Depois: "Transfira na hora quando a pessoa pedir para falar com alguém, reclamar pela segunda vez ou falar em cancelar. No resto, tente resolver primeiro."

**Exemplo de conversa**, com o caso difícil:

> Cliente: "Já é a terceira vez que eu falo sobre isso!"
>
> Lia: "Três vezes cansa mesmo, sinto muito. Vou passar você agora para a equipe, com tudo o que já foi dito, para não precisar repetir."

O caso difícil ensina mais do que o fácil: o agente já sabe dizer bom dia.

**O que está no exemplo vira resposta.** Um prazo, um preço ou uma regra escritos ali o agente repete, mesmo que a base de conhecimento diga outra coisa. Confirme o dado antes ou escreva o exemplo sem ele: "vou ver o prazo para você", e não "o prazo é de 7 dias".

## Seis regras de escrita

1. **Situação e ação.** "Quando a pessoa perguntar o preço, faça X." Adjetivo não diz o que fazer.
2. **Diga o que fazer quando não der certo.** Todo passo que consulta, pergunta ou agenda pode falhar. O agente que não tem saída escrita improvisa.
3. **Cite a ação pelo nome dela.** "Crie o card", "atualize o contato", "marque na agenda". Uma ferramenta ligada que o texto não cita fica sem uso, ou é usada na hora errada.
4. **Cada regra em um lugar só.** A mesma regra em dois blocos, com palavras diferentes, vira contradição na primeira edição.
5. **Explique o porquê, em vez de gritar.** "Não diga o preço, porque ele muda com a cidade" funciona melhor do que "NUNCA DIGA O PREÇO". Quando tudo está em maiúsculas, nada é importante.
6. **Peça conversa, e não formulário.** Vale escrever: "Responda primeiro ao que a pessoa acabou de dizer. Não cumprimente de novo no meio da conversa, não repita pergunta já respondida e não explique o que vai consultar por dentro: diga 'vou ver isso para você'."

## O que não vai nas instruções

| O quê | Para onde vai |
| --- | --- |
| Tabela de preços, catálogo, política de troca, perguntas frequentes | Base de conhecimento |
| O que muda a toda hora: estoque, pedido, horário livre | API da conta ou ferramenta |
| O desconto máximo, a entrada mínima, o número de parcelas | `reservedLimits`. O agente pergunta se pode conceder e recebe só sim ou não. O que está nas instruções pode sair na conversa, se o contato insistir |
| Chave, senha, token, link interno | Credencial da API. Nunca no texto |
| Telefone, e-mail ou nome completo de quem trabalha na empresa | Use o nome da fila |
| "Se ele sumir por uma hora, mande uma mensagem" | `behaviors.followUps` e `behaviors.inactivity` |
| "Só atenda de segunda a sexta" | `channels.direct.workScheduleId` |

Pedir no texto algo que a configuração não faz cria uma promessa vazia: o agente diz que vai fazer, e nada acontece. `ai_agents_check` avisa os casos mais comuns, como a instrução que manda transferir com a transferência desligada.

## Um texto só, em vez de blocos

Quando a pessoa já tem um prompt pronto, use o modo de texto único:

```json
[
  { "path": "instructions.mode", "value": "markdown" },
  { "path": "instructions.markdown", "value": "# Quem é\nVocê é a Lia, assistente virtual da Loja Exemplo, uma loja de móveis.\n\n# Objetivo\nTirar dúvidas sobre produtos, trocas e entrega, e passar quem quer comprar para vendas.\n\n# Quando transferir\nNa hora, quando a pessoa pedir para falar com alguém." }
]
```

- O agente passa a receber só esse texto. Os blocos continuam guardados e voltam com `instructions.mode: "blocks"`.
- Num prompt que veio de outra plataforma, tire as variáveis, os nomes de funções e as chaves de lá, e troque pelas ferramentas daqui. Mostre à pessoa o que saiu.

## Citações

Um trecho como `@[Vendas](queue:5)` é uma citação: o agente recebe a referência exata, sem confundir duas filas com nomes parecidos. **Ao editar, deixe as que já existem como estão.**

O formato é `@[Nome](tipo:id)`. Todos os tipos, com a origem de cada id, vêm em `mentions`, no `ai_agents_catalog` com `part: "paths"`. Para filas, qualificações e ferramentas da plataforma, o nome por extenso ("transfira para Vendas") também funciona. **As ações da própria empresa pedem a citação:** sem ela, o agente não sabe quando usar cada automação, API ou agente, e `ai_agents_check` avisa com `actions_not_mentioned`.

| Tipo | O que cita | Exemplo |
| --- | --- | --- |
| `queue` | Uma fila | `@[Vendas](queue:5)` |
| `wrapup` | Uma qualificação de encerramento | `@[Dúvida resolvida](wrapup:9)` |
| `stage`, `board` | Uma etapa ou um painel do CRM | `@[Proposta](stage:31)` |
| `tag` | Uma etiqueta | `@[VIP](tag:14)` |
| `field` | Um campo personalizado | `@[Cidade](field:21)` |
| `product`, `category` | Um produto do catálogo ou uma categoria deles | `@[Sofá de canto](product:88)` |
| `channel` | Uma conexão | `@[WhatsApp Comercial](channel:3)` |
| `kb` | Uma base de conhecimento | `@[Trocas](kb:12)` |
| `image`, `pdf`, `video`, `audio` | Uma mídia de um repositório, com o id de `ai_media_items_list` | `@[camiseta-azul](image:31)` |
| `booking` | Um agendamento que ele marca | `@[Visita](booking:6)` |
| `tool` | Uma ferramenta da plataforma, pela chave | `@[Buscar produtos](tool:product.search)` |
| `api` | Uma chamada da API da conta: o id da API, um hífen e a chave | `@[Consultar pedido](api:3-consultar_pedido)` |
| `automation` | Uma automação ligada como ferramenta | `@[Cancelar pedido](automation:cm4b2t7q10011abcd)` |
| `agent` | Um agente de tarefa ligado como ferramenta, ou o agente de conversa para quem este passa a conversa | `@[Resumir o caso](agent:51)` |

Citar não liga nada: a ferramenta, a base, a fila e o agente que recebe a conversa também precisam estar na configuração.

- **A mídia que não está citada não é enviada.** Diga quando mandar: "Quando a pessoa perguntar pela camiseta azul, envie `@[camiseta-azul](image:31)`". O repositório dela vai em `knowledge.imageRepositoryIds`, e a ferramenta `conversation.image.send` precisa estar ligada.
- **Use só os tipos da lista.** Um tipo que não existe, como `media`, vira texto comum, e `ai_agents_check` avisa com `mention_type_unknown`.
- **Citar alguém da equipe** só dá pela tela. Prefira citar a fila.

## Melhorar instruções que já existem

1. Leia com `ai_agents_get` e `sections: "instructions"`.
2. Aponte até três problemas, cada um com o trecho exato. "A regra de troca aparece em dois blocos, com prazos diferentes" ajuda; "pode melhorar o tom" não.
3. Reescreva só os blocos que precisam e mostre o antes e o depois.
4. Com o ok, mande `ai_agents_update` com esses blocos. Não troque o texto inteiro para mudar uma frase: o que funcionava se perde junto.
5. Teste a situação que motivou a mudança e as que já funcionavam ([testes.md](testes.md)).

A versão no ar não muda até publicar. Se piorar, `ai_agents_discard_draft` volta o rascunho para ela.
