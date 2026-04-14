// ===== STATE =====
let currentPage = 'home';
let sectorFilter = 'All';
let sizeFilter = 'All';
let mapInstance = null;

// ===== ROUTER =====
function navigate(page, projectId) {
  window.scrollTo(0, 0);

  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  currentPage = page;

  // Update SEO
  updateSEO(page, projectId);

  // Update navbar state
  const navbar = document.getElementById('navbar');
  if (page === 'home') {
    navbar.classList.add('home-page');
    navbar.classList.remove('not-home');
  } else {
    navbar.classList.remove('home-page');
    navbar.classList.add('not-home');
  }

  // Close mobile drawer
  closeMobileDrawer();

  // Update active nav links
  document.querySelectorAll('[data-page]').forEach(link => {
    link.classList.toggle('active', link.dataset.page === page);
  });

  // Show page
  if (page === 'detail' && projectId) {
    renderDetail(projectId);
    document.getElementById('page-detail').classList.add('active');
  } else {
    const el = document.getElementById('page-' + page);
    if (el) el.classList.add('active');
  }

  // Page-specific init
  if (page === 'home') renderFeatured();
  if (page === 'projects') renderMasonry();
  if (page === 'contact') initMap();

  // Trigger animations
  setTimeout(() => observeAnimations(), 100);
}

function updateSEO(page, projectId) {
  const titles = {
    home: 'Home | HARSHS CONSTRUCTIONS',
    about: 'About Us | HARSHS CONSTRUCTIONS',
    projects: 'Our Projects | HARSHS CONSTRUCTIONS',
    contact: 'Contact Us | HARSHS CONSTRUCTIONS',
  };
  if (page === 'detail' && projectId) {
    const p = projects.find(x => x.id === projectId);
    document.title = p ? `${p.name} | HARSHS CONSTRUCTIONS` : 'Project | HARSHS CONSTRUCTIONS';
  } else {
    document.title = titles[page] || 'HARSHS CONSTRUCTIONS';
  }
}

// ===== NAVBAR =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// Mobile toggle
const mobileToggle = document.getElementById('mobile-toggle');
const mobileDrawer = document.getElementById('mobile-drawer');
const menuIcon = document.getElementById('menu-icon');
const closeIcon = document.getElementById('close-icon');

mobileToggle.addEventListener('click', () => {
  const isOpen = mobileDrawer.classList.contains('open');
  if (isOpen) {
    closeMobileDrawer();
  } else {
    openMobileDrawer();
  }
});

function openMobileDrawer() {
  mobileDrawer.classList.add('open');
  menuIcon.style.display = 'none';
  closeIcon.style.display = 'block';
  document.body.style.overflow = 'hidden';
}
function closeMobileDrawer() {
  mobileDrawer.classList.remove('open');
  menuIcon.style.display = 'block';
  closeIcon.style.display = 'none';
  document.body.style.overflow = '';
}

// ===== HOME: FEATURED PROJECTS =====
function renderFeatured() {
  const grid = document.getElementById('featured-grid');
  if (!grid) return;
  const featured = projects.slice(0, 3);
  grid.innerHTML = featured.map(p => `
    <div class="project-card fade-up" onclick="navigate('detail','${p.id}')">
      <img src="${p.images[0]}" alt="${p.name}" loading="lazy" />
      <div class="project-card-overlay">
        <span class="sector">${p.sector}</span>
        <h3>${p.name}</h3>
      </div>
    </div>
  `).join('');
}

// ===== PROJECTS PAGE =====
function renderMasonry() {
  const grid = document.getElementById('masonry-grid');
  const noResults = document.getElementById('no-results');
  if (!grid) return;

  const filtered = projects.filter(p => {
    const matchSector = sectorFilter === 'All' || p.sector === sectorFilter;
    const matchSize = sizeFilter === 'All' || p.size === sizeFilter;
    return matchSector && matchSize;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '';
    noResults.style.display = 'block';
  } else {
    noResults.style.display = 'none';
    grid.innerHTML = filtered.map(p => `
      <div class="masonry-item" onclick="navigate('detail','${p.id}')">
        <img src="${p.images[0]}" alt="${p.name}" loading="lazy" />
        <div class="masonry-overlay">
          <span class="sector">${p.sector}</span>
          <h3>${p.name}</h3>
        </div>
      </div>
    `).join('');
  }
}

// Sector filter buttons
document.getElementById('sector-filters').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  sectorFilter = btn.dataset.filter;
  document.querySelectorAll('#sector-filters button').forEach(b => b.classList.toggle('active', b === btn));
  renderMasonry();
});

