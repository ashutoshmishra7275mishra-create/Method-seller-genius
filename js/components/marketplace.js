import DB from '../data.js';
import { formatPrice, renderStars, showToast } from '../utils.js';

export default class MarketplaceComponent {
  constructor(app) {
    this.app = app;
    this.currentCategory = "All";
    this.searchQuery = "";
  }

  render(container) {
    container.innerHTML = `
      <div class="animated-view">
        <div class="hero">
          <h1>Find the Ultimate <span>Methods</span> to Hack Success</h1>
          <p>Browse elite guides, code patterns, gaming routes, and algorithmic trading scripts created by top Geniuses.</p>
        </div>

        <div class="search-filter-bar">
          <div class="search-wrapper">
            <i class="fas fa-search"></i>
            <input type="text" id="market-search" class="search-input" placeholder="Search methods, authors, tags..." value="${this.searchQuery}">
          </div>
          
          <div class="filters-wrapper">
            ${["All", "Coding", "Finance", "Gaming", "Productivity"].map(cat => `
              <button class="filter-chip ${this.currentCategory === cat ? 'active' : ''}" data-category="${cat}">
                ${cat}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="methods-grid" id="methods-grid">
          <!-- Dynamically Rendered -->
        </div>
      </div>

      <!-- Detail Modal Shell -->
      <div class="modal-overlay" id="detail-modal">
        <div class="modal-content glass-panel" id="detail-modal-body">
          <!-- Modal content goes here -->
        </div>
      </div>
    `;

    this.renderGrid();
    this.attachEvents();
  }

  renderGrid() {
    const grid = document.getElementById("methods-grid");
    if (!grid) return;

    const methods = DB.getMethods();
    const purchasedIds = DB.getPurchasedIds();

    const filtered = methods.filter(m => {
      const matchesCategory = this.currentCategory === "All" || m.category === this.currentCategory;
      const matchesSearch = m.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                            m.description.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                            m.creator.name.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <i class="fas fa-search-minus"></i>
          <h3>No Methods Found</h3>
          <p>Try resetting your search query or choosing another category.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(m => {
      const isUnlocked = purchasedIds.includes(m.id);
      return `
        <div class="glass-panel method-card" data-id="${m.id}">
          <div class="card-header">
            <span class="card-category">${m.category}</span>
            <div class="card-rating">
              ${renderStars(m.rating)}
              <span>(${m.rating})</span>
            </div>
          </div>
          <h3>${m.title}</h3>
          <p class="description">${m.description}</p>
          <div class="card-meta">
            <div class="author-info">
              <div class="author-avatar">${m.creator.avatar}</div>
              <span class="author-name">${m.creator.name}</span>
            </div>
            <span class="card-price">${isUnlocked ? 'Unlocked' : formatPrice(m.price)}</span>
          </div>
        </div>
      `;
    }).join('');

    // Attach click events to cards
    grid.querySelectorAll('.method-card').forEach(card => {
      card.addEventListener('click', () => {
        const methodId = card.getAttribute('data-id');
        this.openDetailModal(methodId);
      });
    });
  }

  attachEvents() {
    // Search input event
    const searchInput = document.getElementById("market-search");
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        this.renderGrid();
      });
    }

    // Category chips
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.currentCategory = chip.getAttribute('data-category');
        this.renderGrid();
      });
    });
  }

  openDetailModal(id) {
    const modal = document.getElementById("detail-modal");
    const modalBody = document.getElementById("detail-modal-body");
    if (!modal || !modalBody) return;

    const methods = DB.getMethods();
    const method = methods.find(m => m.id === id);
    if (!method) return;

    const purchasedIds = DB.getPurchasedIds();
    const isUnlocked = purchasedIds.includes(id);

    modalBody.innerHTML = `
      <button class="close-modal" id="close-modal-btn"><i class="fas fa-times"></i></button>
      <div class="detail-modal-header">
        <div>
          <span class="detail-modal-category">${method.category}</span>
          <h2 class="detail-modal-title">${method.title}</h2>
        </div>
      </div>
      <div class="detail-stats">
        <div class="detail-stat-item">
          <i class="fas fa-star"></i>
          <span>${method.rating} Rating</span>
        </div>
        <div class="detail-stat-item">
          <i class="fas fa-shopping-cart"></i>
          <span>${method.sales} Sales</span>
        </div>
        <div class="detail-stat-item">
          <i class="fas fa-tachometer-alt"></i>
          <span>${method.difficulty} Difficulty</span>
        </div>
        <div class="detail-stat-item">
          <i class="fas fa-layer-group"></i>
          <span>${method.steps.length} Steps</span>
        </div>
      </div>
      <p class="detail-description">${method.description}</p>
      
      <div class="modal-actions">
        <div class="modal-price-tag">
          <span class="price-label">Price</span>
          <span class="price-value">${isUnlocked ? 'Purchased' : formatPrice(method.price)}</span>
        </div>
        <div class="modal-btn-group">
          ${isUnlocked 
            ? `<button class="btn btn-success" id="read-method-btn"><i class="fas fa-book-open"></i> Read Method</button>` 
            : `<button class="btn btn-primary" id="unlock-method-btn"><i class="fas fa-lock-open"></i> Unlock Method</button>`
          }
          <button class="btn btn-secondary" id="cancel-modal-btn">Cancel</button>
        </div>
      </div>
    `;

    // Activate modal overlay (shows fade in + scaling animation)
    modal.classList.add('active');

    // Close buttons
    const closeBtn = document.getElementById("close-modal-btn");
    const cancelBtn = document.getElementById("cancel-modal-btn");
    const closeModal = () => modal.classList.remove('active');

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    // Interaction buttons
    if (isUnlocked) {
      document.getElementById("read-method-btn").addEventListener('click', () => {
        closeModal();
        window.location.hash = `#reader?id=${id}`;
      });
    } else {
      document.getElementById("unlock-method-btn").addEventListener('click', () => {
        DB.purchaseMethod(id);
        showToast(`Successfully unlocked: ${method.title}`, 'success');
        closeModal();
        this.renderGrid(); // Refresh cards in grid
        // Switch view automatically to reader
        setTimeout(() => {
          window.location.hash = `#reader?id=${id}`;
        }, 300);
      });
    }
  }
}
