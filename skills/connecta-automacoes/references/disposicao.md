# Onde fica cada grupo na tela

Leia antes de montar uma automação com mais de quatro grupos, ou quando a pessoa disser que ela está bagunçada.

Quem abre a automação amanhã precisa entender o caminho sem arrastar nada. Isso pede três coisas: o caminho principal numa linha, cada desvio na sua própria linha e nenhum grupo em cima do outro.

## Quem decide o lugar

Olhe a lista de ferramentas da conexão:

- **Com `automation_builder_layout`**, o construtor decide o lugar dos grupos e não usa a `position` do pedido (a leitura traz a posição de cada grupo só para consulta). Numa automação nova, os grupos ficam como no botão **Organizar** da tela: linhas de até 4 colunas, a partir do gatilho. Onde já há grupos, eles ficam onde estão, e o grupo novo vai à direita de quem o chama, sem encostar em nenhum. Pule a régua: o que conta são os grupos e os títulos.
- **Sem ela**, a `position` de cada grupo vale. Sem `position`, o construtor escolhe um lugar, e o resultado costuma ficar apertado: use [a régua](#a-régua).
- **Importada de um arquivo** (`automation_builder_import`), a automação fica com os lugares do arquivo. Ela só é organizada quando falta o lugar de algum grupo ou há um em cima do outro, e `imported.layout` diz qual dos dois aconteceu: `file` ou `organized`.

## Arrumar tudo de novo

Avise antes: a disposição que a equipe fez à mão se perde.

- **Com `automation_builder_layout`:** leia a `revision` com `automation_builder_get` e chame `automation_builder_layout` com o `automationId` e a `revision`. Ela faz o mesmo que o botão **Organizar** e muda só o lugar dos grupos: passos, ligações, gatilho e variáveis ficam como estão, e a versão publicada não muda. Serve também para o fluxo grande, lido por partes.
- **Sem ela:** se a tela tiver o botão **Organizar**, ele faz isso na hora e dá para desfazer. Pelo MCP, leia a automação inteira, calcule as posições pela régua e grave com `automation_builder_update`, com os mesmos ids e sem mudar mais nada. A leitura parcial (`partial: true`) não serve para isso: gravar o fluxo inteiro a partir dela apagaria o resto. Nesse caso, a arrumação é na tela.

## A régua

Só quando a `position` vale, ou seja, sem `automation_builder_layout` na lista. O gatilho fica em `(0, 0)`. Os grupos usam quatro colunas:

| Coluna | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| `x` | 420 | 840 | 1260 | 1680 |

1. **O caminho principal** segue na primeira linha (`y: 0`), da esquerda para a direita. O principal é o que a maioria dos contatos faz, ou a primeira opção do menu.
2. **Passou da quarta coluna**, ele continua na linha de baixo, de novo a partir de `x: 420`.
3. **Cada outra saída** de uma decisão abre uma linha abaixo, começando na coluna seguinte à de quem decide.
4. **Um grupo aonde vários caminhos chegam** vem depois do último deles.
5. **Um grupo de falha ou de silêncio usado por dois ou mais grupos** fica numa linha acima da primeira, a partir de `x: 420`. Se só um grupo aponta para ele, ele segue a regra 3.

## A altura de cada linha

A altura de um grupo é **70 + 130 para cada passo**. A linha de baixo começa em:

> `y` da linha + altura do grupo mais alto dela + 100

| Passos no grupo mais alto da linha | Altura | A próxima linha fica |
| --- | --- | --- |
| 1 | 200 | 300 abaixo |
| 2 | 330 | 430 abaixo |
| 3 | 460 | 560 abaixo |
| 4 | 590 | 690 abaixo |
| 5 | 720 | 820 abaixo |
| 8 | 1.110 | 1.210 abaixo |

Um menu ou uma condição com mais de três saídas ocupa mais espaço: conte como dois passos.

A linha de cima (falha e silêncio) fica em `y` negativo: menos a altura do grupo mais alto dela, menos 100.

## Um exemplo completo

A receita [boas-vindas.json](../assets/receitas/boas-vindas.json) tem sete grupos:

| Grupo | Passos | Chega de | Posição | Por quê |
| --- | --- | --- | --- | --- |
| Entrada: boas-vindas e menu | 1 | gatilho | 420, 0 | começa o caminho principal |
| Vendas: perguntar o interesse | 2 | primeira opção do menu | 840, 0 | continua a linha |
| Vendas: criar o card e transferir | 4 | Vendas: perguntar | 1260, 0 | continua a linha; é o mais alto, com 590 |
| Suporte: marcar e transferir | 3 | segunda opção | 840, 690 | 0 + 590 + 100 |
| Outro assunto: transferir | 2 | terceira opção | 840, 1250 | 690 + 460 + 100 |
| Sem resposta: encerrar | 1 | dois grupos | 420, −430 | linha de cima |
| Falha: anotar e passar para a equipe | 2 | todos | 840, −430 | linha de cima; é o mais alto dela, com 330 |

```text
              420              840                1260
 −430    Sem resposta     Falha: anotar
    0    Entrada: menu    Vendas: interesse   Vendas: card
  690                     Suporte
 1250                     Outro assunto
```

## Conferir

- Dois grupos nunca têm a mesma posição.
- Na mesma coluna, a distância entre um grupo e o de baixo é maior que a altura do de cima.
- As ligações vão para a direita. As exceções são a que continua na linha de baixo, as que sobem para a falha e o silêncio, e um laço de propósito.
- Os títulos, lidos em ordem, contam a história da automação.

## Numa automação que já existe

- **Mudança pequena:** não mexa nas posições. Editando por passo e com os mesmos ids, tudo fica onde a equipe deixou. Cada passo novo deixa o grupo uns 130 px mais alto: se ele encostar no de baixo, avise que **Organizar** arruma (o botão da tela, ou `automation_builder_layout`, se ela estiver na lista).
- **Grupo novo:** com `automation_builder_layout`, o construtor o põe à direita de quem o chama. Sem ela, ponha numa linha nova, abaixo da última, na coluna seguinte à de quem chama.
- **A pessoa quer arrumar tudo:** veja [Arrumar tudo de novo](#arrumar-tudo-de-novo).
