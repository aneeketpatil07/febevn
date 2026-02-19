const API_KEY = 'bd4f7ebb';
const BASE_URL = 'https://www.omdbapi.com/';

// DOM Elements
const navbar = document.getElementById('navbar');
const userDisplayName = document.getElementById('user-display-name');
const loader = document.getElementById('loader');
const searchInput = document.getElementById('search-input');
const searchSection = document.getElementById('search-results-section');
const searchRow = document.getElementById('search-results-row');
const modal = document.getElementById('movie-modal');
const modalBody = document.getElementById('modal-body');

// Set User Name
if (auth.isLoggedIn()) {
    const user = auth.getCurrentUser();
    userDisplayName.innerText = user.name;
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Fetch Movies
async function fetchMovies(searchQuery) {
    try {
        showLoader();
        const response = await fetch(`${BASE_URL}?apikey=${API_KEY}&s=${searchQuery}`);
        const data = await response.json();
        hideLoader();
        return data.Search || [];
    } catch (error) {
        console.error('API Error:', error);
        hideLoader();
        return [];
    }
}

// Fetch Movie Details
async function fetchMovieDetails(imdbID) {
    try {
        const response = await fetch(`${BASE_URL}?apikey=${API_KEY}&i=${imdbID}`);
        return await response.json();
    } catch (error) {
        console.error('Details API Error:', error);
        return null;
    }
}

// Show/Hide Loader
function showLoader() { loader.style.display = 'block'; }
function hideLoader() { loader.style.display = 'none'; }

// Render Movie Row
function renderMovies(movies, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    if (movies.length === 0) {
        container.innerHTML = '<p style="padding: 1rem; color: #b3b3b3;">No results found.</p>';
        return;
    }

    movies.forEach(movie => {
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.innerHTML = `
            <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'}" alt="${movie.Title}">
        `;
        card.onclick = () => showModal(movie.imdbID);
        container.appendChild(card);
    });
}

// Show Modal
async function showModal(imdbID) {
    showLoader();
    const movie = await fetchMovieDetails(imdbID);
    hideLoader();

    if (!movie) return;

    modalBody.innerHTML = `
        <div class="modal-poster">
            <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'}" alt="${movie.Title}">
        </div>
        <div class="modal-details">
            <h2 class="modal-title">${movie.Title}</h2>
            <div class="modal-meta">
                <span>${movie.Year}</span>
                <span>${movie.Runtime}</span>
                <span>${movie.imdbRating} IMDB</span>
                <span style="border: 1px solid #666; padding: 0 4px; font-size: 0.8rem;">${movie.Rated}</span>
            </div>
            <p style="margin-bottom: 0.5rem;"><strong>Genre:</strong> ${movie.Genre}</p>
            <p style="margin-bottom: 0.5rem;"><strong>Director:</strong> ${movie.Director}</p>
            <p style="margin-bottom: 1rem;"><strong>Actors:</strong> ${movie.Actors}</p>
            <hr style="border: 0; border-top: 1px solid #333; margin-bottom: 1rem;">
            <p class="modal-plot">${movie.Plot}</p>
            <div style="margin-top: 2rem; display: flex; gap: 1rem;">
                <button class="btn btn-primary"><i class="fa fa-play"></i> Play</button>
                <button class="btn btn-outline"><i class="fa fa-plus"></i> My List</button>
            </div>
        </div>
    `;
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // Prevent scroll
}

// Close Modal
function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

// Search functionality
searchInput.addEventListener('keypress', async (e) => {
    if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) {
            searchSection.style.display = 'block';
            const results = await fetchMovies(query);
            renderMovies(results, 'search-results-row');
            searchSection.scrollIntoView({ behavior: 'smooth' });
        } else {
            searchSection.style.display = 'none';
        }
    }
});

// Initialize Home Page
async function initHome() {
    // 1. Featured Hero Movie (Inception)
    const heroMovie = await fetchMovieDetails('tt0133093'); // The Matrix
    if (heroMovie) {
        document.getElementById('hero').style.backgroundImage = `url(${heroMovie.Poster})`;
        document.getElementById('hero-title').innerText = heroMovie.Title;
        document.getElementById('hero-plot').innerText = heroMovie.Plot;
    }

    // 2. Fetch category movies
    const trending = await fetchMovies('batman');
    const action = await fetchMovies('avengers');
    const comedy = await fetchMovies('friends');
    const drama = await fetchMovies('love');

    renderMovies(trending, 'trending-row');
    renderMovies(action, 'action-row');
    renderMovies(comedy, 'comedy-row');
    renderMovies(drama, 'drama-row');
}

if (window.location.pathname.includes('home.html')) {
    initHome();
}
