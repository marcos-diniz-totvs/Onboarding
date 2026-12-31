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
const errorDiv = document.getElementsByClassName("modal-error")[0];
const confirmPopUp = document.getElementById("modal-confirm");
const btnConfirm = document.getElementsByClassName("action-btn action-btn--confirm")[0];
const btnCancel = document.getElementsByClassName("action-btn action-btn--cancel")[0];
const emptyState = document.getElementById("empty-state");
const total = document.getElementById("total");
const filterModal = document.getElementById("modal-filtros");
const filterForm = document.getElementById("form-filtros");
const filterCategory = document.getElementById("filtro-categoria");
const sortColumn = document.getElementById("ordenar-coluna");
const sortDirection = document.getElementById("ordenar-direcao");
const btnCancelFilters = document.getElementById("btn-cancelar-filtros");
const btnCloseFilters = document.getElementById("btn-fechar-filtros");
const btnFilter = document.getElementById("btn-filtro");


// array de produtos, flags e filtros
let list = [];
let editing = false;
let editID;
let deleteID;
let activeFilters = {
  categoria: "todas",
  coluna: "codigo",
  direcao: "asc",
};

fetchList();
errorDiv.style.display = "none";

btnAdd.addEventListener("click", () => {
    for (const input of popUpFields) {
        input.value = "";
    }

    // pega o codigo do ultimo elemento da lista,
    // recorta a parte numerica e soma +1
    // e adiciona na "recomendação" de código do novo produto
    popUpFields[0].value = list.at(-1).codigo.replace(/\d+$/, (number) => {
        const next = Number(number) + 1;
        return String(next).padStart(number.length, '0');
    });
    popUp.showModal();
    popUpTitle.textContent = "ADICIONAR PRODUTO";
    editing = false;
});

btnSend.addEventListener("click", (event) => {
    event.preventDefault();

    if (editing) {
        editProduct(editID);
    } else {
        addProduct();
    }
});

btnConfirm.addEventListener("click", deleteProduct);
btnCancel.addEventListener("click", () => { confirmPopUp.close(); });

btnCloseFilters.addEventListener("click", () => filterModal.close());
btnCancelFilters.addEventListener("click", () => filterModal.close());

for (const btn of btnsCancel) {
    btn.addEventListener("click", () => { popUp.close(); });
}

btnFilter.addEventListener("click", () => {
  filterCategory.value = activeFilters.categoria;
  sortColumn.value = activeFilters.coluna;
  sortDirection.value = activeFilters.direcao;
  filterModal.showModal();
});

filterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  activeFilters = {
    categoria: filterCategory.value,
    coluna: sortColumn.value,
    direcao: sortDirection.value,
  };
  const hasCustomFilter =
    Boolean(activeFilters.categoria) ||
    activeFilters.coluna !== "codigo" ||
    activeFilters.direcao !== "asc";
    btnFilter.classList.toggle("is-active", hasCustomFilter);
    filterModal.close();
    filterList();
});

searchBar.addEventListener("input", searchList);

async function fetchList() {
    try {
        const res = await fetch("http://localhost:3000/produtos");
        if (!res.ok) {
            const textoErro = await res.text();
            throw new Error(`Erro HTTP: ${res.status} - ${textoErro}`);
        }
        const data = await res.json();
        list = data;
        updateList(list);
        return data;
    } catch (erro) {
        if (erro instanceof TypeError) {
            console.error("Servidor indisponível ou falha de rede (json-server desligado?).");
        } else {
            console.error("Falha na requisição:", erro);
        }
    }
}

