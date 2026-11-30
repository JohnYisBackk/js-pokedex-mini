"use strict";

lucide.createIcons();

/* ========================================== */
/* SELECT ELEMENTS */
/* ========================================== */

// NAVIGATION
const navLinks = document.querySelectorAll(".nav-link");

// THEME
const themeBtn = document.querySelector("#themeBtn");

// SEARCH & FILTERS
const searchInput = document.querySelector("#searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");

// POKEMON LIBRARY
const pokemonGrid = document.querySelector("#pokemonGrid");
const pokemonCountValue = document.querySelector("#pokemonCountValue");

// POKEMON MODAL
const pokemonModalOverlay = document.querySelector("#pokemonModalOverlay");
const pokemonModal = document.querySelector("#pokemonModal");
const modalContent = document.querySelector("#modalContent");
const modalCloseBtn = document.querySelector("#modalCloseBtn");

/* ========================================== */
/* DATA / STATE */
/* ========================================== */

const API_URL = "https://pokeapi.co/api/v2/pokemon";
const POKEMON_LIMIT = 30;

let pokemons = [];
let favorites = [];

let activeType = "all";
let searchQuery = "";
let showFavorites = false;

/* ========================================== */
/* API - FETCH POKEMONS */
/* ========================================== */

async function fetchPokemons() {
  try {
    const response = await fetch(`${API_URL}?limit=${POKEMON_LIMIT}&offset=0`);

    if (!response.ok) {
      throw new Error("Failed to fetch pokemons...");
    }

    const data = await response.json();

    const promises = data.results.map(async (pokemon) => {
      const response = await fetch(pokemon.url);

      if (!response.ok) {
        throw new Error(`Failed to fetch ${pokemon.name}`);
      }

      return response.json();
    });

    pokemons = await Promise.all(promises);

    renderPokemons();
  } catch (error) {
    console.error("Failed to fetch pokemons...", error);
  }
}

/* ========================================== */
/* SAVE / LOAD DATA */
/* ========================================== */

function saveData() {
  localStorage.setItem("pokedexMiniData", JSON.stringify(favorites));
}

function loadData() {
  try {
    const storedData = localStorage.getItem("pokedexMiniData");

    if (!storedData) return;

    const parsedData = JSON.parse(storedData);

    if (Array.isArray(parsedData)) {
      favorites = parsedData;
    }
  } catch (error) {
    console.error("Failed to load data...", error);
  }
}

/* ========================================== */
/* THEME */
/* ========================================== */

function toggleTheme() {
  const isLight = document.body.classList.toggle("light-theme");

  localStorage.setItem("pokedexMiniTheme", isLight ? "light" : "dark");

  themeBtn.setAttribute("aria-pressed", String(isLight));
}

function loadTheme() {
  const savedTheme = localStorage.getItem("pokedexMiniTheme");

  const isLight = savedTheme === "light";

  document.body.classList.toggle("light-theme", isLight);

  themeBtn.setAttribute("aria-pressed", String(isLight));
}

/* ========================================== */
/* STICKY HEADER */
/* ========================================== */

function updateHeader() {
  const header = document.querySelector(".header");

  header.classList.toggle("scrolled", window.scrollY > 50);
}

/* ========================================== */
/* NAVIGATION */
/* ========================================== */

function activeNavigate(link) {
  navLinks.forEach((navLink) => {
    navLink.classList.remove("active");
  });

  link.classList.add("active");

  showFavorites = link.textContent.trim().toLowerCase() === "favorites";

  renderPokemons();
}

/* ========================================== */
/* SEARCH & FILTERS */
/* ========================================== */

function filterPokemons() {
  return pokemons.filter((pokemon) => {
    const matchesName = pokemon.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    const matchesType =
      activeType === "all" ||
      pokemon.types.some((item) => item.type.name === activeType);

    const matchesFavorite = !showFavorites || favorites.includes(pokemon.id);

    return matchesName && matchesType && matchesFavorite;
  });
}

function changeType(button) {
  activeType = button.dataset.type;

  filterButtons.forEach((item) => {
    item.classList.remove("active");
  });

  button.classList.add("active");

  renderPokemons();
}

/* ========================================== */
/* FAVORITES */
/* ========================================== */

function toggleFavorites(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter((item) => item !== id);
  } else {
    favorites.push(id);
  }

  saveData();
  renderPokemons();
}

/* ========================================== */
/* RENDER POKEMONS */
/* ========================================== */

