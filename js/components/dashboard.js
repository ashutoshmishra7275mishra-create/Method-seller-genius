import DB from '../data.js';
import { formatPrice, renderSVGChart } from '../utils.js';

export default class DashboardComponent {
  constructor(app) {
    this.app = app;
  }

  render(container) {
    const stats = DB.getSellerStats();
    const purchasedIds = DB.getPurchasedIds();
    const methods = DB.getMethods();

    // Separate purchased methods and user-created methods (we assume user-created methods are those not in the default seed unless we want to filter, let's show all items list)
    const purchasedMethods = methods.filter(m => purchasedIds.includes(m.id));
    const createdMethods = methods.filter(m => m.creator.name === "DevGenius"); // Mock current user as DevGenius

    container.innerHTML = `
      <div class="animated-view">
        <div class="dashboard-header" style="margin-bottom: 30px;">
          <div>
            <h1 style="font-size: 36px; margin-bottom: 5px;">Seller <span>Analytics Studio</span></h1>
            <p style="color: var(--text-muted);">Monitor your listings, client reviews, and income metrics.</p>
          </div>
        </div>

        <!-- Metric Cards -->
        <div class="dashboard-stats-row">
          <div class="glass-panel dash-stat-card">
            <span class="dash-stat-label">Total Earnings</span>
            <div class="dash-stat-val gain">${formatPrice(stats.earnings)}</div>
            <div class="dash-stat-sub"><i class="fas fa-caret-up"></i> +12% this month</div>
          </div>
          <div class="glass-panel dash-stat-card">
            <span class="dash-stat-label">Method Views</span>
            <div class="dash-stat-val">${stats.views.toLocaleString()}</div>
            <div class="dash-stat-sub"><i class="fas fa-caret-up"></i> +8.4% this week</div>
          </div>
          <div class="glass-panel dash-stat-card">
            <span class="dash-stat-label">Conversion Rate</span>
            <div class="dash-stat-val" style="color: var(--accent-secondary);">${stats.conversion}%</div>
            <div class="dash-stat-sub"><i class="fas fa-caret-up"></i> +0.6% vs last week</div>
          </div>
        </div>

        <div class="dashboard-grid">
          <!-- Left side: Analytics Chart -->
          <div class="glass-panel" style="display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <h3>Earnings Overview</h3>
              <p style="color: var(--text-muted); font-size: 13px;">Cumulative sales revenue progression</p>
            </div>
            
            <div class="chart-container" id="earnings-chart-container">
              <!-- Rendered via SVG helper -->
            </div>
            
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted); padding: 0 10px;">
              <span>Jan</span>
              <span>Feb</span>
              <span>Mar</span>
              <span>Apr</span>
              <span>May</span>
              <span>Jun</span>
            </div>
          </div>

          <!-- Right side: Creator Listings -->
          <div class="glass-panel">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
              <div>
                <h3>My Method Listings</h3>
                <p style="color: var(--text-muted); font-size: 13px;">Methods you have published on the marketplace</p>
              </div>
              <button class="btn btn-secondary btn-sm" id="create-method-shortcut">
                <i class="fas fa-plus"></i> New Listing
              </button>
            </div>

            <div class="list-items">
              ${createdMethods.length === 0 ? `
                <div class="empty-state">
                  <i class="fas fa-box-open"></i>
                  <p>You haven't listed any methods yet.</p>
                </div>
              ` : createdMethods.map(m => `
                <div class="list-item">
                  <div class="item-info">
                    <h4>${m.title}</h4>
                    <p>${m.category} • ${m.difficulty} • ${m.steps.length} Steps</p>
                  </div>
                  <div style="text-align: right;">
                    <div style="font-weight: 600; color: var(--success);">${formatPrice(m.price)}</div>
                    <div style="font-size: 12px; color: var(--text-muted);">${m.sales} Sales</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Buyer Library -->
        <div class="glass-panel" style="margin-top: 30px;">
          <h3 style="margin-bottom: 15px;"><i class="fas fa-book-reader" style="color: var(--accent-secondary); margin-right: 8px;"></i> My Purchased Library</h3>
          <div class="list-items">
            ${purchasedMethods.length === 0 ? `
              <div class="empty-state">
                <i class="fas fa-folder-open"></i>
                <p>You haven't purchased any methods yet. Head over to the Marketplace!</p>
              </div>
            ` : purchasedMethods.map(m => `
              <div class="list-item">
                <div class="item-info">
                  <h4>${m.title}</h4>
                  <p>Created by ${m.creator.name} • ${m.category} • ${m.steps.length} Steps</p>
                </div>
                <div>
                  <button class="btn btn-primary btn-sm read-btn" data-id="${m.id}">
                    <i class="fas fa-book-open"></i> Read Method
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    // Render SVG line chart
    setTimeout(() => {
      renderSVGChart("earnings-chart-container", stats.monthlyRevenue);
    }, 50);

    this.attachEvents(container);
  }

  attachEvents(container) {
    // Read button handlers
    container.querySelectorAll('.read-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        window.location.hash = `#reader?id=${id}`;
      });
    });

    // Create listing shortcut
    const shortcut = document.getElementById("create-method-shortcut");
    if (shortcut) {
      shortcut.addEventListener('click', () => {
        window.location.hash = "#creator";
      });
    }

    // Chart resizing listener
    window.addEventListener('resize', () => {
      const stats = DB.getSellerStats();
      renderSVGChart("earnings-chart-container", stats.monthlyRevenue);
    });
  }
}
