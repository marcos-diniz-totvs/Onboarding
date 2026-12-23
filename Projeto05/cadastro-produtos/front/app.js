// referência dos objetos
const popUp = document.getElementById("modal-produto");
const popUpTitle = document.getElementById("modal-titulo");
const popUpFields = document.querySelectorAll(".modal-body input");
const popUpSelect = document.getElementById("categorias");
const btnAdd = document.getElementById("btn-adicionar");
const btnsEdit = document.getElementsByClassName("action-btn action-btn--edit");
const btnsDelete = document.getElementsByClassName("action-btn action-btn--delete")
const listElement = document.getElementById("tabela-produtos");
const productActions = document.getElementsByClassName("col-actions")[1];
const btnSend = document.getElementById("btn-send");
const btnsCancel = document.querySelectorAll('button[type="reset"]');
const searchBar = document.getElementById("pesquisa-produto");

// array de produtos
let list;
let editing = false;
let editID;

fetchList();

btnAdd.addEventListener("click", () => {
    for (const input of popUpFields) {
        input.value = "";
    }

    // pega o codigo do ultimo elemento da lista,
    // recorta a parte numerica e soma +1
    popUpFields[0].value = list.at(-1).codigo.replace(/\d+$/, (numero) => {
        const proximo = Number(numero) + 1;
        return String(proximo).padStart(numero.length, '0');
    });
    popUp.showModal();
    popUpTitle.textContent = "ADICIONAR PRODUTO";
    editing = false;
});

btnSend.addEventListener("click", (event) => {
    if (editing) {
        editProduct(editID);
    } else {
        addProduct();
    }
});

for (const btn of btnsCancel) {
    btn.addEventListener("click", () => { popUp.close(); });
}

searchBar.addEventListener("input", searchList);

async function fetchList() {
    try {
        const res = await fetch("http://localhost:3000/produtos");
        if (!res.ok) 
            throw new Error(`Erro HTTP: ${res.status}`);

        const data = await res.json();
        list = data;
        updateList(list);
        return data;
    } catch (erro) {
        console.error("Falha na requisição:", erro);
    }
}

function updateList(list) {
    // esvazia a tabela
    listElement.innerHTML = "";

    // ordena pelo codigo, mas só a parte numerica, definir regra para o cod depois
    list.sort((a, b) => {
        const numA = Number(String(a.codigo ?? "").match(/\d+/)?.[0] ?? 0);
        const numB = Number(String(b.codigo ?? "").match(/\d+/)?.[0] ?? 0);
        return numA - numB; // crescente: PRD001, PRD002, PRD010
    });

    for (let i = 0; i < list.length; i++) {
        let linha = document.createElement("tr");
        let produto = list[i];
        
        // cria os elementos
        let codigo = document.createElement("td");
        let nome = document.createElement("td");
        let categoria = document.createElement("td");
        let preco = document.createElement("td");
        let estoque = document.createElement("td");
        let actions = productActions.cloneNode(true);

        // atribui valor a eles
        codigo.textContent = produto.codigo;
        nome.textContent = produto.descricao;
        categoria.textContent = produto.categoria;
        preco.textContent = produto.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        estoque.textContent = produto.estoque;
        
        // organiza tudo na tabela
        listElement.appendChild(linha);
        linha.appendChild(codigo);
        linha.appendChild(nome);
        linha.appendChild(categoria);
        linha.appendChild(preco);
        linha.appendChild(estoque);
        linha.appendChild(actions);

        // coloca o id dos botões de editar/deletar como 1, 2, 3...
        // td.div.button (edit = first child / remove = last child)
        actions.firstElementChild.firstElementChild.id = `edit${list[i].id}`;
        actions.firstElementChild.lastElementChild.id = `remove${list[i].id}`;
    }

    // adiciona a função de editar e excluir nos botões
    for (let i = 0; i < btnsEdit.length; i++) {
        const btn = btnsEdit[i];
        btn.addEventListener("click", () => openEdit(btn.id));
    }
    for (let i = 0; i < btnsDelete.length; i++) {
        const btn = btnsDelete[i];
        btn.addEventListener("click", () => deleteProduct(btn.id));
    }
}

function addProduct() {
    const newProduct = {
        id: String(list.length + 1),
        codigo: popUpFields[0].value,
        descricao: popUpFields[1].value,
        categoria: popUpSelect.value,
        preco: Number(popUpFields[2].value),
        estoque: popUpFields[3].value
    }

    // se algum dos campos estiver vazio, retorna e não adiciona ao array
    if (Object.values(newProduct).some(valor => valor === null
        || valor === undefined || String(valor).trim() === "")) return;

    list.push(newProduct)
    updateList(list);
}

function openEdit(id) {
    // replace recorta só a parte numerica do id ex: edit1 = 1
    const productToEdit = list.find(product => {
        return product.id == id.replace(/\D/g, "") ? true : false;
    });

    popUpFields[0].value = productToEdit.codigo;
    popUpFields[1].value = productToEdit.descricao;
    popUpSelect.value = productToEdit.categoria;
    popUpFields[2].value = productToEdit.preco;
    popUpFields[3].value = productToEdit.estoque;

    popUp.showModal();
    popUpTitle.textContent = "EDITAR PRODUTO";
    editing = true;
    editID = productToEdit.id;
}

function editProduct(id) {
    const productToEdit = list.find(product => {
        return product.id == id.replace(/\D/g, "") ? true : false;
    });

    productToEdit.codigo = popUpFields[0].value;
    productToEdit.descricao = popUpFields[1].value;
    productToEdit.categoria = popUpSelect.value;
    productToEdit.preco = popUpFields[2].value;
    productToEdit.estoque = popUpFields[3].value;

    updateList(list);
}

function deleteProduct(id) {
    // replace recorta só a parte numerica do id ex: remove1 = 1
    const productToDelete = list.find(product => {
        return product.id == id.replace(/\D/g, "") ? true : false;
    });

    list = list.filter(product => product !== productToDelete);

    updateList(list);
}

function searchList() {
    console.log("pesquisando");
    
    const search = list.filter(product => 
        product.descricao.toLowerCase().includes(searchBar.value.toLowerCase()));

    updateList(search);
}