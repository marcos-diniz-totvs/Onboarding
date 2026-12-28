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

// array de produtos e flags
let list;
let editing = false;
let editID;

fetchList();
errorDiv.style.display = "none";

btnAdd.addEventListener("click", () => {
    for (const input of popUpFields) {
        input.value = "";
    }

    // pega o codigo do ultimo elemento da lista,
    // recorta a parte numerica e soma +1
    // e adiciona na "recomendação" de código do novo produto
    popUpFields[0].value = list.at(-1).codigo.replace(/\d+$/, (numero) => {
        const proximo = Number(numero) + 1;
        return String(proximo).padStart(numero.length, '0');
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
btnCancel.addEventListener("click", () => { confirmPopUp.close(); })

for (const btn of btnsCancel) {
    btn.addEventListener("click", () => { popUp.close(); });
}

searchBar.addEventListener("input", searchList);

async function fetchList() {
    try {
        const res = await fetch("http://localhost:3000/produtos");
        if (!res.ok) 
            throw new Error(`Erro HTTP: ${res.status} - ${res.body}`);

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
        // btn.addEventListener("click", () => deleteProduct(btn.id));
        btn.addEventListener("click", () => showConfirm(btn.id));
    }
}

function addProduct() {
    const newProduct = {
        id: String(Number(list.at(-1).id) + 1),
        codigo: popUpFields[0].value.trim(),
        descricao: popUpFields[1].value.trim(),
        categoria: popUpSelect.value.trim(),
        preco: Number(popUpFields[2].value.trim()),
        estoque: popUpFields[3].value.trim()
    }

    // // se algum dos campos estiver vazio, retorna e não adiciona ao array
    // if (Object.values(newProduct).some(valor => valor === null
    //     || valor === undefined || String(valor).trim() === "")
    //     || newProduct.preco <= 0 || newProduct.estoque < 0) return;

    // // se o produto a ser adicionado tiver o mesmo código que algum produto na lista
    // // exibe mensagem de erro e não continua
    // if (list.some(product => product.id == newProduct.id)) {

    //     return;
    // }

    if (!validateFields(newProduct)) return;

    list.push(newProduct)
    updateList(list);
    popUp.close();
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
        return product.id == id.replace(/\D/g, "") ? true : false;
    });

    if(validateFields(productToEdit)) {
        productToEdit.codigo = popUpFields[0].value.trim();
        productToEdit.descricao = popUpFields[1].value.trim();
        productToEdit.categoria = popUpSelect.value.trim();
        productToEdit.preco = Number(popUpFields[2].value.trim());
        productToEdit.estoque = popUpFields[3].value.trim();
    } else {
        return;
    }

    updateList(list);
    popUp.close();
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
    editID = list.find(product => {
        return product.id == id.replace(/\D/g, "") ? true : false;
    }).id;
}

function deleteProduct() {
    // replace recorta só a parte numerica do id ex: remove1 = 1
    const productToDelete = list.find(product => {
        return product.id == editID.replace(/\D/g, "") ? true : false;
    });

    list = list.filter(product => product !== productToDelete);

    updateList(list);
    confirmPopUp.close();
}

function searchList() {
    const search = list.filter(product => 
        product.descricao.toLowerCase().includes(searchBar.value.toLowerCase())
        || product.codigo.toLowerCase().includes(searchBar.value.toLowerCase()));

    updateList(search);
}

function filterList() {
    // desafio extra: colocar filtro por categoria
}