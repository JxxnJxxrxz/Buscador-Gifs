// ⭐ CLAVE DE API ACTUALIZADA CON LA PROPORCIONADA ⭐
const API_KEY = 'SsUfWxvmb1BfjFR045ewDUGCDaauqSLW'; 

const BASE_URL = 'https://api.giphy.com/v1/gifs/search';
const LIMIT = 12; // Cantidad de GIFs por página

let currentOffset = 0;
let currentQuery = '';
let totalCount = 0;

// Referencias a elementos del DOM
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const resultsContainer = document.getElementById('results-container');
const prevButton = document.getElementById('prev-button');
const nextButton = document.getElementById('next-button');

/**
 * Realiza la búsqueda de GIFs en la API de GIPHY y muestra los resultados.
 * @param {string} query - El término de búsqueda.
 * @param {number} offset - El desplazamiento (para la paginación).
 */
async function searchGifs(query, offset) {
    // ⚠️ La clave Beta que estás usando está limitada a 100 llamadas/hora. 
    // Si excedes este límite, la búsqueda fallará.
    if (!query) {
        alert("Por favor, introduce un término de búsqueda.");
        return;
    }

    // 1. Construir la URL de la API (Método GET)
    const url = `${BASE_URL}?api_key=${API_KEY}&q=${encodeURIComponent(query)}&limit=${LIMIT}&offset=${offset}`;

    try {
        // 2. Realiza el consumo de la API GIF
        const response = await fetch(url);
        
        if (!response.ok) {
            // Manejo de errores HTTP, incluyendo el límite de tasa (rate limit)
            throw new Error(`Error HTTP: ${response.status} - Verifica si excediste el límite de 100 llamadas/hora.`);
        }

        const jsonResponse = await response.json();
        
        // 3. Almacenar el total de resultados para paginación
        totalCount = jsonResponse.pagination.total_count;

        // 4. Mostrar los resultados (Las imágenes mostradas corresponden al tema de la búsqueda)
        displayGifs(jsonResponse.data, query);

        // 5. Actualizar el estado de la paginación (Botones de Paginación)
        updatePaginationButtons();

    } catch (error) {
        console.error("Error al consumir la API de GIPHY:", error);
        resultsContainer.innerHTML = `<p class="error-message">Error al cargar los GIFs: ${error.message}</p>`;
    }
}

/**
 * Procesa la respuesta de la API y muestra los GIFs en el contenedor.
 * @param {Array<Object>} gifs - El array de objetos GIF.
 * @param {string} query - El término de búsqueda original.
 */
function displayGifs(gifs, query) {
    resultsContainer.innerHTML = ''; // Limpia resultados anteriores

    if (gifs.length === 0) {
        resultsContainer.innerHTML = `<p>No se encontraron GIFs para "${query}".</p>`;
        return;
    }

    // Iterar y crear elementos <img> para cada GIF
    gifs.forEach(gif => {
        // Usamos fixed_height para consistencia en el diseño
        const imageUrl = gif.images.fixed_height.url; 
        
        const gifItem = document.createElement('div');
        gifItem.classList.add('gif-item');

        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = gif.title || `GIF relacionado con ${query}`;
        
        gifItem.appendChild(img);
        resultsContainer.appendChild(gifItem);
    });
}

/**
 * Actualiza el estado de los botones de paginación (Habilitado/Deshabilitado).
 */
function updatePaginationButtons() {
    // Deshabilitar "Anterior" si estamos en la primera página
    prevButton.disabled = currentOffset === 0;

    // Deshabilitar "Siguiente" si no hay más resultados
    nextButton.disabled = (currentOffset + LIMIT) >= totalCount;

    // Asegurarse de que al menos haya una búsqueda exitosa para habilitar
    if (totalCount === 0) {
        prevButton.disabled = true;
        nextButton.disabled = true;
    }
}

// --------------------- Manejo de Eventos ---------------------

// Evento principal para iniciar la búsqueda
searchButton.addEventListener('click', () => {
    // Al presionar buscar, reiniciamos la paginación
    currentQuery = searchInput.value.trim();
    currentOffset = 0;
    searchGifs(currentQuery, currentOffset);
});

// Evento para el botón de "Siguiente"
nextButton.addEventListener('click', () => {
    currentOffset += LIMIT;
    searchGifs(currentQuery, currentOffset);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Opcional: desplazar arriba
});

// Evento para el botón de "Anterior"
prevButton.addEventListener('click', () => {
    if (currentOffset > 0) {
        currentOffset -= LIMIT;
        searchGifs(currentQuery, currentOffset);
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Opcional: desplazar arriba
    }
});

// Permite buscar presionando "Enter"
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchButton.click();
    }
});