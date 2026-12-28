# Sintomas, erros e limites

Leia quando uma automação não fizer o que devia, quando uma ferramenta recusar uma chamada ou antes de um fluxo grande.

## Sumário

- [Sintomas](#sintomas)
- [Achar a causa numa execução](#achar-a-causa-numa-execução)
- [Problemas do rascunho](#problemas-do-rascunho)
- [Avisos](#avisos)
- [Erros das ferramentas](#erros-das-ferramentas)
- [Limites](#limites)

## Sintomas

| A pessoa diz | Confira, nesta ordem |
| --- | --- |
| **"Não disparou"** | 1. Está publicada? Um rascunho com mudança não publicada roda a versão antiga. 2. O filtro do gatilho exclui este caso (conexão, fila, origem da conversa)? 3. Aparece em `automation_executions_list`? Se aparece, ela disparou e parou: veja "Parou no meio", abaixo. 4. Aparece como `stopped`, sem nenhum passo? O contato já estava em outra execução, e `contactExecutionGating` a impediu |
| **"A tarefa do CRM não iniciou a automação"** | Leia a tarefa com `activities_get`. `automation.error` diz o motivo: fora do ar ou sem o gatilho (`ERR_CRM_AUTOMATION_NOT_AVAILABLE`), o contato já estava nela (`ERR_CRM_AUTOMATION_ALREADY_RUNNING`), a conexão caiu (`ERR_CRM_AUTOMATION_CHANNEL_UNAVAILABLE`). Com `status: scheduled` e `retryAt`, ela ainda vai tentar. Com `success`, começou: siga pelo `executionId` |
| **"Parou no meio"** | A execução está `waiting`? Então espera a resposta do contato: falta prazo ou `onTimeout`. Está `waiting-timer`? É um passo de espera do próprio fluxo. Está `failed`? Veja o `failedStep`. Está `completed` antes da hora? Uma saída ficou sem ligação: `next` vazio, `else` ausente ou menu sem uma das opções |
| **"Respondeu em dobro"** | Duas automações publicadas com o mesmo gatilho na mesma conexão. Ou o gatilho é Mensagem recebida, que dispara a cada mensagem, também nas conversas da equipe e de um agente de IA |
| **"Fica repetindo a pergunta"** | Um caminho volta para trás sem limite, ou o gatilho dispara com o que a própria automação faz |
| **"Fala no meio do atendimento"** | Gatilho Mensagem recebida sem `ticketStatuses`. Limite a `["pending"]` ou troque por Conversa iniciada |
| **"O contato não recebeu"** | No WhatsApp oficial, passaram as 24 horas? A conexão está ativa (`channels_status`)? Na automação sem conversa, falta o passo Contexto com o contato e a conexão |
| **"Não transferiu"**, "a tag não entrou" | O id vem de uma variável? Cada passo a lê de um jeito: veja [formato.md](formato.md#ids) |
| **"Agiu no contato errado"** | Num gatilho do CRM, qual contato do card o Contexto usa ([gatilhos.md](gatilhos.md#os-dados-que-chegam))? Depois de uma busca, falta conferir se a lista veio vazia ([passos.md](passos.md#buscas)) |
| **"O texto saiu com um buraco"** ou com `{{...}}` | O dado não existe naquele gatilho, ou o nome da variável está diferente. Compare com `objectFields` |
| **"A resposta certa foi para o caminho errado"** | A Condição compara com `Equal to`, que diferencia maiúsculas, ou uma saída mais geral vem antes da específica |
| **"Está uma bagunça na tela"** | Veja [disposicao.md](disposicao.md#arrumar-tudo-de-novo) |

## Achar a causa numa execução

1. `automation_executions_list` com a automação e, se souber, o período. Filtre pela situação em `status` (abaixo). `isTest` separa os testes.
2. Pegue a execução do contato que reclamou e leia `automation_executions_log`: uma linha por passo, na ordem em que rodaram.
3. O **último passo da lista** é onde ela parou. Compare com o fluxo (`automation_builder_get`): para onde aquele passo devia ir?
4. **Um passo com `handled: true` falhou, e o fluxo seguiu pela saída de falha.** Por isso uma execução `completed` também pode ter falhado no meio: quem reclamou pode estar nela.
5. Num passo HTTP, veja o status e o trecho da resposta: 401 e 403 são a chave; 404, o endereço ou o número; 5xx, o serviço fora do ar. Se a requisição saiu mais de uma vez, `attempts` mostra cada tentativa.
6. Explique em português: "parou ao criar o card, porque a etapa Novos foi excluída". O código do erro vai entre parênteses, para o suporte.

| `status` | O que quer dizer |
| --- | --- |
| `completed` | Chegou ao fim |
| `failed` | Parou num passo que falhou, o `failedStep` |
| `timeout` | O contato não respondeu no prazo |
| `stopped` | Foi encerrada antes do fim, ou não começou porque o contato já estava em outra execução |
| `waiting` | Espera a resposta do contato ou a de uma ação |
| `waiting-timer` | Está numa espera de tempo |
| `running`, `resuming` | Está rodando, ou voltando de uma espera |

`automations_get_session` mostra onde uma execução em andamento está, e `automations_finish_session` encerra uma presa. Encerrar para o fluxo daquele contato: confirme antes.

## Problemas do rascunho

Vêm em `problems`, com `stepId`, `field`, `code` e `message`. A mensagem já diz o que corrigir. Os mais comuns:

| Código | O que é | Corrija |
| --- | --- | --- |
| `ERR_REQUIRED_FIELD` | Falta um campo obrigatório | Leia o detalhe do tipo e preencha |
| `ERR_UNKNOWN_FIELD`, `ERR_INVALID_OPTION` | O campo não existe ali, ou o valor não é aceito | Confira o nome no detalhe do tipo. `onError` numa Condição cai aqui |
| `ERR_LINK` | Uma ligação aponta para um passo que não existe, ou há `else` e `next` juntos | Confira os ids das saídas |
| `ERR_UNKNOWN_GROUP`, `ERR_EMPTY_GROUP`, `ERR_GROUP_SEQUENCE` | Grupo que não existe, vazio, ou com os passos fora de ordem | Veja [formato.md](formato.md#grupos) |
| `ERR_DESK_REF_NOT_FOUND` | A fila, a tag, a etapa ou outro cadastro não existe nesta empresa, ou alguém da equipe saiu dela | Liste de novo e escolha outro, ou tire o campo. Num filtro, não deixe a lista vazia: ela vale para todos |
| `ERR_DESK_REF_DELETED` | O cadastro é desta empresa, mas saiu de uso: foi excluído, o painel foi arquivado ou a pessoa está desativada | Pergunte o que usar no lugar. Dá para editar e testar, mas só publica depois da troca. A versão no ar continua rodando |
| `ERR_VARIABLE_FIELD`, `ERR_VARIABLE_NAME` | A variável está escrita de um jeito que o passo não lê | A mensagem traz o jeito certo. Veja [formato.md](formato.md#ids) |
| `ERR_TEMPLATE_CHOICE` | O modelo do WhatsApp foi trocado só pelo nome | Peça à pessoa que o escolha na tela, ou copie o passo que já o usa ([passos.md](passos.md#mensagens)) |
| `ERR_DESK_REF_INVALID` | O valor não é um id | Mande o id como texto. Se ele vem de uma variável, veja [formato.md](formato.md#ids) |
| `ERR_CREDENTIAL_NOT_FOUND` | A credencial não existe | `automation_builder_credentials_list` |
| `ERR_SECRET_NOT_SET` | `{ "$secret": "set" }` num campo que ainda não tem valor, ou depois de trocar o nome do cabeçalho ou o servidor do endereço | Tire o `value` e peça à pessoa que preencha na tela |
| `ERR_AUTOMATION_TARGET_NOT_PUBLISHED` | A automação de destino não está publicada | Publique o destino primeiro |
| `ERR_TRIGGER_NOT_EXCLUSIVE` | Pela API/MCP ou Iniciado por uma tarefa junto com outro gatilho | Deixe só ele, ou faça duas automações |
| `ERR_NAME_TAKEN` | Já existe uma automação com esse nome | Veja se não é a mesma antes de escolher outro |
| `ERR_VERSION_LABEL_TAKEN` | Já existe uma versão com esse nome | Escolha outro `versionLabel` |
| `ERR_IMPORT_FILE` | O arquivo importado não serve: é de um chatbot, de uma versão antiga ou tem um passo que não existe | A mensagem diz o lugar. Peça à pessoa que exporte de novo pela tela |
| `ERR_IMPORT_CHOICE` | A escolha não serve no lugar do que falta | Liste de novo e mostre à pessoa as opções desta conta |

Os problemas podem aparecer aos poucos. Corrija todos os que vieram, grave e leia a lista nova.

## Avisos

Vêm em `warnings`, na resposta da gravação que os criou. Não impedem publicar, mas o fluxo não faz o que parece:

| Código | O que acontece | Corrija |
| --- | --- | --- |
| `WARN_NO_START` | O gatilho não leva a nenhum passo | Mande em `start` o id do primeiro |
| `WARN_UNREACHABLE_STEP` | Nenhum caminho chega ao passo, e ele nunca roda | Ligue-o no `next`, numa saída ou no `onError` de outro, ou tire |
| `WARN_OPTION_WITHOUT_STEP` | Quem escolher aquela opção do menu fica sem resposta | Dê um `next` à opção |
| `WARN_TIMEOUT_NOT_SET` | O `onTimeout` nunca roda, porque falta o prazo | Preencha `options.timeout`, em minutos |
| `WARN_REPEATED_EXECUTIONS` | O gatilho é de mensagem e o fluxo espera resposta: cada resposta começa outra execução | Ligue `ignoreIfActiveInSameAutomation` ([gatilhos.md](gatilhos.md#não-atender-o-mesmo-contato-duas-vezes)) |
| `WARN_GATING_EMPTY` | A regra vale só para as automações escolhidas, e nenhuma foi | Preencha `automationIds`, ou use `scope: "any"` |
| `WARN_VARIABLE_IN_CODE` | A variável está entre aspas num código, e chega o id interno dela no lugar do valor | Tire as aspas ([formato.md](formato.md#variáveis)) |
| `WARN_LOSS_REASON_MISSING` | O passo marca o card como perdido sem o motivo, e vai falhar | Mande `lossReason` ([passos.md](passos.md#crm)) |
| `WARN_LINK_UNUSED`, `WARN_LINK_HIDDEN` | A ligação nunca roda, ou a tela não a mostra | A mensagem diz onde ela deve ficar |

Os de uma importação contam o que ficou diferente do arquivo.

## Erros das ferramentas

| Código | O que aconteceu | O que fazer |
| --- | --- | --- |
| `ERR_AUTOMATION_REVISION_CONFLICT` | Alguém mudou a automação depois da sua leitura | Leia de novo e refaça só a sua mudança. Não grave por cima |
| `ERR_AUTOMATION_INVALID` | O rascunho tem problemas | Corrija os `problems` e tente de novo |
| `ERR_AUTOMATION_INPUT_INVALID` | Um argumento ou uma entrada está fora do formato | Veja `details.fields` |
| `ERR_AUTOMATION_NOT_STARTABLE` | Não aceita `automations_start_flow` | Só as que têm o gatilho Pela API/MCP, publicadas |
| `ERR_CRM_AUTOMATION_NOT_ELIGIBLE` | Uma tarefa do CRM não pode iniciar esta automação | Só as que têm o gatilho Iniciado por uma tarefa, publicadas: `automations_list_flows` com `trigger: "crm-activity"` |
| `ERR_AUTOMATION_ALREADY_RUNNING` | O contato já está nela | Veja a execução em `details.executionId` antes de tentar de novo |
| `ERR_AUTOMATION_RATE_LIMITED` | Muitos pedidos ou testes | Espere `retryAfter` segundos |
| `ERR_AUTOMATION_QUOTA_REACHED` | A primeira publicação passaria do limite do plano | Avise a pessoa: tirar outra do ar ou rever o plano é decisão dela |
| `ERR_AUTOMATION_HAS_ACTIVE_SESSIONS` | Há conversas em andamento | Diga quantas (`details.activeSessions`) e pergunte |
| `ERR_AUTOMATION_EXECUTION_NOT_RETRYABLE` | Teste, chamada de agente e pesquisa não rodam de novo | Explique e siga por outro caminho |
| `ERR_AUTOMATION_NOT_FOUND` | O id não existe nesta empresa | Liste com `status: "all"` |
| `ERR_AUTOMATION_IMPORT_CHOICES_REQUIRED` | O arquivo usa algo que não existe nesta conta. Nada foi criado | Pergunte o que usar no lugar de cada item de `missing` e mande `choices` com o `importId` |
| `ERR_AUTOMATION_IMPORT_INCOMPLETE` | Ainda faltam pedaços do arquivo | Mande os que estão em `details.parts.missing` |
| `ERR_AUTOMATION_IMPORT_NOT_FOUND` | O envio venceu, 1 hora depois do último pedido, ou é de outro token | Mande o arquivo de novo, sem `importId` |
| `ERR_AUTOMATION_IMPORT_UNAVAILABLE` | Não deu para guardar o arquivo agora | Tente de novo em alguns instantes |
| `ERR_AUTOMATION_BUILDER_DISABLED`, `ERR_COMPANY_HAS_NO_FLOW_WORKSPACE` | O construtor não está disponível para esta empresa | A pessoa fala com o suporte |

Os erros gerais do MCP (permissão, limite por minuto, tempo esgotado) estão na skill connecta-mcp.

## Limites

| O quê | Limite |
| --- | --- |
| Passos por automação | 300 |
| Ligações | 600 |
| Variáveis | 200 |
| Passos por grupo | 50 (boa prática: 8) |
| Texto de uma mensagem | 4.096 caracteres. O WhatsApp oficial tem limites menores nos menus |
| Código num passo | 20 KB |
| Tamanho do fluxo | 256 KB |
| Arquivo importado | 320 KB do que a automação usa, em até 40 pedaços |
| Dados do teste (`payload`) | 64 KB |
| Testes | 10 por minuto, por automação |
| Nome da versão | 40 caracteres |
| Resultados de cada busca | 20 |

Um fluxo que chega perto desses números está grande demais para alguém manter. Passou de uns 40 passos, divida em duas automações com Enviar para outra automação.
