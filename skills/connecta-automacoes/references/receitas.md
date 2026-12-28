# Receitas: quando usar e o que adaptar

Cada receita é um fluxo completo, pronto para adaptar, na pasta `assets/receitas` desta skill. **Os ids, os textos e os endereços são inventados.** Troque todos pelos da empresa antes de criar.

## Sumário

- [Como usar](#como-usar)
- [Boas-vindas e triagem](#boas-vindas-e-triagem)
- [Fora do horário](#fora-do-horário)
- [Passar para um agente de IA](#passar-para-um-agente-de-ia)
- [Lead por webhook](#lead-por-webhook)
- [Retomar proposta parada](#retomar-proposta-parada)
- [Confirmar entrega](#confirmar-entrega)
- [Consultar pedido, para um agente](#consultar-pedido-para-um-agente)
- [Pesquisa de satisfação](#pesquisa-de-satisfação)

## Como usar

1. Leia o arquivo da receita mais parecida com o pedido.
2. Ache os ids da empresa e faça a troca. Um id de exemplo que sobrar é recusado, ou, pior, existe e é outra coisa.
3. Tire o que a pessoa não pediu e ponha o que falta. Uma receita é um ponto de partida, e não a resposta.
4. Mudou o número de grupos ou de passos? Sem `automation_builder_layout` na lista, refaça as posições com [disposicao.md](disposicao.md); com ela, o construtor decide o lugar dos grupos.
5. Mostre o plano, crie e confira os `problems`.

## Boas-vindas e triagem

[boas-vindas.json](../assets/receitas/boas-vindas.json): menu com três botões. Compra vira card e vai para vendas; suporte ganha uma tag; o resto vai para a fila geral.

- **Troque:** a conexão (`channelIds`), as filas, o painel e a etapa do card, as tags e a qualificação do silêncio.
- **O passo do menu é o do WhatsApp oficial.** Em outro canal, troque o passo: veja [formato.md](formato.md#menus-de-cada-canal).
- **Por que assim:** a falha e o silêncio têm um grupo próprio, usado por todos os caminhos. O card é criado antes da transferência, para a pessoa de vendas já encontrar tudo pronto.
- **Sem CRM?** Tire o passo `vendas_card` e ligue `vendas_resposta` direto na tag.
- **Mais de três assuntos:** troque os botões por uma lista.

## Fora do horário

[fora-do-horario.json](../assets/receitas/fora-do-horario.json): se está aberto, vai para a fila; se está fechado, avisa e também deixa na fila.

- **Troque:** o horário cadastrado (`scheduleTemplateId`, de `work_schedules_list`), a conexão e a fila.
- **Já existe uma automação de boas-vindas na mesma conexão?** Não crie outra: ponha a Condição de horário no começo daquela.
- O contato que escreve de madrugada fica na fila para a manhã seguinte. Se a empresa preferir encerrar, troque a última transferência por uma qualificação.

## Passar para um agente de IA

[passar-para-ia.json](../assets/receitas/passar-para-ia.json): a conversa começa e o agente assume. Se ele não puder, a equipe recebe com uma anotação.

- **Troque:** o agente (`agentId`, de `ai_agents_list`), a conexão e a fila da falha.
- O agente precisa estar publicado e aceitar conversas de automação.
- **Vale a pena uma automação só para isso?** Sim, quando há algo antes: um menu, uma condição de horário, uma pergunta. Se o agente deve atender desde a primeira mensagem, ligue o atendimento direto no próprio agente e dispense a automação.

## Lead por webhook

[lead-por-webhook.json](../assets/receitas/lead-por-webhook.json): o formulário do site vira contato, card e tag.

- **Troque:** os nomes dos campos (`{{object.nome}}`, `{{object.telefone}}`…) pelos que o sistema envia de verdade, o campo que identifica o envio, o painel, a etapa e a tag.
- **Não há `onError` de propósito.** Ninguém está esperando uma resposta: a execução fica como `failed` na lista, com o motivo, e pode ser rodada de novo depois do conserto.
- Leia [gatilhos.md](gatilhos.md#webhook) antes de prometer: o sistema precisa assinar o pedido.
- **Para também mandar mensagem:** acrescente o `channelId` no Contexto. No WhatsApp oficial, o primeiro contato exige um modelo aprovado.

## Retomar proposta parada

[retomar-proposta.json](../assets/receitas/retomar-proposta.json): o card entra na etapa, a automação espera dois dias e confere se ele ainda está lá. Só então marca uma tag.

- **Troque:** o painel, a etapa (nos **dois** lugares: gatilho e Condição), o prazo e a tag.
- **A empresa cria cards direto nessa etapa?** Junte o gatilho `card-created`, com o mesmo filtro: veja [gatilhos.md](gatilhos.md#mais-de-um-gatilho).
- **A Condição não tem `else` de propósito:** se o card andou, não há nada a fazer.
- **O Contexto do começo diz com qual contato do card a automação trabalha:** o principal.
- A tag avisa a equipe. Para mandar mensagem ao contato, ponha o `channelId` no Contexto, lembre das 24 horas do WhatsApp oficial e confira antes se ele já está em atendimento: veja [passos.md](passos.md#buscas).

## Confirmar entrega

[confirmar-entrega.json](../assets/receitas/confirmar-entrega.json): outro sistema, ou um assistente, pede; a automação avisa o contato, espera a resposta e anota.

- **Troque:** as entradas (`mcpInputs`), o texto, a fila e a tag.
- Dispare com `automations_start_flow`, o `contactId` e as `variables` (`pedido`, `previsao`). Se o contato tiver uma conversa, mande o `ticketId`.
- No WhatsApp oficial, o texto só sai se o contato escreveu nas últimas 24 horas.

## Consultar pedido, para um agente

[consultar-pedido.json](../assets/receitas/consultar-pedido.json): um agente de IA pergunta pelo pedido, a automação consulta o sistema e devolve a situação.

- **Troque:** o endereço, as entradas, as saídas e o caminho dos campos na resposta (`bodyPath`).
- **`aiDescription` é a parte mais importante:** diz ao agente quando usar. "Consulta um pedido" é pouco; diga em que situação e com qual dado.
- **`confere_numero` só deixa passar algarismos**, porque o número entra no endereço da consulta: sem isso, um texto como `../clientes/1` poderia chegar a outra rota do sistema. Os pedidos da empresa têm letras ou traço? Ajuste a expressão, mas não aceite `/` nem `.`.
- Se o sistema pede chave, acrescente o cabeçalho sem o valor e peça à pessoa que preencha na tela.
- Depois de publicar, ligue a ferramenta no agente: veja a skill connecta-agentes-de-ia.
- A empresa só quer uma consulta simples, sem outros passos? Uma API da conta, na mesma skill, resolve sem automação.

## Pesquisa de satisfação

[pesquisa-nps.json](../assets/receitas/pesquisa-nps.json): depois do encerramento, pergunta a nota, confere se é um número de 0 a 10 e registra. Resposta inválida ganha uma segunda chance.

- **Troque:** as qualificações que disparam (`wrapupIds`) e o texto.
- O prazo das perguntas (30 minutos cada) cabe no prazo total da pesquisa (`npsTimeoutMinutes`, 60).
- O passo que registra a nota fica sozinho e por último.
- Nota baixa pede ação? Uma Condição depois da resposta, antes do registro, pode marcar uma tag para a gestão.
