// ==========================================
// IMPORTANT: ENTER YOUR PEXELS API KEY HERE
// ==========================================
const PEXELS_API_KEY = 'zqaSobVYyg4Oq3nMpDIzV4x4DtkIL9QeYP6xMTqdES8nnTi0MNchipd1';

// State
let currentQuery = 'curated';
let currentOrientation = 'all'; // all, landscape, portrait
let currentPage = 1;
const perPage = 15;
let isFetching = false;

// DOM Elements
const gallery = document.getElementById('gallery');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const loader = document.getElementById('loader');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const tabs = document.querySelectorAll('.tab');
const catBtns = document.querySelectorAll('.cat-btn');

// Modal Elements
const modal = document.getElementById('imageModal');
const modalImage = document.getElementById('modalImage');
const closeModal = document.querySelector('.close-modal');
const downloadBtn = document.getElementById('downloadBtn');

// Fetch Wallpapers
async function fetchWallpapers(query, page = 1, append = false) {
    if (!PEXELS_API_KEY || PEXELS_API_KEY === 'YOUR_API_KEY_HERE') {
        alert("Please set your PEXELS_API_KEY in app.js first!");
        return;
    }

    if (isFetching) return;
    isFetching = true;

    if (!append) {
        gallery.innerHTML = '';
        loader.classList.remove('hidden');
        loadMoreBtn.classList.add('hidden');
    }

    let url = `https://api.pexels.com/v1/search?query=${query}&per_page=${perPage}&page=${page}`;
    if (query === 'curated') {
        url = `https://api.pexels.com/v1/curated?per_page=${perPage}&page=${page}`;
    }

    if (currentOrientation !== 'all') {
        url += `&orientation=${currentOrientation}`;
    }

    try {
        const response = await fetch(url, {
            headers: {
                Authorization: PEXELS_API_KEY
            }
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        renderWallpapers(data.photos);

        if (data.next_page) {
            loadMoreBtn.classList.remove('hidden');
        } else {
            loadMoreBtn.classList.add('hidden');
        }

    } catch (error) {
        console.error('Failed to fetch wallpapers:', error);
        if (!append) gallery.innerHTML = '<p style="text-align:center; grid-column:1/-1;">Failed to load wallpapers. Check your API key.</p>';
    } finally {
        loader.classList.add('hidden');
        isFetching = false;
    }
}

// Render Wallpapers to DOM
function renderWallpapers(photos) {
    photos.forEach(photo => {
        const card = document.createElement('div');
        card.className = 'image-card';
        card.innerHTML = `
            <img src="${photo.src.large}" alt="${photo.alt || 'Wallpaper'}" loading="lazy">
            <div class="overlay">
                <span class="photographer">${photo.photographer}</span>
                <button class="download-icon" aria-label="View Image" data-id="${photo.id}">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                </button>
            </div>
        `;

        // Image Click for Modal
        card.addEventListener('click', (e) => {
            if (e.target.closest('.download-icon')) return; // Ignore if clicked on download button
            openModal(photo.src.original, photo.src.original); // You'd ideally trigger actual download here
        });

        // Download Icon Click
        const dBtn = card.querySelector('.download-icon');
        dBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openModal(photo.src.large2x, photo.src.original);
        });

        gallery.appendChild(card);
    });
}

// Event Listeners for Search
searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) {
        currentQuery = query;
        currentPage = 1;
        fetchWallpapers(currentQuery, currentPage);
        resetActiveCategories();
    }
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

// Event Listeners for Orientation Tabs
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentOrientation = tab.dataset.orientation;
        currentPage = 1;
        fetchWallpapers(currentQuery, currentPage);
    });
});

// Event Listeners for Category Buttons
catBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        resetActiveCategories();
        btn.classList.add('active');
        currentQuery = btn.dataset.query;
        searchInput.value = '';
        currentPage = 1;
        fetchWallpapers(currentQuery, currentPage);
    });
});

function resetActiveCategories() {
    catBtns.forEach(btn => btn.classList.remove('active'));
}

// Event Listener for Load More
loadMoreBtn.addEventListener('click', () => {
    currentPage++;
    fetchWallpapers(currentQuery, currentPage, true);
});

// Modal Logic
function openModal(imgSrc, downloadUrl) {
    modalImage.src = imgSrc;
    // Pexels requires a specific download tracking link if making a real app, 
    // but direct link works for this demo.
    downloadBtn.href = downloadUrl; 
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

closeModal.addEventListener('click', () => {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }
});

// Initial Load
fetchWallpapers(currentQuery, currentPage);

// Theme Toggle Logic
const themeToggleBtn = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
let currentTheme = localStorage.getItem('theme') || 'dark';

function setTheme(theme) {
    if (theme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
        themeIcon.innerHTML = '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>';
    } else {
        document.documentElement.removeAttribute('data-theme');
        themeIcon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
    }
    localStorage.setItem('theme', theme);
    currentTheme = theme;
}

// Initialize Theme
setTheme(currentTheme);

themeToggleBtn.addEventListener('click', () => {
    setTheme(currentTheme === 'dark' ? 'light' : 'dark');
});

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then(registration => {
            console.log('SW registered: ', registration);
        }).catch(registrationError => {
            console.log('SW registration failed: ', registrationError);
        });
    });
}

// Authentication Logic
const loginModal = document.getElementById('loginModal');
const signInBtn = document.getElementById('signInBtn');
const signOutBtn = document.getElementById('signOutBtn');
const userMenu = document.getElementById('userMenu');
const userNameDisplay = document.getElementById('userName');
const loginForm = document.getElementById('loginForm');
const closeLoginBtn = document.querySelector('.close-login');

function updateAuthUI() {
    const user = JSON.parse(localStorage.getItem('lumina_user'));
    if (user) {
        signInBtn.classList.add('hidden');
        userMenu.classList.remove('hidden');
        userNameDisplay.textContent = user.email.split('@')[0]; // simple username from email
    } else {
        signInBtn.classList.remove('hidden');
        userMenu.classList.add('hidden');
    }
}

// Open Login Modal
signInBtn.addEventListener('click', () => {
    loginModal.classList.remove('hidden');
});

// Close Login Modal
closeLoginBtn.addEventListener('click', () => {
    loginModal.classList.add('hidden');
});

loginModal.addEventListener('click', (e) => {
    if (e.target === loginModal) {
        loginModal.classList.add('hidden');
    }
});

// Handle Login Submit
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    
    // Mock successful login
    const user = { email: email, token: 'mock_token_123' };
    localStorage.setItem('lumina_user', JSON.stringify(user));
    
    loginModal.classList.add('hidden');
    loginForm.reset();
    updateAuthUI();
});

// Handle Sign Out
signOutBtn.addEventListener('click', () => {
    localStorage.removeItem('lumina_user');
    updateAuthUI();
});

// Init Auth UI
updateAuthUI();
