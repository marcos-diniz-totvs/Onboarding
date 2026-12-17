import { fetchPokemonData } from './requests.js';
import * as DOM from './DOM_References.js';

let pokemonId = 0;
let pokemonData = null;
let pokemonName = '';

showPokedex(false);
showErrorDisplay(false);

DOM.searchButton.addEventListener('click', () => {
    
    searchPokemon(DOM.searchInput.value);

    DOM.searchInput.value = '';
})

DOM.searchInput.addEventListener('keydown', (event) => {
    if (event.key === "Enter") {
        event.preventDefault(); // previne a pagina de recarregar
        
        searchPokemon(DOM.searchInput.value);
        DOM.searchInput.value = '';
    }
});

DOM.previousButton.addEventListener('click', () => {
    if (pokemonId > 1) {
        pokemonId--;
        searchPokemon(pokemonId);
    }
});

DOM.nextButton.addEventListener('click', () => {
    pokemonId++;
    searchPokemon(pokemonId);
});

function searchPokemon(searchContent) {
    searchContent = String(searchContent).trim().toLowerCase(); // remove espaços em branco e coloca em minúsculo
    
    if (searchContent !== '') { // verifica se a busca não está vazia
        if (typeof searchContent === 'string' && !searchContent.startsWith('#')) { // pesquisou por nome
            pokemonName = searchContent;
            pokemonData = fetchPokemonData(pokemonName).then((data) => {
                pokemonId = data.id;
                console.log(pokemonId);
                updatePokemonPreview(data);
                showPokedex(true);
            }).catch(() => { showErrorDisplay(true); });
        } else { // pesquisou por ID
            pokemonId = String(searchContent).startsWith('#') ? parseInt(searchContent.slice(1)) : parseInt(searchContent); // remove o '#' e converte para número
            pokemonData = fetchPokemonData(pokemonId).then((data) => {
                pokemonName = data.name;
                updatePokemonPreview(data);
                showPokedex(true);
            }).catch(() => { showErrorDisplay(true); });
        }
    } else {
        showPokedex(false);
        showErrorDisplay(false);
    }
}

function updatePokemonPreview(pokemon) {
    // atualiza o preenchimento das barras de status
    DOM.hpFill.style.width = `${pokemon.stats[0].base_stat}%`;
    DOM.attackFill.style.width = `${pokemon.stats[1].base_stat}%`;
    DOM.defenseFill.style.width = `${pokemon.stats[2].base_stat}%`;
    DOM.speedFill.style.width = `${pokemon.stats[3].base_stat}%`;

    // atualiza nome, altura, peso e foto do pokemon
    DOM.pokemonNameElement.textContent = pokemon.name;
    DOM.pokemonHeightElement.textContent = `${pokemon.height / 10} m`;
    DOM.pokemonWeightElement.textContent = `${pokemon.weight / 10} kg`;
    DOM.pokemonPreview.src = pokemon.sprites.front_default;

    // atualiza os numeros das barras de status
    DOM.hpValueElement.textContent = pokemon.stats[0].base_stat;
    DOM.attackValueElement.textContent = pokemon.stats[1].base_stat;
    DOM.defenseValueElement.textContent = pokemon.stats[2].base_stat;
    DOM.speedValueElement.textContent = pokemon.stats[3].base_stat;

    // atualiza os tipos do pokemon
    DOM.type1.textContent = DOM.translateType(pokemon.types[0].type.name);
    if (pokemon.types.length > 1) {
        DOM.type2.textContent = DOM.translateType(pokemon.types[1].type.name);
        DOM.type2.style.display = 'inline-block';
    } else {
        DOM.type2.style.display = 'none';
    }

    // atualiza a cor dos card dos tipos do pokemon
    DOM.type1.className = `type-badge type-${pokemon.types[0].type.name}`;
    DOM.type2.className = `type-badge type-${pokemon.types[1]?.type.name || ''}`; // verifica se existe segundo tipo antes de alterar

    // atualiza o ID do pokemon
    DOM.idElement.textContent = `#${String(pokemon.id).padStart(4, '0')}`; // preenche com zeros até ficar no formato #0001
}

function showErrorDisplay(show) {
    // mostrar tela informando que não existe pokemon com esse nome ou ID
    if(show) {
        DOM.pokedexDisplay.style.display = 'none';
        DOM.pokedexError.style.display = 'flex';
    } else {
        DOM.pokedexError.style.display = 'none';
    }
}

function showPokedex(show) {
    // estado incial antes de pesquisar qualquer pokemon = minimizado
    // ao clicar em buscar e o campo de busca estiver vazio, a pokedex volta para esse estado
    if(show) {
        DOM.pokedexError.style.display = 'none';
        DOM.pokedexDisplay.style.display = 'grid';
    } else {
        DOM.pokedexDisplay.style.display = 'none';
    }
}