function updateList(list) {
    // esvazia a tabela
    listElement.innerHTML = "";

    for (let i = 0; i < list.length; i++) {
        let row = document.createElement("tr");
        let product = list[i];
        
        // cria os elementos
        let codigo = document.createElement("td");
        let nome = document.createElement("td");
        let categoria = document.createElement("td");
        let preco = document.createElement("td");
        let estoque = document.createElement("td");
        let actions = productActions.cloneNode(true);

        // atribui valor a eles
        codigo.textContent = product.codigo;
        nome.textContent = product.descricao;
        categoria.textContent = product.categoria;
        preco.textContent = product.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        estoque.textContent = product.estoque;
        
        // organiza tudo na tabela
        listElement.appendChild(row);
        row.appendChild(codigo);
        row.appendChild(nome);
        row.appendChild(categoria);
        row.appendChild(preco);
        row.appendChild(estoque);
        row.appendChild(actions);

        if (product.estoque == 0) {
            row.style.backgroundColor = "var(--danger-hover-bg)";
        }

        // td.div.button (edit = first child / remove = last child)
        // aqui usei o data-id invés do id, pois se não teriam dois elementos com o mesmo id 
        actions.firstElementChild.firstElementChild.dataset.id = String(product.id);
        actions.firstElementChild.lastElementChild.dataset.id = String(product.id);
    }
    
    // atribui valor ao totalizador
    total.textContent = `Valor Total do Estoque: ${list.reduce((acc, product) => {
        return acc + (product.preco * product.estoque); 
    }, 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`;

    // adiciona a função de editar e excluir nos botões
    for (let i = 0; i < btnsEdit.length; i++) {
        const btn = btnsEdit[i];
        btn.addEventListener("click", () => openEdit(btn.dataset.id));
    }
    for (let i = 0; i < btnsDelete.length; i++) {
        const btn = btnsDelete[i];
        btn.addEventListener("click", () => showConfirm(btn.dataset.id));
    }

    emptyState.style.display = list.length > 0 ? "none" : "flex";
}

function addProduct() {
    const newProduct = {
        id: String(Number(list.at(-1).id) + 1),
        codigo: popUpFields[0].value.trim(),
        descricao: popUpFields[1].value.trim(),
        categoria: popUpSelect.value.trim(),
        preco: Number(popUpFields[2].value.trim()),
        estoque: Number(popUpFields[3].value.trim())
    }

    if (!validateFields(newProduct)) return;

    postAPI(newProduct);
    searchBar.value = "";
    popUp.close();
}

async function postAPI(newProduct) {
    try {
        const res = await fetch("http://localhost:3000/produtos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newProduct),
        });
        if (!res.ok) {
            const textoErro = await res.text();
            throw new Error(`Erro HTTP: ${res.status} - ${textoErro}`);
        }
        const data = await res.json();
        list = data;
        updateList(list);
        return data;
    } catch (erro) {
        if (erro instanceof TypeError) {
            console.error("Servidor indisponível ou falha de rede (json-server desligado?).");
        } else {
            console.error("Falha na requisição:", erro);
        }
    }
}

function openEdit(id) {
    const productToEdit = list.find(product => {
        return product.id == id ? true : false;
    });

    console.log(productToEdit);
    

    popUpFields[0].value = productToEdit.codigo;
    popUpFields[1].value = productToEdit.descricao;
    popUpSelect.value = productToEdit.categoria;
    popUpFields[2].value = productToEdit.preco;
    popUpFields[3].value = productToEdit.estoque;

    for (const field of popUpFields) {
        field.className = "";
    }

    popUp.showModal();
    popUpTitle.textContent = "EDITAR PRODUTO";
    editing = true;
    editID = productToEdit.id;
}

function editProduct(id) {
    const productToEdit = list.find(product => {
        return product.id == id ? true : false;
    });

    if(validateFields(productToEdit)) {
        productToEdit.codigo = popUpFields[0].value.trim();
        productToEdit.descricao = popUpFields[1].value.trim();
        productToEdit.categoria = popUpSelect.value.trim();
        productToEdit.preco = Number(popUpFields[2].value.trim());
        productToEdit.estoque = Number(popUpFields[3].value.trim());

        putAPI(productToEdit)
        popUp.close();
    }
}

