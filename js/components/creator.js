import DB from '../data.js';
import { showToast } from '../utils.js';

export default class CreatorComponent {
  constructor(app) {
    this.app = app;
    this.stepCount = 1;
  }

  render(container) {
    container.innerHTML = `
      <div class="animated-view creator-container glass-panel">
        <div class="creator-header">
          <h2>Method <span>Creator Studio</span></h2>
          <p>Package your expertise into steps and monetize your knowledge.</p>
        </div>

        <form id="creator-form">
          <div class="form-group">
            <label for="method-title">Method Title</label>
            <input type="text" id="method-title" class="form-control" placeholder="e.g. 10x Speed Web Crawler, Bollinger Band Strategy" required>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="method-category">Category</label>
              <select id="method-category" class="form-control" required>
                <option value="Coding">Coding / Development</option>
                <option value="Finance">Trading / Finance</option>
                <option value="Gaming">Gaming / Speedruns</option>
                <option value="Productivity">Productivity / Life Hacks</option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="method-difficulty">Difficulty Level</label>
              <select id="method-difficulty" class="form-control" required>
                <option value="Easy">Easy</option>
                <option value="Medium" selected>Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="method-price">Price ($ USD)</label>
              <input type="number" id="method-price" class="form-control" step="0.01" min="0.00" placeholder="e.g. 19.99" required>
            </div>
            <div class="form-group" style="display: flex; align-items: flex-end; padding-bottom: 5px;">
              <span style="font-size: 13px; color: var(--text-muted);"><i class="fas fa-info-circle"></i> We charge a 0% platform fee for Geniuses!</span>
            </div>
          </div>

          <div class="form-group">
            <label for="method-description">Detailed Description</label>
            <textarea id="method-description" class="form-control" placeholder="Describe what makes this method unique, who it is for, and the results buyers can expect." required></textarea>
          </div>

          <!-- Step Builder Section -->
          <div class="form-group">
            <label>Method Steps & Materials</label>
            <div class="steps-builder" id="steps-builder-container">
              <!-- Dynamically populated with step cards -->
            </div>
            
            <button type="button" class="btn btn-secondary" id="add-step-btn" style="width: 100%; justify-content: center;">
              <i class="fas fa-plus"></i> Add Another Step
            </button>
          </div>

          <div style="display: flex; gap: 15px; justify-content: flex-end; margin-top: 40px; border-top: 1px solid var(--glass-border); padding-top: 25px;">
            <button type="button" class="btn btn-secondary" id="creator-cancel-btn">Cancel</button>
            <button type="submit" class="btn btn-primary"><i class="fas fa-upload"></i> Publish Method</button>
          </div>
        </form>
      </div>
    `;

    this.stepCount = 0;
    this.addStepCard(); // Add initial step
    this.attachEvents(container);
  }

  addStepCard() {
    const container = document.getElementById("steps-builder-container");
    if (!container) return;

    this.stepCount++;

    const card = document.createElement("div");
    card.className = "step-build-card";
    card.id = `step-card-${this.stepCount}`;
    card.innerHTML = `
      <div class="step-build-card-num">${this.stepCount}</div>
      ${this.stepCount > 1 ? `<button type="button" class="remove-step-btn" data-id="${this.stepCount}">Remove</button>` : ''}
      
      <div class="step-build-card-content">
        <div class="form-group" style="margin-bottom: 12px;">
          <input type="text" class="form-control step-title-input" placeholder="Step Title (e.g. Environment Setup, API Endpoints)" required>
        </div>
        <div class="form-group" style="margin-bottom: 12px;">
          <textarea class="form-control step-text-input" placeholder="Step details, instructions, explanation, guidelines..." style="min-height: 80px;" required></textarea>
        </div>
        <div class="form-group" style="margin-bottom: 0;">
          <textarea class="form-control step-code-input" placeholder="Code block or key reference snippet (optional)" style="min-height: 60px; font-family: monospace; color: #00f0ff;"></textarea>
        </div>
      </div>
    `;

    container.appendChild(card);

    // Attach click handler to remove button
    const removeBtn = card.querySelector('.remove-step-btn');
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        card.remove();
        this.reorderSteps();
      });
    }
  }

  reorderSteps() {
    const container = document.getElementById("steps-builder-container");
    if (!container) return;

    const cards = container.querySelectorAll('.step-build-card');
    this.stepCount = cards.length;

    cards.forEach((card, idx) => {
      const numLabel = card.querySelector('.step-build-card-num');
      if (numLabel) numLabel.innerText = idx + 1;
      
      const removeBtn = card.querySelector('.remove-step-btn');
      if (idx === 0) {
        if (removeBtn) removeBtn.remove();
      } else {
        if (!removeBtn) {
          const newRemoveBtn = document.createElement("button");
          newRemoveBtn.type = "button";
          newRemoveBtn.className = "remove-step-btn";
          newRemoveBtn.innerText = "Remove";
          newRemoveBtn.addEventListener('click', () => {
            card.remove();
            this.reorderSteps();
          });
          card.appendChild(newRemoveBtn);
        }
      }
    });
  }

  attachEvents(container) {
    // Add step button
    const addBtn = document.getElementById("add-step-btn");
    if (addBtn) {
      addBtn.addEventListener('click', () => this.addStepCard());
    }

    // Cancel button
    const cancelBtn = document.getElementById("creator-cancel-btn");
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        window.location.hash = "#dashboard";
      });
    }

    // Form submit
    const form = document.getElementById("creator-form");
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Retrieve steps data
        const stepCards = container.querySelectorAll('.step-build-card');
        const steps = [];

        stepCards.forEach(card => {
          const title = card.querySelector('.step-title-input').value;
          const text = card.querySelector('.step-text-input').value;
          const code = card.querySelector('.step-code-input').value;
          steps.push({ title, text, code });
        });

        if (steps.length === 0) {
          showToast("A method must have at least one step!", "danger");
          return;
        }

        const newMethod = {
          id: `m_${Date.now()}`,
          title: document.getElementById("method-title").value,
          category: document.getElementById("method-category").value,
          price: parseFloat(document.getElementById("method-price").value),
          rating: 5.0, // Initial premium rating for new uploads
          difficulty: document.getElementById("method-difficulty").value,
          sales: 0,
          creator: {
            name: "DevGenius", // Logged in user mock
            avatar: "DG"
          },
          description: document.getElementById("method-description").value,
          steps: steps
        };

        DB.addMethod(newMethod);
        showToast("Method published successfully!", "success");

        // Navigate to dashboard to see the listing
        window.location.hash = "#dashboard";
      });
    }
  }
}
