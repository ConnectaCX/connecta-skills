# Skills do Connecta DESK

Skills são instruções que o seu assistente de IA lê na hora de trabalhar. As daqui ensinam o Claude, o Codex, o Cursor, o Gemini CLI e outros programas a usar bem o [MCP do Connecta DESK](https://docs.connectadesk.com/mcp/visao-geral).

O MCP dá as ferramentas. As skills trazem o jeito de usar: o que perguntar antes, em que ordem fazer, o que confirmar com você e o que conferir no fim.

## As skills

| Skill | O que o assistente passa a fazer bem |
| --- | --- |
| [connecta-mcp](skills/connecta-mcp/SKILL.md) | O dia a dia: achar contatos e conversas, responder, transferir, encerrar, mover cards do CRM, enviar modelos do WhatsApp e ler os indicadores, sem escrever para a pessoa errada nem repetir um envio. |
| [connecta-automacoes](skills/connecta-automacoes/SKILL.md) | Montar, editar, testar e publicar automações, com as perguntas certas no começo, os grupos organizados na tela e a conferência antes de ir ao ar. |
| [connecta-agentes-de-ia](skills/connecta-agentes-de-ia/SKILL.md) | Criar e ajustar agentes de IA que conversam com clientes ou executam tarefas em segundo plano: as instruções, a base de conhecimento, as ferramentas, os limites, o teste e a publicação. |

O assistente escolhe a skill pelo assunto do pedido. Instale as três: uma indica a outra.

## Antes de instalar

1. **O MCP ligado na sua conta.** Quem administra Integrações ativa e gera o token: [Ativar o MCP](https://docs.connectadesk.com/mcp/ativar). O plano precisa incluir a API pública.
2. **O seu programa conectado ao MCP.** Há um passo a passo para cada um, como o do [Claude Code](https://docs.connectadesk.com/mcp/conectar/claude-code), o do [Claude Desktop](https://docs.connectadesk.com/mcp/conectar/claude-desktop) e o do [Codex](https://docs.connectadesk.com/mcp/conectar/codex).

As skills não conectam nada sozinhas e não trazem token.

## Instalar

### Claude Code

```text
/plugin marketplace add ConnectaCX/connecta-skills
/plugin install connecta-skills@connecta
```

As três skills chegam juntas. Para atualizar depois:

```bash
claude plugin marketplace update connecta
claude plugin update connecta-skills@connecta
```

### Codex, Cursor, Gemini CLI e outros

Com o [Node.js](https://nodejs.org) instalado:

```bash
npx skills add ConnectaCX/connecta-skills --skill '*' -g -a codex -y
```

Troque `codex` pelo seu programa: `cursor`, `gemini-cli` ou `claude-code`. Sem o `-g`, as skills valem só para o projeto da pasta atual.

### Claude no computador e no navegador

1. Em **Settings → Capabilities**, ligue **Code execution and file creation** (em algumas contas, **Create and edit files**). Nos planos Team e Enterprise, quem administra a organização libera em **Organization settings → Plugins & skills**.
2. Baixe os arquivos `.zip` da [última versão](https://github.com/ConnectaCX/connecta-skills/releases/latest), um por skill.
3. Em **Plugins**, clique em **Add → Upload plugin** e envie um arquivo de cada vez. Se o seu menu ainda mostrar **Customize**, o caminho é **Skills → + → Create skill → Upload a skill**.

As telas do Claude mudam de vez em quando. O passo a passo atual está na [ajuda da Anthropic](https://support.claude.com/en/articles/12512180).

### À mão

Copie as pastas de dentro de `skills/` para a pasta de skills do seu programa:

| Programa | Para todos os projetos | Só para um projeto |
| --- | --- | --- |
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| Codex, Cursor e Gemini CLI | `~/.agents/skills/` | `.agents/skills/` |

Depois de instalar, abra uma conversa nova.

## Experimente

Comece por um pedido que só lê:

> Quem está esperando há mais tempo na fila Suporte?

Depois, peça trabalhos maiores:

> Monta uma automação que recebe quem chama no WhatsApp, pergunta se é venda ou suporte e manda para a fila certa. Deixa em rascunho para eu ver.

> Cria um agente de IA que tira dúvidas com a nossa base de conhecimento e passa para uma pessoa quando não souber.

> O agente respondeu errado sobre o prazo de troca. Descobre por quê e me diz o que mudar.

Você não precisa citar a skill. Se quiser garantir, diga o nome dela no pedido: "use a connecta-automacoes".

## Segurança

- **As skills não dão acesso novo.** O que o assistente pode fazer depende só do token do MCP, e o servidor confere cada ação. Gere um token para cada pessoa ou programa e marque só as ferramentas que ele vai usar.
- **Aqui só há texto e exemplos.** As skills não executam programa nenhum, e todos os nomes, telefones e endereços dos exemplos são inventados.
- **Nunca cole o token numa conversa.** Ele fica na configuração do programa. Se vazar, rotacione em **Integrações → MCP**.
- **Leia antes de aprovar.** As skills pedem que o assistente confirme com você antes de publicar, excluir, enviar campanha ou mudar muita coisa de uma vez. Um assistente de IA ainda pode errar, e as ações valem na conta de verdade.
- **Comece pelo rascunho.** Automações e agentes de IA nascem sem atender ninguém. Teste, confira e só então publique.

## Ferramentas que faltam

Os textos citam ferramentas que podem não estar no seu token ou na sua conta. O assistente usa só as que aparecem na conexão e diz qual falta. Quem administra Integrações pode incluir a ferramenta no token; depois, reconecte o programa.

## Contribuir

Achou um passo que mudou ou um exemplo que não funciona? Veja [como contribuir](CONTRIBUTING.md). Não mande dados de clientes nem token numa issue: elas são públicas.

## Licença

© 2026 Connecta CX. O conteúdo sai sob a [licença Apache 2.0](LICENSE): pode usar, adaptar e redistribuir, dentro dos termos dela. A licença não autoriza o uso do nome nem da marca Connecta DESK.