async function putAPI(product) {
    try {
        const res = await fetch(`http://localhost:3000/produtos/${encodeURIComponent(product.id)}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(product),
        });
        if (!res.ok) {
            const textoErro = await res.text();
            throw new Error(`Erro HTTP: ${res.status} - ${textoErro}`);
        }
        const data = await res.json();
        list = data;
        updateList(list);
        return data;
    } catch (erro) {
        if (erro instanceof TypeError) {
            console.error("Servidor indisponível ou falha de rede (json-server desligado?).");
        } else {
            console.error("Falha na requisição:", erro);
        }
    }
}

function validateFields(productToCheck) {
    let hasInvalidField = false;
    let invalidField;

    for (const field of popUpFields) {
        // deixa todos os campos limpos de erro ao chamar a função
        // adiciona a classe de erro depois no return
        field.className = "";
    }
    

    // colocou um codigo de um produto que já existe na lista
    const duplicatedCode = list.some((product) => 
        product.id != productToCheck.id &&
        product.codigo.trim().toLowerCase() == popUpFields[0].value.trim().toLowerCase()
    );

    for (const field of popUpFields) {
        // se não tiver nenhum campo invalido anterior, ele checa se tem algum vazio
        if (!invalidField) {
            if (field.value === null
            || field.value === undefined || String(field.value).trim() === "") {
                hasInvalidField = true;
                invalidField = field;
                errorDiv.firstElementChild.textContent = "Campo obrigatório";
                break;
            }
        }
    }

    // validações de campos vazios, negativos, deciamais etc
    // informa o erro com um texto
    if (popUpFields[2].value <= 0 || !Number.isFinite(Number(popUpFields[2].value))) {
        hasInvalidField = true;
        invalidField = popUpFields[2];
        errorDiv.firstElementChild.textContent = "O preço não pode ficar menor ou igual a 0";
    }
    else if (popUpFields[3].value < 0 || !Number.isFinite(Number(popUpFields[3].value))) {
        hasInvalidField = true;
        invalidField = popUpFields[3];
        errorDiv.firstElementChild.textContent = "O estoque não pode ser negativo";
    }
    else if (!Number.isInteger(Number(popUpFields[3].value))) {
        hasInvalidField = true;
        invalidField = popUpFields[3];
        errorDiv.firstElementChild.textContent = "O estoque deve ser um número inteiro";
    }
    else if (duplicatedCode) {
        invalidField = popUpFields[0];
        errorDiv.firstElementChild.textContent = "Já existe um produto com este código";
    }

    // se tiver tudo certo, retorna true
    // se não, deixa o campo invalido vermelho e mostra mensagem de erro
    if (!duplicatedCode && !hasInvalidField) {
        errorDiv.style.display = "none";
        return true;
    } else {
        errorDiv.style.display = "flex";
        invalidField.className = "input-error"
        return false;
    }
}

function showConfirm(id) {
    confirmPopUp.showModal();
    deleteID = list.find(product => {
        return product.id == id ? true : false;
    }).id;
}

function deleteProduct() {
    deleteAPI(deleteID);
    confirmPopUp.close();
}

async function deleteAPI(id) {
    try {
        const res = await fetch(`http://localhost:3000/produtos/${encodeURIComponent(id)}`, {
            method: "DELETE",
        });
        if (!res.ok) {
            const textoErro = await res.text();
            throw new Error(`Erro HTTP: ${res.status} - ${textoErro}`);
        }
        const data = await res.json();
        list = data;
        updateList(list);
        return data;
    } catch (erro) {
        if (erro instanceof TypeError) {
            console.error("Servidor indisponível ou falha de rede (json-server desligado?).");
        } else {
            console.error("Falha na requisição:", erro);
        }
    }
}

function searchList() {
    const search = list.filter(product => 
        product.descricao.toLowerCase().includes(searchBar.value.toLowerCase())
        || product.codigo.toLowerCase().includes(searchBar.value.toLowerCase()));

    updateList(search);
}

function filterList() {
    // desafio extra: colocar filtro por categoria
    let filteredList;
    if(activeFilters.categoria != "Todas" && activeFilters.categoria != "") {
        filteredList = list.filter(product => product.categoria.toLowerCase() == activeFilters.categoria.toLowerCase())
    } else {
        filteredList = list;
    }
    

    orderList(filteredList);
}

function orderList(actualList) {
    const factor = activeFilters.direcao === "desc" ? -1 : 1; // verifica se tá em crescente ou decrescente

    const sorted = [...actualList].sort((a, b) => {
        let result = 0;

        switch (activeFilters.coluna) { // switch com ordenação a partir de cada coluna
            case "descricao": {
                const nameA = String(a.descricao ?? "");
                const nameB = String(b.descricao ?? "");
                result = nameA.localeCompare(nameB, "pt-BR", { sensitivity: "base" });
                break;
            }
            case "categoria": {
                const catA = String(a.categoria ?? "");
                const catB = String(b.categoria ?? "");
                result = catA.localeCompare(catB, "pt-BR", { sensitivity: "base" });
                break;
            }
            case "preco": {
                result = (Number(a.preco) || 0) - (Number(b.preco) || 0);
                break; // (|| 0) pra não dar erro em injeções manuais (NaN, undefined, null...)
            }
            case "estoque": {
                result = (Number(a.estoque) || 0) - (Number(b.estoque) || 0);
                break;
            }
            default: { // codigo
                const codA = Number(String(a.codigo ?? "").match(/\d+/)?.[0] ?? 0);
                const codB = Number(String(b.codigo ?? "").match(/\d+/)?.[0] ?? 0);
                result = codA - codB;
                break;
            }
        }

        return result * factor;
    });


    updateList(sorted);
}