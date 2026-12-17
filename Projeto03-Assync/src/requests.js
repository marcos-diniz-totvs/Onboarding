export async function fetchPokemonData(pokemonId) {

    if(!Number.isNaN(Number(pokemonId)))
        pokemonId = Number(pokemonId);
    const url = `https://pokeapi.co/api/v2/pokemon/${pokemonId}`;
    const options = {method: 'GET'};

    try {
        const response = await fetch(url, options);

        if(!response.ok) { // se o status code não for 2XX, então é um erro

            throw new Error(`Erro ao buscar dados do Pokémon. Status code: ${response.status}`);
            // erros mais prováveis são 404 (Not Found) e 500 (Internal Server Error)
            // o throw new Error() cria um objeto de erro que é lançado para ser capturado pelo catch, só que aqui tem status code
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error(error);
        throw error;
        // erros no fetch com catch só são considerados os que não tem status code
        // erros como 404 ou 500 não são considerados erros, então é necessário tratar isso com if (!response.ok)
    }
}