function renderPokemons() {
  pokemonGrid.innerHTML = "";

  const filteredPokemons = filterPokemons();

  filteredPokemons.forEach((pokemon) => {
    const card = document.createElement("div");
    card.className = "pokemon-card";

    const isFavorite = favorites.includes(pokemon.id);

    const image = pokemon.sprites.other["official-artwork"].front_default;
    const type = pokemon.types[0].type.name;

    card.innerHTML = `
  <button
    type="button"
    class="pokemon-favorite-btn ${isFavorite ? "active" : ""}"
    data-id="${pokemon.id}"
    aria-label="Toggle favorite"
  >
    <i data-lucide="heart"></i>
  </button>

  <div class="pokemon-image">
    <img src="${image}" alt="${pokemon.name}" />
  </div>

  <div class="pokemon-info">
    <span class="pokemon-number">#${String(pokemon.id).padStart(2, "0")}</span>

    <h3>${pokemon.name}</h3>

    <span class="pokemon-type" data-type="${type}">${type}</span>
  </div>

  <button
    type="button"
    class="pokemon-details-btn"
    data-id="${pokemon.id}"
  >
    <i data-lucide="eye"></i>
    View Details
  </button>
    `;

    pokemonGrid.appendChild(card);
  });

  pokemonCountValue.textContent = `${filteredPokemons.length} Results`;

  lucide.createIcons();
}

/* ========================================== */
/* POKEMON DETAILS MODAL */
/* ========================================== */

function openPokemonModal(id) {
  const pokemon = pokemons.find((item) => item.id === id);

  if (!pokemon) return;

  const image = pokemon.sprites.other["official-artwork"].front_default;

  const types = pokemon.types
    .map(
      (item) => `
        <span class="pokemon-type" data-type="${item.type.name}">
          ${item.type.name}
        </span>
      `,
    )
    .join("");

  const hp =
    pokemon.stats.find((item) => item.stat.name === "hp")?.base_stat ?? 0;
  const attack =
    pokemon.stats.find((item) => item.stat.name === "attack")?.base_stat ?? 0;
  const defense =
    pokemon.stats.find((item) => item.stat.name === "defense")?.base_stat ?? 0;
  const speed =
    pokemon.stats.find((item) => item.stat.name === "speed")?.base_stat ?? 0;

  modalContent.innerHTML = `
    <div class="modal-pokemon-top">
      <div class="modal-pokemon-image">
        <img src="${image}" alt="${pokemon.name}" />
      </div>

      <div class="modal-pokemon-info">
        <span class="pokemon-number">
          #${String(pokemon.id).padStart(2, "0")}
        </span>

        <h2>${pokemon.name}</h2>

        <div class="modal-pokemon-types">
          ${types}
        </div>
      </div>
    </div>

    <div class="modal-section">
      <h3>Base Stats</h3>

      <div class="modal-stats">
        <div class="stat-row">
          <span>HP</span>
          <div class="stat-track">
            <div class="stat-fill hp" style="width: ${Math.min((hp / 255) * 100, 100)}%"></div>
          </div>
          <strong>${hp}</strong>
        </div>

        <div class="stat-row">
          <span>Attack</span>
          <div class="stat-track">
            <div class="stat-fill attack" style="width: ${Math.min((attack / 255) * 100, 100)}%"></div>
          </div>
          <strong>${attack}</strong>
        </div>

        <div class="stat-row">
          <span>Defense</span>
          <div class="stat-track">
            <div class="stat-fill defense" style="width: ${Math.min((defense / 255) * 100, 100)}%"></div>
          </div>
          <strong>${defense}</strong>
        </div>

        <div class="stat-row">
          <span>Speed</span>
          <div class="stat-track">
            <div class="stat-fill speed" style="width: ${Math.min((speed / 255) * 100, 100)}%"></div>
          </div>
          <strong>${speed}</strong>
        </div>
      </div>
    </div>

    <div class="modal-section">
      <h3>Physical Information</h3>

      <div class="modal-physical">
        <div class="physical-item">
          <span>Height</span>
          <strong>${pokemon.height / 10} m</strong>
        </div>

        <div class="physical-item">
          <span>Weight</span>
          <strong>${pokemon.weight / 10} kg</strong>
        </div>
      </div>
    </div>
  `;

  pokemonModalOverlay.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closePokemonModal() {
  pokemonModalOverlay.classList.remove("active");
  document.body.style.overflow = "";
}

/* ========================================== */
/* EVENT LISTENERS */
/* ========================================== */

themeBtn.addEventListener("click", toggleTheme);

window.addEventListener("scroll", updateHeader, { passive: true });

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();

    activeNavigate(link);
  });
});

searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value.trim();

  renderPokemons();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    changeType(button);
  });
});

pokemonGrid.addEventListener("click", (event) => {
  const favoriteBtn = event.target.closest(".pokemon-favorite-btn");
  const detailsBtn = event.target.closest(".pokemon-details-btn");

  if (favoriteBtn) {
    const id = Number(favoriteBtn.dataset.id);
    toggleFavorites(id);
    return;
  }

  if (detailsBtn) {
    const id = Number(detailsBtn.dataset.id);
    openPokemonModal(id);
  }
});

modalCloseBtn.addEventListener("click", closePokemonModal);

pokemonModalOverlay.addEventListener("click", (event) => {
  if (event.target === pokemonModalOverlay) {
    closePokemonModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    pokemonCountValue.classList.contains("active")
  ) {
    closePokemonModal();
  }
});

/* ========================================== */
/* INITIALIZE APP */
/* ========================================== */

function initApp() {
  loadData();
  loadTheme();
  updateHeader();
  fetchPokemons();
}

initApp();
