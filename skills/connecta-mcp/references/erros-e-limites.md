# Erros e limites

Leia quando uma ferramenta falhar, antes de um trabalho com muitas chamadas ou quando a resposta vier cortada.

## Sumário

- [Como o erro chega](#como-o-erro-chega)
- [Erros das ferramentas](#erros-das-ferramentas)
- [Erros da conexão](#erros-da-conexão)
- [Limites](#limites)
- [Respostas que chegam depois](#respostas-que-chegam-depois)
- [Trabalho em lote](#trabalho-em-lote)

## Como o erro chega

A resposta vem com `isError: true` e o erro com `code`, `message` e, às vezes, `details` (os campos recusados, por exemplo). Decida pelo `code`: o texto da mensagem pode mudar.

```json
{
  "error": {
    "code": "ERR_API_FORBIDDEN_SCOPE",
    "message": "O token não tem permissão de POST no módulo \"contacts\".",
    "status": 403
  }
}
```

## Erros das ferramentas

| Código | O que aconteceu | O que fazer |
| --- | --- | --- |
| `ERR_MCP_TOOL_UNAVAILABLE` | A ferramenta não existe ou não está no token | Diga qual falta. Quem administra Integrações pode incluir e a pessoa reconecta |
| `ERR_API_FORBIDDEN_SCOPE` | O token não tem a permissão | Igual ao de cima. A mensagem diz o módulo |
| `ERR_MCP_INVALID_ARGUMENTS` | Um argumento não bate com o schema | Veja `fields`: diz o campo e o que se esperava |
| `ERR_API_VALIDATION` | Falta um campo ou um valor não é aceito | Corrija o campo da mensagem |
| `ERR_API_INVALID_REFERENCE` | Um dos ids enviados não existe nesta empresa | Liste de novo e use o id certo |
| `ERR_API_NOT_FOUND` | O registro não existe nesta empresa | Confira o id. Pode ter sido excluído |
| `ERR_API_CURSOR_INVALID` | O `cursor` não é o `meta.nextCursor` da página anterior desta lista | Recomece a leitura sem ele |
| `ERR_API_CONFLICT`, `ERR_DUPLICATED_CONTACT` | Já existe | Mostre o que existe e pergunte se é para atualizar |
| `ERR_API_IDEMPOTENCY_KEY_REUSED` | A mesma chave com outros argumentos | Operação nova pede chave nova |
| `ERR_API_IDEMPOTENCY_IN_PROGRESS` | A primeira ainda está rodando | Espere e consulte o resultado |
| `ERR_MCP_OUTPUT_TOO_LARGE` | A resposta passou do tamanho | Peça só uma das partes de `details.parts` |
| `ERR_MCP_TIMEOUT` | Passou do tempo | Pode ter terminado: confira antes de repetir |
| `ERR_MCP_FILE_UNAVAILABLE` | A `file_url` não abre | Precisa ser HTTPS, pública e sem redirecionamento |
| `ERR_MCP_FILE_TOO_LARGE` | Arquivo acima de 16 MB | Peça um menor |
| `ERR_MCP_BUSY` | Muitos arquivos ao mesmo tempo | Espere alguns segundos |
| `ERR_MCP_TOKEN_HIGH_RISK_LIMIT`, `ERR_MCP_HIGH_RISK_LIMIT` | Limite por hora das ações de risco alto, do token ou da empresa | Pare. `retryAfterSeconds` diz quando volta. Não troque de caminho para fugir do limite |
| `ERR_MCP_RATE_LIMIT_UNAVAILABLE` | Não deu para conferir o limite | Tente em alguns instantes |
| `ERR_API_RATE_LIMIT` | Limite por minuto da empresa | Espere o prazo e agrupe as consultas |
| `ERR_CRM_NOT_ENABLED` | A empresa não tem o CRM no plano | Avise a pessoa |
| `ERR_CRM_AUTOMATION_NOT_ELIGIBLE` | Uma atividade do CRM não pode iniciar esta automação | Só serve a publicada com o gatilho Iniciado por uma tarefa: `automations_list_flows` com `trigger: "crm-activity"` |
| `ERR_FLOW_UNAVAILABLE` | O serviço das automações não respondeu | Nada foi gravado. Tente em alguns instantes |
| `ERR_CRM_BOOKING_SLOT_TAKEN` | O horário não está livre | Consulte `bookings_availability` de novo e ofereça outro |
| `ERR_CRM_BOOKING_PAST_TIME` | O horário já passou | Consulte os próximos |
| `ERR_CRM_BOOKING_MISSING_ANSWERS` | Falta o que o tipo pede, e o cadastro do contato não tem | Veja `details.fields`, pergunte e mande em `answers` |
| `ERR_CRM_BOOKING_LIMIT_REACHED` | O contato já tem 20 agendamentos em aberto | Avise a pessoa. Outro horário também seria recusado |
| `ERR_CRM_BOOKING_CALENDAR_UNAVAILABLE` | O Google Agenda de quem atende não está em dia | Nada foi marcado. Tente em alguns instantes. Se continuar, quem atende reconecta a conta na tela, em Calendário |
| `ERR_CRM_ACTIVITY_TYPE_NOT_BOOKABLE` | O tipo não é agendável | Use um que traga `booking` ou, com o ok da pessoa, ligue o agendamento com `activity_types_update` |
| `ERR_CRM_ACTIVITY_TYPE_BOOKING_INVALID` | Um campo do agendamento está fora do limite, ou a pessoa pedida não atende o tipo | `details.field` diz qual, e a mensagem, o que ele aceita |
| `ERR_CRM_ACTIVITY_TYPE_ALREADY_EXISTS` | Já existe um tipo com esse nome | Use o que existe, ou pergunte outro nome |
| `ERR_CRM_ACTIVITY_TYPE_USED_BY_AGENTS` | Agentes de IA marcam o tipo, e ele não deixa de ser agendável | Tire antes o tipo de cada agente (skill connecta-agentes-de-ia), com o ok da pessoa |
| `ERR_DASHBOARD_MONITOR_NOT_ENABLED` | O Monitoramento não está no plano | Use `tickets_list` |
| `ERR_MCP_INTERNAL`, `ERR_API_INTERNAL` | Falha inesperada | Tente uma vez mais. Se continuar, a pessoa fala com o suporte |

Os erros de automação estão na skill connecta-automacoes, e os de agente, na connecta-agentes-de-ia. A lista completa: https://docs.connectadesk.com/essentials/erros

## Erros da conexão

Chegam antes de qualquer ferramenta rodar. Veja [conectar.md](conectar.md).

| Status | Quando |
| --- | --- |
| `401` | Token ausente, errado, desativado, expirado ou revogado |
| `403` | MCP desligado, plano sem a API ou token da aba API |
| `413` | Pedido acima de 1 MB |
| `429` | Limite por minuto |

## Limites

| O quê | Limite |
| --- | --- |
| Chamadas | 120 por minuto, por padrão, para cada token e para a empresa inteira, somando as outras integrações |
| Ações de risco alto | Um limite por hora, por token e por empresa. O erro diz quando volta |
| Tempo de cada ferramenta | 25 segundos. No teste e na importação de uma automação, 35. No envio de um arquivo ao repositório de mídia e em `bookings_create`, 55 |
| Tamanho da resposta | 100 KB na maioria. A lista maior volta cortada, com `truncated: true`: leia de novo do mesmo ponto, com menos itens, como diz a `truncatedNote` |
| Itens por página | Até 100 (`perPage`) na maioria |
| Arquivo | 16 MB, por URL HTTPS pública |
| Exportações ao mesmo tempo | 5 por empresa |
| `idempotency_key` | Até 200 caracteres. Vale por 24 horas |

O limite por minuto é dividido com as outras integrações da empresa: gastar tudo num laço atrapalha os sistemas dela.

## Respostas que chegam depois

Algumas ferramentas só começam o trabalho. Guarde o identificador e consulte sem pressa: espere alguns segundos entre uma consulta e outra, aumentando aos poucos.

| Você pediu | Volta | Consulte com |
| --- | --- | --- |
| Mensagem, arquivo ou modelo | `jobId` | `messages_list`, para ver a mensagem na conversa |
| Exportação | `id` | `reports_get_export`, até `finished` |
| Automação para um contato | `executionId` | `automations_get_session` |
| Automação agendada numa atividade do CRM | a atividade | `activities_get`, depois da hora marcada: `automation.status` |
| Teste de automação que demora | `executionId` | `automation_executions_log` |
| Teste de agente de IA | `requestId` | `ai_agents_test_get` |

Enquanto não terminar, diga "em andamento". Não prometa um horário.

## Trabalho em lote

1. Conte antes: quantos registros, quantas chamadas, quanto tempo. Com 120 chamadas por minuto, 500 contatos levam alguns minutos.
2. Mostre o total, uma amostra e o critério. Espere a confirmação.
3. Faça o primeiro, confira o resultado e só então siga.
4. Use uma `idempotency_key` por registro, para poder retomar.
5. Se uma falha se repetir, pare. Conte quantos deram certo, quantos falharam e por quê, e pergunte se continua.

Para enviar a muitos contatos, use campanha em vez de um laço de mensagens.
