import produtos from "./produtos.json" with { type: "json" };
let produtosFiltrados = produtos;
//importa como objeto

const desconto = document.getElementById("desconto");
const listaProdutos = document.getElementById("lista");
const pesquisa = document.getElementById("pesquisa");
const totalEstoque = document.querySelector("tfoot").firstElementChild.children[1];
let descontoDado = false;

listarProdutos(produtos);

desconto.addEventListener("click", () => darDesconto());
pesquisa.addEventListener("input", () => filtrarProdutos());


function listarProdutos(filtro) {
    listaProdutos.innerHTML = "";
    desconto.textContent = descontoDado ? "Retirar Desconto" : "Aplicar Desconto";

    for (let c = 0; c < filtro.length; c++) {
        let novaLinha = document.createElement("tr");
        listaProdutos.appendChild(novaLinha);

        let nome = document.createElement("td");
        let preco = document.createElement("td");
        let temEstoque = document.createElement("td");
        let temDesconto = document.createElement("td");
        let precoFormatado = new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
        }).format(filtro[c].preco);

        nome.textContent = filtro[c].nome;
        preco.textContent = precoFormatado;
        temEstoque.textContent = filtro[c].em_estoque ? "Sim" : "Não";
        temDesconto.textContent = filtro[c].tem_desconto ? "Sim" : "Não"; 

        novaLinha.appendChild(nome);
        novaLinha.appendChild(preco);
        novaLinha.appendChild(temEstoque);
        novaLinha.appendChild(temDesconto);
    }

    const precos = produtosFiltrados.map((produto) => produto.preco);
    totalEstoque.textContent = precos.reduce((acumulador, atual) => {
        const total = acumulador + atual;
        
        return total;
    }, 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });
}
//preço = 80% > preço = 125%
function darDesconto() {
    if (!descontoDado) {
        for (const produto of produtos) {
            if (produto.tem_desconto) {
                produto.preco *= 0.8;
            }
        }

        descontoDado = true;
    } else {
        for (const produto of produtos) {
            if (produto.tem_desconto) {
                produto.preco *= 1.25;
            }
        }

        descontoDado = false;
    }
    
    listarProdutos(produtosFiltrados);
}



function filtrarProdutos() {
    produtosFiltrados = produtos.filter( produto => 
        produto.nome.toLowerCase().includes(pesquisa.value.toLowerCase()));
    listarProdutos(produtosFiltrados);
}