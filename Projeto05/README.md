# DevLog

- `https://app.notion.com/p/Devlog-Cadastro-de-Produtos-43de336faa4880f0948eca1ff1a24047`

## Iniciar a api no http://localhost:3000/

- `npx json-server cadastro-produtos/api/produtos.json`
- ou `npm start`

## Estrutura do projeto

- `cadastro-produtos/front/index.html`: interface principal com barra de busca, botões de filtro/adição, tabela de produtos, estado vazio e modais de cadastro/edição e confirmação de exclusão
- `cadastro-produtos/front/style.css`: tema escuro, layout em Flexbox/Grid, estilos da tabela, modais e destaque de erro (`.input-error`)
- `cadastro-produtos/front/app.js`: controle de estado em memória (`list`, `editing`, `editID`, `deleteID`), `fetchList()`, renderização/ordenação da tabela (`updateList()`), CRUD (`addProduct()`, `openEdit()`, `editProduct()`, `deleteProduct()`), busca (`searchList()`) e validações (`validateFields()`)
- `cadastro-produtos/api/produtos.json` e `db.json`: massa inicial de produtos (`PRD001` a `PRD005` nas categorias `Alimentos`, `Bebidas`, `Limpeza` e `Higiene`)

## Como rodar

1. Certifique-se de ter o Node.js e o `json-server` instalados (o pacote inclui `node_modules` e `db.json` na raiz de `Projeto05`).
2. Suba a API na porta `3000` expondo o recurso `/produtos` com `npx json-server cadastro-produtos/api/produtos.json`
3. Sirva a pasta `front/` por um servidor HTTP local (como o Live Server do VS Code) e abra o `index.html`

## Funcionalidades implementadas

- **Listagem e ordenação:** busca os itens em `http://localhost:3000/produtos`, ordena pela parte numérica do `codigo` e formata `preco` em `pt-BR` (`BRL`).
- **Cadastro e edição em modal:** reutiliza `#modal-produto`, sugere o próximo código com base no último item ao adicionar e carrega os dados existentes ao editar
- **Exclusão com confirmação:** abre `#modal-confirm` antes de remover o produto da lista em memória
- **Busca:** filtra a lista em memória por `descricao` ou `codigo` sem diferenciar maiúsculas de minúsculas
- **Estado vazio:** exibe `#empty-state` quando a lista renderizada não tem itens
- **Validações em `validateFields()`:** impede código duplicado (ignorando o próprio `id` na edição), bloqueia preço `<= 0` ou não numérico (NaN), bloqueia estoque negativo, não numérico ou não inteiro, checa campos vazios e destaca o campo inválido com `.input-error` junto à mensagem em `.modal-error`

## Pontos em aberto / observações do código

- `filterList()` está comentado para o desafio extra de filtro por categoria
- Em cenários onde `list` esteja vazia ou o servidor esteja fora do ar, vale revisar o tratamento de `fetchList()` e `deleteID` antes da apresentação
