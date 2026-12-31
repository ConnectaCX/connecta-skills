# Antes e depois de publicar

Publicar põe o agente para falar com clientes de verdade. Passe por esta lista, resolva o que faltar e só então peça o ok.

## Antes

**Pendências**

- [ ] `ai_agents_check` com `issues` vazio, e cada item de `warnings` corrigido ou explicado à pessoa.

**Onde ele atende**

- [ ] As conexões e as filas são as que a pessoa pediu, conferidas pelo nome.
- [ ] Nenhum outro agente publicado atende a mesma conexão e fila.
- [ ] A pessoa sabe o que acontece com as automações que começam na mesma conexão: elas atendem primeiro, e a de gatilho Mensagem recebida responde junto se não tiver filtro.
- [ ] Fora do horário, está claro quem responde: ele, uma automação ou ninguém.

**O que ele sabe**

- [ ] As bases estão `ready`, e o conteúdo é o atual.
- [ ] Preço, prazo e política vêm da base ou de uma API, e não do texto das instruções.
- [ ] Está escrito o que ele faz quando não acha a resposta.

**O que ele faz**

- [ ] Só as ferramentas que o roteiro usa estão ligadas.
- [ ] Tudo o que as instruções mandam fazer está ligado.
- [ ] As que gravam ou apagam foram mostradas à pessoa, uma a uma, em palavras simples.

**Quando ele sai**

- [ ] "Quero falar com uma pessoa" transfere na hora, e o teste mostrou isso.
- [ ] Cada fila tem um `when` concreto, e há alguém nela para atender.
- [ ] Se ele passa a conversa para outro agente, o outro está publicado e recebe agora, e está claro qual assunto é de cada um.
- [ ] A fila do limite de respostas e a de quando os créditos acabam existem e têm gente.
- [ ] As qualificações para encerrar dizem quando usar cada uma.

**Privacidade**

- [ ] Ele se apresenta como assistente virtual.
- [ ] Não pede dado que não usa. Senha e número de cartão, nunca.
- [ ] Não há chave, senha, telefone de funcionário nem valor reservado nas instruções.

**Testes e custo**

- [ ] O roteiro de [testes.md](testes.md) passou, com a última versão do rascunho.
- [ ] A pessoa sabe quanto custa uma conversa: a média de `credits` por resposta, vezes as respostas de um atendimento comum, vezes os atendimentos do mês. O consumo aparece no Connecta DESK.

## A confirmação

Escreva de um jeito que a pessoa possa dizer não. Diga o que passa a acontecer, e não o nome da ferramenta:

> Posso publicar a **Lia**?
>
> - **Passa a responder** quem escrever no WhatsApp Comercial a partir de agora. Quem já está com a equipe continua com ela.
> - **Resolve sozinha** dúvidas de produto, troca e entrega.
> - **Transfere** para Vendas quem quiser comprar e para Geral quem pedir uma pessoa.
> - **Encerra** o atendimento quando a dúvida é resolvida.
> - **Custa** cerca de 0,9 crédito por atendimento, pelos testes.
>
> Se precisar parar, eu pauso na hora.

"Publica" num pedido antigo não vale como ok para uma versão que mudou depois. Mostre o que mudou e pergunte de novo.

## Começar pequeno

Quando a empresa nunca usou um agente, sugira um começo menor e deixe a pessoa escolher:

- uma conexão de menos movimento, ou uma fila só, em `channels.direct.queueIds`;
- só fora do expediente, em `channels.direct.workScheduleId`, quando hoje ninguém responde;
- só quando uma automação passar a conversa, com uma opção de menu "Tirar uma dúvida agora".

## Depois

| Quando | O que ver |
| --- | --- |
| Primeira hora | `ai_agents_sessions_list` com `failed: true`. Leia inteiras as duas primeiras conversas, com `messages_list` |
| Primeiro dia | Quantas foram resolvidas e quantas transferidas (`outcome`), para a equipe ou para outro agente (`transferredTo`). Leia três transferidas: dava para ele resolver? |
| Primeira semana | As perguntas que ele não soube responder viram fonte na base. O consumo de créditos bate com a estimativa? |

Ao mostrar conversas reais, resuma sem telefone, e-mail nem documento.

Você não acompanha sozinho depois que esta conversa termina. Diga isso, e combine quando a pessoa volta para olhar os números.

## Voltar atrás

Do mais leve ao mais forte:

1. **O rascunho piorou, e o que está no ar vai bem:** `ai_agents_discard_draft`. Nada muda para os clientes.
2. **A versão nova piorou:** `ai_agents_versions_list` mostra as versões. `ai_agents_restore_version` põe a boa no rascunho, e publicar põe no ar.
3. **Ele está causando problema agora:** `ai_agents_pause`. As conversas em andamento pedem `handOverLiveSessions: true`, que as passa para a equipe com um resumo.

Os três pedem o ok da pessoa. Num problema grave, sugira pausar primeiro e investigar depois.
