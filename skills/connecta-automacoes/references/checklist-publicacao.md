# Checklist de publicação

Leia antes de publicar e ao fazer o teste de ponta a ponta. Publicar põe a automação para falar com clientes: cada item aqui evita um problema que alguém já teve.

## Sumário

- [Antes de publicar](#antes-de-publicar)
- [Teste de ponta a ponta](#teste-de-ponta-a-ponta)
- [Publicar](#publicar)
- [Depois](#depois)
- [Se der errado](#se-der-errado)

## Antes de publicar

**O fluxo**

- [ ] `problems` está vazio.
- [ ] Todo passo tem para onde ir, menos os últimos de cada caminho.
- [ ] Todo menu tem uma saída para cada opção, `onTimeout` e `onError`.
- [ ] Toda pergunta tem prazo (em minutos) e `onTimeout`.
- [ ] Num fluxo com contato esperando, todo passo que pode falhar tem `onError`.
- [ ] A falha termina com uma anotação e uma fila que alguém olha.
- [ ] Nenhum caminho volta para trás sem limite.
- [ ] Depois de cada busca, o fluxo confere se a lista veio vazia.
- [ ] Um contato que já está em atendimento não é tirado de quem atende.

**Os textos**

- [ ] Sem erro de português, sem `{{variável}}` que não existe naquele gatilho.
- [ ] A frase funciona quando o nome do contato está vazio.
- [ ] Os prazos prometidos ("respondemos em 1 hora") são verdade.

**Os cadastros**

- [ ] Nenhum id de exemplo sobrou, e o que vem de variável está escrito como o passo lê ([formato.md](formato.md#ids)).
- [ ] As filas têm gente, e no horário certo.
- [ ] Se um passo ou um gatilho cita alguém da equipe, o nome ao lado do id é o de quem deveria ser.
- [ ] Todo passo Template (WhatsApp) está com o modelo escolhido (`templateName`).
- [ ] As chaves dos serviços externos foram preenchidas na tela: lendo de novo, o cabeçalho vem como `{ "$secret": "set" }`.

**O que já está no ar**

- [ ] Nenhuma outra automação publicada tem o mesmo gatilho na mesma conexão: `automations_list_flows` traz os gatilhos.
- [ ] Se um agente de IA atende direto na mesma conexão (`ai_agents_list`), a pessoa sabe que a automação vem primeiro. Com o gatilho Mensagem recebida, os dois respondem: filtre por `ticketStatuses` ou por fila.

## Teste de ponta a ponta

O teste do rascunho não mostra a conversa inteira. Para vê-la, a automação precisa estar no ar, então limite quem entra nela:

1. **Limite o alcance.** O melhor é uma conexão só de testes, em `channelIds`. Sem uma, ponha uma Condição no começo: contato com a tag **Teste** segue o fluxo novo; os outros vão para a fila de sempre, pelo `else`.
2. **Confira que os outros contatos continuam atendidos** do jeito de hoje. Este é o ponto que mais dá problema.
3. **Publique com o ok da pessoa**, com um `versionLabel` como "Teste interno".
4. **Peça à pessoa que escreva** pelo celular dela, para o número da empresa. Combine os caminhos:
   - escolher cada opção do menu;
   - escrever outra coisa em vez de tocar no botão;
   - não responder, para ver o prazo. Baixe o `timeout` para 2 minutos só no teste, e lembre de voltar.
   Se quem inicia é uma tarefa do CRM, ninguém precisa escrever: crie uma tarefa para dali a dois minutos com o contato de alguém da equipe (`activities_create`). Ela só roda para quem a tarefa escolhe, e o limite de alcance dos passos 1 e 2 não é preciso.
5. **Leia as execuções** com `automation_executions_list` e `automation_executions_log`. Confira também o que ficou no Connecta DESK: a fila, a tag, o card.
6. **Tire o limite**, volte os prazos, confira e publique de novo.

Se a mudança for pequena (um texto, uma fila), o teste do rascunho e uma conferência bastam. Diga à pessoa o que não foi testado.

## Publicar

Mostre antes de pedir o ok:

> Vou publicar **Boas-vindas e triagem**.
> - **Começa** quando um contato abre conversa no WhatsApp Comercial.
> - **O contato recebe** um menu com três opções.
> - **Quem não responde** em 1 hora é encerrado como Sem retorno.
> - **Serviços externos:** nenhum.
>
> Posso publicar?

- Use a `revision` da última leitura ou escrita.
- A resposta traz `egress`, os endereços externos que o fluxo chama. Se aparecer um que a pessoa não esperava, avise.
- A primeira publicação de uma automação conta no limite do plano. Republicar, não.
- Uma automação que chama outra: publique primeiro a que é chamada.

## Depois

- Nos primeiros contatos, veja se há execuções com `failed`, e se alguma ficou em `waiting` há mais tempo do que o prazo permite.
- Leia uma ou duas conversas inteiras com `messages_list`. O fluxo pode estar certo e o texto, confuso.
- Conte à pessoa: quantas rodaram, quantas falharam, o que você ajustaria.

## Se der errado

- **Texto ou caminho errado, sem gravidade:** corrija o rascunho e publique. Quem já está no meio termina na versão antiga.
- **Está atrapalhando clientes:** volte a versão anterior com `automation_builder_versions_list` e `automation_builder_restore_version`. Só as versões mais recentes ficam guardadas.
- **É a primeira versão, ou nenhuma serve:** tire do ar com `automation_builder_unpublish`. Diga à pessoa quantas conversas estão em andamento e o que acontece com elas: quem estava esperando a automação precisa ir para uma fila.
