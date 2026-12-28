# O que perguntar antes de montar

Leia na etapa de descobrir. Escolha só as perguntas que mudam o resultado; o resto você sugere no plano.

## Sumário

- [Como perguntar](#como-perguntar)
- [Vale para todas](#vale-para-todas)
- [Boas-vindas e triagem](#boas-vindas-e-triagem)
- [Fora do horário](#fora-do-horário)
- [Lead do site ou de outro sistema](#lead-do-site-ou-de-outro-sistema)
- [Follow-up e lembrete](#follow-up-e-lembrete)
- [Pesquisa de satisfação](#pesquisa-de-satisfação)
- [Integração com outro sistema](#integração-com-outro-sistema)
- [Passar para um agente de IA](#passar-para-um-agente-de-ia)
- [Rotina agendada](#rotina-agendada)
- [Comentários do Instagram](#comentários-do-instagram)
- [Quando a pessoa já tem um fluxo desenhado](#quando-a-pessoa-já-tem-um-fluxo-desenhado)

## Como perguntar

- **No máximo cinco por vez**, das que mais mudam o fluxo para as que menos mudam. Uma segunda rodada, se precisar, vem depois das respostas.
- **Cada pergunta leva uma sugestão.** "Se o contato não responder em 1 hora, encerro como Sem retorno. Pode ser?" é mais fácil de responder do que "o que fazer no timeout?".
- **Consulte antes de perguntar.** Se só existe uma conexão do WhatsApp, não pergunte qual: diga qual vai usar.
- **Fale como a empresa fala.** Fila, atendente, etapa. Deixe `onError`, `payload` e JSON para você.
- Se a pessoa não souber, escolha o mais simples, diga o que escolheu e siga. É um rascunho.

Exemplo de rodada:

> Para montar a triagem, preciso de quatro respostas:
> 1. Os assuntos seriam **Comprar**, **Suporte** e **Outro assunto**. Falta algum?
> 2. Comprar vai para a fila **Vendas**, e Suporte, para **Suporte técnico**. Certo?
> 3. Se o contato não responder em **1 hora**, encerro como **Sem retorno**. Pode ser?
> 4. Vale só para o **WhatsApp Comercial** ou também para o Instagram?

## Vale para todas

| Pergunta | Sugestão, se a pessoa não souber | Onde você descobre |
| --- | --- | --- |
| O que deve ter acontecido no final? | A conversa na fila certa, com o assunto anotado | |
| Em qual número ou conta? | A principal | `channels_list` |
| Para onde vai cada caminho? | A fila com o nome mais próximo | `queues_list` |
| E se o contato não responder? | Esperar 1 hora e encerrar com uma qualificação | `wrapups_list` |
| E se algo falhar? | Anotação na conversa e fila geral | `queues_list` |
| Já existe algo parecido no ar? | | `automations_list_flows` com `status: "all"` |
| Um agente de IA atende nessa conexão? | | `ai_agents_list` |

## Boas-vindas e triagem

- Quais assuntos, em ordem de importância? (Até 3 cabem em botões; até 10, em lista.)
- O que a equipe precisa saber ao receber: nome, número do pedido, cidade? Pergunte só o que alguém vai usar.
- Cliente que já tem alguém da equipe com ele passa pelo menu ou vai direto?
- Fora do horário, o menu aparece igual? (Sugestão: avisa que está fechado e deixa na fila.)
- Cria card no CRM? Em qual painel e etapa? (`crm_boards_list`)

## Fora do horário

- Qual horário cadastrado vale? (`work_schedules_list`)
- O contato pode deixar mensagem? A conversa fica na fila até abrir ou é encerrada? (Sugestão: fica na fila.)
- O aviso diz quando a equipe volta? Escreva o horário na mensagem só se ele for fixo.

## Lead do site ou de outro sistema

- Qual sistema envia, e ele consegue **assinar** o pedido? (Veja [gatilhos.md](gatilhos.md#webhook). Se não consegue, o gatilho é criado na tela.)
- Peça um exemplo real dos dados enviados.
- Qual campo identifica o envio, para não duplicar?
- O lead vira card? Em qual painel e etapa, com qual responsável?
- Alguém é avisado? Por qual canal?
- O contato recebe mensagem? No WhatsApp oficial, isso exige um modelo aprovado, porque ele ainda não escreveu.

## Follow-up e lembrete

- O que dispara: a etapa do card, uma tag, a falta de resposta, um dia combinado com o cliente?
- O dia muda de um cliente para o outro, e alguém o marca no CRM? (Sugestão: o gatilho Iniciado por uma tarefa. Veja [gatilhos.md](gatilhos.md#iniciado-por-uma-tarefa-do-crm).)
- Depois de quanto tempo?
- O que cancela o lembrete? (Sugestão: o card saiu da etapa, ou o contato respondeu.)
- O contato recebe mensagem ou é a equipe que é avisada? (No WhatsApp oficial, depois de 24 horas sem mensagem do contato, só com modelo aprovado.)
- O que ele pode responder, e para onde vai cada resposta? (Sugestão: opções para tocar. No WhatsApp oficial, um modelo com botões.)
- E se o contato já estiver conversando com alguém da equipe? (Sugestão: não mandar nada e deixar uma anotação na conversa.)
- Quantas vezes, no máximo? (Sugestão: uma ou duas.)

## Pesquisa de satisfação

- Depois de quais qualificações? (Sugestão: só as de atendimento concluído. Não pergunte a quem desistiu.) (`wrapups_list`)
- Quanto tempo o contato tem para responder? (Sugestão: 1 hora.)
- Nota baixa avisa alguém? Quem?

## Integração com outro sistema

- Qual o endereço, o método e os campos? Peça a documentação ou um exemplo de pedido e de resposta.
- Precisa de chave? A pessoa preenche na tela: **não peça a chave na conversa**.
- O que dizer ao contato quando o sistema estiver fora do ar? (Sugestão: "não consegui consultar agora, vou passar para a equipe".)
- O sistema só consulta, ou também grava? Gravação pede mais cuidado no teste.

## Passar para um agente de IA

- Qual agente? Está publicado e aceita conversas de automação? (`ai_agents_list`)
- O que ele já deve saber ao assumir? (O assunto escolhido, a origem do contato.)
- Se ele não puder assumir, qual fila recebe?
- O agente já atende direto nessa conexão? A automação vem primeiro, e ele entra quando ela deixa a conversa sem ninguém cuidando. Se ele só deve atender quando a automação passar, desligue o atendimento direto no agente.

## Rotina agendada

- Que dias e horas, e em qual fuso?
- Quem é afetado, e quantos? (Cada busca traz até 20 resultados.)
- É mensagem para muitos contatos? Uma campanha serve melhor.

## Comentários do Instagram

- Vale para todos os posts ou para alguns?
- Responde a todo comentário ou só aos que têm certas palavras?
- A resposta é pública, no privado ou nas duas? (Sugestão: pública curta, com o detalhe no privado.)

## Quando a pessoa já tem um fluxo desenhado

Desenho, planilha ou texto: leia, transforme no plano em português e aponte o que falta antes de montar. Quase sempre falta a mesma coisa: o que acontece quando o contato não responde, quando responde outra coisa e quando um passo falha.
