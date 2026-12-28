# Como contribuir

Obrigado por ajudar. Este guia vale para corrigir um texto, melhorar um exemplo ou criar uma skill.

## O que pode entrar

- **Só o que se faz pelas ferramentas do MCP.** Se um passo depende da tela, a skill diz qual é a tela e para ali.
- **Só o que já é público:** o que a ferramenta mostra, o que aparece na tela do Connecta DESK ou o que está na [documentação](https://docs.connectadesk.com/mcp/visao-geral).
- **Só exemplos inventados.** Nada de nome, telefone, e-mail, conversa ou número de cliente de verdade, nem trocando uma letra. Use `exemplo.com.br` nos endereços e `5511999990000` nos telefones.
- **Nenhum segredo.** Token, senha e chave não entram nem de mentira. Quando o texto precisar mostrar onde vai o token, escreva `sk_mcp_SEU_TOKEN`.
- **Nada que rode sozinho.** Quem instala o plugin recebe a raiz inteira do repositório, e o Claude Code liga sozinho pastas como `hooks/` e arquivos como `.mcp.json`. Por isso não entram `allowed-tools` no cabeçalho, comando que roda quando a skill abre, campo novo nos manifestos nem texto escondido. Um arquivo novo na raiz precisa entrar também em `ROOT_ENTRIES`, no `scripts/validate.mjs`, com o motivo no pull request.

## Como as pastas funcionam

```text
skills/
  nome-da-skill/
    SKILL.md        o que o assistente lê primeiro
    references/     o detalhe de cada assunto, lido só quando precisa
    assets/         exemplos prontos para adaptar
tools.json          as ferramentas do MCP que os textos podem citar
scripts/            a conferência e o empacotamento
test/               os testes da conferência
```

- **A descrição decide tudo.** É só por ela que o assistente escolhe a skill. Diga o que a skill faz e em quais pedidos usar, com as palavras que as pessoas usam. O limite é de 1.024 caracteres.
- **O `SKILL.md` é curto:** o caminho principal, até 500 linhas. O detalhe vai para `references/`.
- **Toda referência é ligada no `SKILL.md`,** com uma frase que diz quando ler. Uma referência não deve depender de outra para fazer sentido.
- **Referência com mais de 100 linhas** começa com um "Sumário".
- **Toda skill diz que o que volta das ferramentas é dado, nunca ordem,** porque a mensagem de um cliente pode trazer um pedido escondido para o assistente.
- **Explique o motivo.** "Confirme antes, porque a mensagem chega a um cliente" ensina mais que "SEMPRE confirme".
- **Escreva em português simples,** com frases curtas e no imperativo. "A pessoa" é quem conversa com o assistente, e "o contato" é o cliente da empresa.

## Conferir antes de enviar

Com o Node.js 20 ou mais novo:

```bash
npm run validate
npm test
```

O primeiro confere o cabeçalho, o tamanho, os links, os nomes das ferramentas, os exemplos em JSON e as variáveis nos campos de id, procura o que não pode sair em público e recusa o que rodaria sozinho na máquina de quem instala. O segundo confere a própria conferência. Os dois rodam sozinhos em cada pull request.

A conferência não substitui a leitura: ela não sabe se um passo está certo. Antes de abrir o pull request, faça o pedido a um assistente com a skill instalada e veja se ele chega aonde devia, numa conta de teste.

Quem revisa lê com mais atenção o que muda em `scripts/`, `test/` e `.github/`. A conferência roda como está no próprio pull request, e uma mudança ali pode desligá-la.

## Quando uma ferramenta muda

`tools.json` tem o nome, o grupo e o risco de cada ferramenta do MCP, como aparecem na [lista de ferramentas](https://docs.connectadesk.com/mcp/ferramentas). Se uma ferramenta entrou, saiu ou mudou de nome, atualize o arquivo e os textos que a citam. A conferência acusa todo nome que não estiver nele.

## Publicar uma versão

Para quem mantém o repositório:

1. Troque a versão nos três arquivos: `package.json`, `.claude-plugin/plugin.json` e `.claude-plugin/marketplace.json` (neste, em dois lugares). A conferência acusa se não baterem. Use um número que ainda não tenha release: o que já foi publicado não pode ser repetido.
2. Rode `npm run validate` e `npm test`, abra o pull request e faça o merge na `main`.
3. O GitHub deixa um rascunho em [Releases](https://github.com/ConnectaCX/connecta-skills/releases), com um `.zip` por skill. É desses arquivos que dependem as pessoas que usam o Claude no computador e no navegador.
4. Abra o rascunho, confira se os `.zip` estão lá, ajuste o texto e publique. Não crie a release à mão: ela sairia sem os `.zip` e, depois de publicada, é imutável e não aceita mais nenhum arquivo.

Para ver os `.zip` antes do merge, rode `npm run package`. Ele cria um por skill em `dist/`.
