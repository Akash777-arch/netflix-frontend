// Local proxy endpoint mapping to Netlify function
const API_URL = '/api'; 
const IMG_BASE_URL = 'https://image.tmdb.org/t/p/original';

// Genres mapping as requested
const requests = [
    { title: "Sci-Fi & AI", endpoint: "/discover/movie", params: "&with_genres=878" },
    { title: "Culinary & Food", endpoint: "/discover/movie", params: "&with_genres=528" },
    { title: "Drama", endpoint: "/discover/movie", params: "&with_genres=18" },
    { title: "Horror", endpoint: "/discover/movie", params: "&with_genres=27" },
    { title: "Comedy", endpoint: "/discover/movie", params: "&with_genres=35" }
];

// Fetch data through our secure Netlify Function
async function fetchMovies(endpoint, extraParams = "") {
    try {
        const response = await fetch(`${API_URL}?endpoint=${endpoint}${extraParams}`);
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error("Error fetching movies:", error);
        return [];
    }
}

// Fetch trailer for Hero Section
async function fetchTrailer(movieId) {
    try {
        const response = await fetch(`${API_URL}?endpoint=/movie/${movieId}/videos`);
        const data = await response.json();
        if (data.results && data.results.length > 0) {
            // Find a YouTube trailer
            const trailer = data.results.find(vid => vid.site === 'YouTube' && vid.type === 'Trailer');
            return trailer ? trailer.key : data.results[0].key;
        }
        return null;
    } catch (error) {
        console.error("Error fetching trailer:", error);
        return null;
    }
}

// Build Hero Section
async function buildHeroSection() {
    // Let's use Drama (index 2) to pick a random hero movie
    const movies = await fetchMovies(requests[2].endpoint, requests[2].params);
    const randomMovie = movies[Math.floor(Math.random() * movies.length)];

    document.getElementById('heroTitle').innerText = randomMovie?.title || randomMovie?.name || randomMovie?.original_name;
    document.getElementById('heroDescription').innerText = randomMovie?.overview;
    
    // Set fallback background image
    const heroElement = document.getElementById('hero');
    heroElement.style.backgroundImage = `url(${IMG_BASE_URL}${randomMovie?.backdrop_path})`;

    // Fetch and inject trailer
    const trailerKey = await fetchTrailer(randomMovie.id);
    if (trailerKey) {
        const videoContainer = document.getElementById('heroVideoContainer');
        videoContainer.innerHTML = `
            <iframe 
                src="https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&showinfo=0&rel=0&loop=1&playlist=${trailerKey}" 
                frameborder="0" 
                allow="autoplay; encrypted-media" 
                allowfullscreen>
            </iframe>`;
    }
}

// Build Rows
async function buildRows() {
    const mainContent = document.getElementById('mainContent');

    for (const req of requests) {
        const movies = await fetchMovies(req.endpoint, req.params);
        
        const rowDiv = document.createElement('div');
        rowDiv.classList.add('row');
        
        const title = document.createElement('h2');
        title.innerText = req.title;
        rowDiv.appendChild(title);

        const postersDiv = document.createElement('div');
        postersDiv.classList.add('row-posters');

        movies.forEach(movie => {
            if (movie.backdrop_path) {
                const img = document.createElement('img');
                img.classList.add('row-poster');
                img.src = `${IMG_BASE_URL}${movie.backdrop_path}`;
                img.alt = movie.title;
                img.title = movie.title; // Shows title on hover native tooltip
                postersDiv.appendChild(img);
            }
        });

        rowDiv.appendChild(postersDiv);
        mainContent.appendChild(rowDiv);
    }
}

// Navbar Scroll Effect
window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (window.scrollY > 50) {
        nav.classList.add('black');
    } else {
        nav.classList.remove('black');
    }
});

// Modal Logic
const modal = document.getElementById('loginModal');
const loginBtn = document.getElementById('loginBtn');
const closeModal = document.getElementById('closeModal');

loginBtn.addEventListener('click', () => modal.style.display = 'flex');
closeModal.addEventListener('click', () => modal.style.display = 'none');
window.addEventListener('click', (e) => {
    if (e.target === modal) modal.style.display = 'none';
});
document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Login functionality is UI only in this clone!');
});

// Initialize
buildHeroSection();
buildRows();