// Size filter buttons
document.getElementById('size-filters').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  sizeFilter = btn.dataset.size;
  document.querySelectorAll('#size-filters button').forEach(b => b.classList.toggle('active', b === btn));
  renderMasonry();
});

function clearFilters() {
  sectorFilter = 'All';
  sizeFilter = 'All';
  document.querySelectorAll('#sector-filters button').forEach(b => b.classList.toggle('active', b.dataset.filter === 'All'));
  document.querySelectorAll('#size-filters button').forEach(b => b.classList.toggle('active', b.dataset.size === 'All'));
  renderMasonry();
}

// ===== PROJECT DETAIL =====
function renderDetail(id) {
  const project = projects.find(p => p.id === id);
  const container = document.getElementById('detail-content');

  if (!project) {
    container.innerHTML = `
      <div class="not-found">
        <h1>Project Not Found</h1>
        <button onclick="navigate('projects')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          Back to Projects
        </button>
      </div>`;
    return;
  }

  const galleryImgs = project.images.slice(1).map((img, i) => `
    <div class="fade-up"><img src="${img}" alt="${project.name} detail ${i + 1}" loading="lazy" /></div>
  `).join('');

  const materialsList = project.specs.materials.map(m => `<li>${m}</li>`).join('');

  container.innerHTML = `
    <section class="detail-hero">
      <img src="${project.images[0]}" alt="${project.name}" />
      <div class="detail-hero-overlay"></div>
      <div class="detail-hero-content container">
        <a href="#" onclick="navigate('projects');return false;" class="back-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          All Projects
        </a>
        <h1>${project.name}</h1>
        <div class="detail-meta">
          <span>${project.location}</span>
          <span class="dot">•</span>
          <span>${project.sector}</span>
          <span class="dot">•</span>
          <span>${project.year}</span>
        </div>
      </div>
    </section>

    <section class="detail-body">
      <div class="container">
        <div class="detail-grid">
          <div class="detail-main">
            <h2>The Vision</h2>
            <p>${project.description}</p>
            <div class="gallery">${galleryImgs}</div>
          </div>
          <div class="detail-sidebar">
            <div class="specs-box">
              <h3>Project Details</h3>
              <div class="spec-item">
                <span class="spec-label">Client</span>
                <span class="spec-value">${project.specs.client}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Area</span>
                <span class="spec-value">${project.area}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Duration</span>
                <span class="spec-value">${project.specs.duration}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Budget</span>
                <span class="spec-value">${project.specs.budget}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Key Materials</span>
                <ul class="materials-list">${materialsList}</ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

// ===== CONTACT FORM =====
const contactForm = document.getElementById('contact-form');
const submitBtn = document.getElementById('submit-btn');
const successMsg = document.getElementById('success-msg');

contactForm.addEventListener('submit', e => {
  e.preventDefault();
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  setTimeout(() => {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Inquiry';
    contactForm.reset();
    contactForm.style.display = 'none';
    successMsg.style.display = 'block';

    setTimeout(() => {
      successMsg.style.display = 'none';
      contactForm.style.display = 'block';
    }, 5000);
  }, 1500);
});

// ===== MAP =====
function initMap() {
  const mapEl = document.getElementById('map');
  if (!mapEl || mapInstance) return;

  setTimeout(() => {
    mapInstance = L.map('map').setView([13.0418, 80.2341], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(mapInstance);

    L.icon({
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
    });

    L.marker([13.0418, 80.2341])
      .addTo(mapInstance)
      .bindPopup('<strong style="font-family:serif">HARSHS CONSTRUCTIONS</strong><br><small>42 Anna Salai, Chennai</small>');
  }, 200);
}

// ===== SCROLL ANIMATIONS =====
function observeAnimations() {
  const elements = document.querySelectorAll('.fade-up, .fade-left, .fade-right');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    elements.forEach(el => observer.observe(el));
  } else {
    elements.forEach(el => el.classList.add('visible'));
  }
}

// ===== INIT =====
document.getElementById('year').textContent = new Date().getFullYear();
navigate('home');
