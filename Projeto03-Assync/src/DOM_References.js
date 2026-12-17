export const searchInput = document.getElementsByClassName('pokemon-search-input')[0];
export const searchButton = document.getElementById('search-btn');
export const previousButton = document.getElementById('previous-btn');
export const nextButton = document.getElementById('next-btn');


// barras de status
export const hpFill = document.getElementsByClassName('stat-fill stat-hp')[0];
export const attackFill = document.getElementsByClassName('stat-fill stat-atk')[0];
export const defenseFill = document.getElementsByClassName('stat-fill stat-def')[0];
export const speedFill = document.getElementsByClassName('stat-fill stat-spd')[0];

// nome do pokemon
export const pokemonNameElement = document.getElementsByClassName('pokemon-name')[0];
//altura e peso do pokemon
export const pokemonHeightElement = document.getElementsByClassName('info-value')[0];
export const pokemonWeightElement = document.getElementsByClassName('info-value')[1];

export const pokemonPreview = document.getElementById('pokemon-preview');

export const hpValueElement = document.getElementsByClassName('stat-num')[0];
export const attackValueElement = document.getElementsByClassName('stat-num')[1];
export const defenseValueElement = document.getElementsByClassName('stat-num')[2];
export const speedValueElement = document.getElementsByClassName('stat-num')[3];

export const type1 = document.getElementById('type1');
export const type2 = document.getElementById('type2');

export const idElement = document.getElementsByClassName('dex-number')[0];

export const pokedexDisplay = document.getElementsByClassName('pokedex-display')[0];
export const pokedexError = document.getElementsByClassName('pokedex-error')[0];

export const translateTypes = {
  normal: "Normal",
  fire: "Fogo",
  water: "Água",
  electric: "Elétrico",
  grass: "Grama",
  ice: "Gelo",
  fighting: "Lutador",
  poison: "Veneno",
  ground: "Terra",
  flying: "Voador",
  psychic: "Psíquico",
  bug: "Inseto",
  rock: "Pedra",
  ghost: "Fantasma",
  dragon: "Dragão",
  dark: "Sombrio",
  steel: "Aço",
  fairy: "Fada",
};

export function translateType(type) {
  const chave = String(type).toLowerCase();
  return translateTypes[chave] || type; // devolve o valor que recebeu caso não encontre uma tradução
}
