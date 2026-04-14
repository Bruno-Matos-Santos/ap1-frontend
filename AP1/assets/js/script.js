const items = [];
let nextId = 1;
let lastUserId = "";

const form = document.getElementById("study-form");
const input = document.getElementById("study-input");
const feedback = document.getElementById("feedback");

const apiForm = document.getElementById("api-form");
const apiUserIdInput = document.getElementById("api-user-id");
const apiFeedback = document.getElementById("api-feedback");
const statusMessage = document.getElementById("status-message");
const reloadButton = document.getElementById("reload-button");
const apiSubmitButton = apiForm.querySelector('button[type="submit"]');

const list = document.getElementById("study-list");
const empetyState = document.getElementById("empty-state");

function setFeedback(message, type = ""){
    feedback.textContent = message;
    feedback.className = "feedback";
    if(type){
        feedback.classList.add(`feedback--${type}`);
    }
}

function setApiFeedback(message, type=""){
    apiFeedback.textContent = message;
    apiFeedback.className = "feedback";
    if(type){
        apiFeedback.classList.add(`feedback--${type}`);
    }
}

function validateTitle(title){
    if(title.length === 0){
        return "Digite uma atividade";
    }
    if(title.length < 3){
        return "Use pelo menos 3 caracteres";
    }
    return "";
}

function setApiLoading(isLoading){
    apiSubmitButton.disabled = isLoading;
    reloadButton.disabled = isLoading;
    apiUserIdInput.disabled = isLoading;

    apiSubmitButton.textContent = isLoading ? "Buscando..." : "Buscar Sugestões";
    reloadButton.textContent = isLoading ? "Atualizando..." : "Recarregar última busca";
}

function createStudyItem(item){
    const li = document.createElement("li");
    li.className = "study-item";
    li.dataset.id = String(item.id);

    const title = document.createElement("p");
    title.className = "study-item__title";
    title.textContent = item.title;

    const content = document.createElement("div");
    content.className = "study-item__content";

    const top = document.createElement("div");
    top.className = "study-item__top";

    const badge = document.createElement("span");
    badge.className = item.source === "api" ? "badge badge--api" : "badge badge--manual";
    badge.textContent = item.source === "api" ? "API" : "Manual";

    const meta = document.createElement("p");
    meta.className = "study-item__meta";

    if(item.source === "api"){
        const statusLabel = item.completed ? "concluida" : "pendente";
        meta.textContent = `Sugestão remota | userId: ${item.userId} | ${statusLabel}`;
    }else{
        meta.textContent = "Item criado manualmente";
    }

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "btn btn--danger";
    removeButton.textContent = "Remover";
    removeButton.dataset.action = "remove";

    top.append(title, badge);
    content.append(top, meta);
    li.append(content, removeButton);

    return li;
}

function renderList(){
    list.replaceChildren();

    if(items.length === 0){
        empetyState.hidden = false;
        return;
    }

    empetyState.hidden = true;

    items.forEach((item) =>{
        list.appendChild(createStudyItem(item));
    });
}

function handleFormSubmit(event){
    event.preventDefault();

    const title = input.value.trim();
    const errorMessage = validateTitle(title);

    if(errorMessage){
        setFeedback(errorMessage, "error");
        return;
    }

    items.unshift({
        id: nextId,
        title,
        source: "manual"
    });

    nextId++;
    form.reset();
    input.focus();
    setFeedback("Item adicionado com sucesso", "success");
    renderList();
}

function handleListClick(event){
    const button = event.target.closest("button[data-action]");

    if(!button) return;

    const itemElement = button.closest(".study-item");
    if(!itemElement) return;

    const id = Number(itemElement.dataset.id);
    const index = items.findIndex((item) => item.id === id);

    if(index === -1) return;

    const removeTitle = items[index].title;
    items.splice(index, 1);

    setFeedback(`Item removido: ${removeTitle}.`, "success");
    renderList();
}

async function handleApiSubmit(event){
    event.preventDefault();

    const userId = apiUserIdInput.value.trim();
    lastUserId = userId;

    setApiLoading(true);
    statusMessage.textContent = "Carregando sugestões da API...";

    try{
        let url = "https://jsonplaceholder.typicode.com/todos";

        if(userId){
            url += `?userId=${userId}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        data.forEach((todo) => {
            items.push({
                id: nextId++,
                title: todo.title,
                source: "api",
                userId: todo.userId,
                completed: todo.completed
            });
        });

        renderList();
        setApiFeedback("Sugestões carregadas com sucesso", "success");
    } catch(error){
        setApiFeedback("Erro ao buscar dados da API", "error");
    }

    statusMessage.textContent = "";
    setApiLoading(false);
}

function reloadLastSearch(){
    apiUserIdInput.value = lastUserId;
    apiForm.dispatchEvent(new Event("submit"));
}

// eventos
form.addEventListener("submit", handleFormSubmit);
list.addEventListener("click", handleListClick);

apiForm.addEventListener("submit", handleApiSubmit);
reloadButton.addEventListener("click", reloadLastSearch);

input.addEventListener("input", () =>{
    if(feedback.classList.contains("feedback--error")){
        setFeedback("");
    }
});

renderList();