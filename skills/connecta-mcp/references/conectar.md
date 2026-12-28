# Conectar o MCP do Connecta DESK

Leia quando as ferramentas do Connecta DESK não aparecerem na conversa, quando a conexão falhar ou quando a pessoa quiser ligar o MCP pela primeira vez.

Quem conecta é a pessoa, no programa dela. Você orienta. **Nunca peça que ela cole o token na conversa**: ele dá acesso à conta da empresa e deve ficar só na configuração do programa de IA. Se ela colar mesmo assim, não repita o valor e recomende trocá-lo em **Integrações → MCP → Rotacionar**.

## 1. Ligar e gerar o token

No painel do Connecta DESK, em **Integrações → MCP** (o perfil da pessoa precisa administrar Integrações):

1. Ligue **Servidor MCP**.
2. Clique em **Gerar token**, dê um nome que diga quem vai usar e escolha as ferramentas. Só as de risco baixo vêm marcadas.
3. Copie o token na hora: ele aparece uma única vez.
4. Copie o endereço em **URL do endpoint**. Na nuvem, é `https://api.connectadesk.com/mcp`; numa instalação própria, `https://SEU-HOST/mcp`.

Recomende um token para cada pessoa ou programa, só com as ferramentas que ele vai usar. Assim dá para desligar um sem parar os outros.

O token da aba **API** não funciona no MCP, e o do MCP não funciona na API. O plano da empresa precisa incluir a API pública.

## 2. Configurar o programa

O token vai no cabeçalho `Authorization: Bearer`, nunca no endereço. O passo a passo de cada programa está na documentação:

| Programa | Página |
| --- | --- |
| Claude Code | https://docs.connectadesk.com/mcp/conectar/claude-code |
| Claude Desktop | https://docs.connectadesk.com/mcp/conectar/claude-desktop |
| Codex | https://docs.connectadesk.com/mcp/conectar/codex |
| Cursor | https://docs.connectadesk.com/mcp/conectar/cursor |
| VS Code | https://docs.connectadesk.com/mcp/conectar/vscode |
| Gemini CLI | https://docs.connectadesk.com/mcp/conectar/gemini-cli |
| n8n | https://docs.connectadesk.com/mcp/conectar/n8n |
| Outros programas e o próprio código | https://docs.connectadesk.com/mcp/conectar/outros-clientes |

Para o Claude Code, com o token guardado numa variável de ambiente:

```bash
claude mcp add --transport http connecta https://api.connectadesk.com/mcp \
  --header 'Authorization: Bearer ${CONNECTA_MCP_TOKEN}'
```

As aspas simples guardam a referência à variável, e não o token. A conexão nova vale para as conversas abertas depois do comando.

## 3. Conferir

Peça algo simples, que só lê: "liste as filas do Connecta". Se a lista vier, está conectado.

## Quando não conecta

| O que aparece | O que costuma ser |
| --- | --- |
| `401` | Token errado, desativado, expirado, revogado ou rotacionado. Também acontece quando a variável de ambiente não existe no programa. |
| `403` | O MCP está desligado na empresa, o plano não inclui a API ou o token é o da aba API. |
| `406` | O programa não pede a resposta no formato certo. Use um cliente que fale MCP por HTTP (Streamable HTTP). |
| `429` | Limite por minuto. Espere o prazo indicado em `Retry-After`. |
| Conecta, mas falta uma ferramenta | Ela não foi escolhida para o token. Em **Integrações → MCP**, edite o token e inclua a ferramenta. |
| A ferramenta foi incluída e não aparece | O programa guarda a lista antiga. Reconecte, ou abra uma conversa nova. |
| A ferramenta aparece no painel como **Em breve** | O recurso não está ligado nesta instalação, como o construtor de automações ou o módulo de IA. |

Visão geral do MCP: https://docs.connectadesk.com/mcp/visao-geral
