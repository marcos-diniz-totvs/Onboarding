let tarefas = [];
const inputTarefa = document.getElementById("inputTarefa");
const aviso = document.getElementById("mensagem");

function adicionarTarefa() {
    let mensagem = "";
    let tarefa = inputTarefa.value.trim();

    if(tarefa != "") {
        tarefas.push(tarefa);
        aviso.style.color = "#28A745";
        mensagem = "Tarefa adicionada com sucesso!";
    } else {
        aviso.style.color = "#A34743";
        mensagem = "Não é possível adicionar uma tarefa vazia!"
    }

    imprimirLista();
    aviso.textContent = mensagem;
    inputTarefa.value = "";
}

function imprimirLista() {
    const listaTarefas = document.getElementById("listaTarefas");
    listaTarefas.innerHTML = "";

    for (let i = 0; i < tarefas.length; i++) {

        let novaTarefa = document.createElement("li");
        novaTarefa.textContent = tarefas[i];

        let botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Remover";
        botaoExcluir.className = "remover";
        botaoExcluir.onclick = () => removerTarefa(i);

        let botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.className = "editar";
        botaoEditar.onclick = () => editarTarefa(i);

        let divBotoes = document.createElement("div");
        divBotoes.className = "divBotoes";

        divBotoes.appendChild(botaoEditar);
        divBotoes.appendChild(botaoExcluir);
        novaTarefa.appendChild(divBotoes);
        listaTarefas.appendChild(novaTarefa);
    }
}

function removerTarefa(i) {
    tarefas.splice(i, 1);
    imprimirLista();
}

function editarTarefa(i) {
    let novoTitulo = prompt("Digite o novo título:").trim();

    if(novoTitulo != "") {
        tarefas[i] = novoTitulo;
        imprimirLista();
    }
}

function limparTarefas() {
    tarefas.length = 0;
    imprimirLista();
    aviso.style.color = "#A34743";
    aviso.textContent = "Lista Apagada!"
}