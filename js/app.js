import MarketplaceComponent from './components/marketplace.js';
import DashboardComponent from './components/dashboard.js';
import CreatorComponent from './components/creator.js';
import ReaderComponent from './components/reader.js';
import ChatComponent from './components/chat.js';

class App {
  constructor() {
    this.container = document.getElementById("app-content");
    this.navButtons = document.querySelectorAll("[data-route]");
    
    // Instantiate components
    this.marketplace = new MarketplaceComponent(this);
    this.dashboard = new DashboardComponent(this);
    this.creator = new CreatorComponent(this);
    this.reader = new ReaderComponent(this);
    this.chat = new ChatComponent(this);

    this.init();
  }

  init() {
    // Router event
    window.addEventListener("hashchange", () => this.route());
    
    // Header navigation link clicks
    this.navButtons.forEach(btn => {
      btn.addEventListener("click", (e) => {
        const route = btn.getAttribute("data-route");
        window.location.hash = route;
      });
    });

    // Run initial route
    this.route();
  }

  route() {
    const hash = window.location.hash || "#marketplace";
    const route = hash.split("?")[0]; // extract base route

    // Update active nav styles
    this.navButtons.forEach(btn => {
      const dataRoute = btn.getAttribute("data-route");
      if (dataRoute === route) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // Clear and render active component
    this.container.innerHTML = "";
    
    switch (route) {
      case "#marketplace":
        this.marketplace.render(this.container);
        break;
      case "#dashboard":
        this.dashboard.render(this.container);
        break;
      case "#creator":
        this.creator.render(this.container);
        break;
      case "#reader":
        this.reader.render(this.container);
        break;
      case "#chat":
        this.chat.render(this.container);
        break;
      default:
        // Fallback to marketplace
        window.location.hash = "#marketplace";
    }
  }
}

// Instantiate the application once the DOM is fully parsed
document.addEventListener("DOMContentLoaded", () => {
  new App();
});
