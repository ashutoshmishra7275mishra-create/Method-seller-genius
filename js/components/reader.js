import DB from '../data.js';
import { showToast, formatPrice } from '../utils.js';

export default class ReaderComponent {
  constructor(app) {
    this.app = app;
    this.activeStepIndex = 0;
    this.completedSteps = {}; // stores maps of completed step indexes per method ID
  }

  render(container) {
    // Extract method ID from URL hash. Example: #reader?id=m1
    const hash = window.location.hash;
    const urlParams = new URLSearchParams(hash.split('?')[1] || '');
    const methodId = urlParams.get('id');

    if (!methodId) {
      container.innerHTML = `
        <div class="animated-view glass-panel empty-state">
          <i class="fas fa-exclamation-circle" style="color: var(--danger);"></i>
          <h3>No Method Selected</h3>
          <p>Please select a method to read from the Marketplace or Dashboard library.</p>
          <button class="btn btn-primary" onclick="window.location.hash = '#marketplace'">Go to Marketplace</button>
        </div>
      `;
      return;
    }

    const methods = DB.getMethods();
    const method = methods.find(m => m.id === methodId);

    if (!method) {
      container.innerHTML = `
        <div class="animated-view glass-panel empty-state">
          <i class="fas fa-question-circle" style="color: var(--danger);"></i>
          <h3>Method Not Found</h3>
          <p>The method you are trying to view does not exist in the database.</p>
          <button class="btn btn-primary" onclick="window.location.hash = '#marketplace'">Go to Marketplace</button>
        </div>
      `;
      return;
    }

    // Verify ownership
    const purchasedIds = DB.getPurchasedIds();
    const isUnlocked = purchasedIds.includes(methodId);

    if (!isUnlocked) {
      // Render locked screen
      container.innerHTML = `
        <div class="animated-view glass-panel" style="max-width: 650px; margin: 50px auto; text-align: center; padding: 40px;">
          <div style="font-size: 64px; color: var(--accent-primary); margin-bottom: 20px;">
            <i class="fas fa-lock"></i>
          </div>
          <h2 style="font-size: 28px; margin-bottom: 12px;">Method Content Locked</h2>
          <p style="color: var(--text-muted); margin-bottom: 24px;">
            You do not own this method. Unlock it to gain instant access to all steps, code snippets, guides, and creator support chats.
          </p>
          <div style="border-top: 1px solid var(--glass-border); padding-top: 24px; display: flex; justify-content: space-between; align-items: center;">
            <div style="text-align: left;">
              <span style="font-size: 12px; color: var(--text-muted); text-transform: uppercase;">Method Price</span>
              <div style="font-size: 24px; font-weight: 700; color: var(--success);">${formatPrice(method.price)}</div>
            </div>
            <div style="display: flex; gap: 10px;">
              <button class="btn btn-secondary" onclick="window.location.hash = '#marketplace'">Back</button>
              <button class="btn btn-primary" id="lock-screen-unlock-btn"><i class="fas fa-lock-open"></i> Unlock Now</button>
            </div>
          </div>
        </div>
      `;

      document.getElementById("lock-screen-unlock-btn").addEventListener('click', () => {
        DB.purchaseMethod(methodId);
        showToast(`Successfully unlocked: ${method.title}`, 'success');
        this.activeStepIndex = 0;
        this.render(container); // Re-render reader layout
      });
      return;
    }

    // If completed record doesn't exist, create empty set
    if (!this.completedSteps[methodId]) {
      this.completedSteps[methodId] = new Set();
    }

    // Render purchased method reader layout
    this.renderReaderLayout(container, method);
  }

  renderReaderLayout(container, method) {
    const steps = method.steps;
    const activeStep = steps[this.activeStepIndex];

    container.innerHTML = `
      <div class="animated-view reader-layout">
        <!-- Sidebar Navigation -->
        <div class="glass-panel reader-sidebar">
          <h3>Steps Outline</h3>
          <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 15px;">Progress checklist</p>
          
          <div class="steps-list" id="reader-steps-list">
            ${steps.map((step, idx) => {
              const isCompleted = this.completedSteps[method.id].has(idx);
              const isActive = this.activeStepIndex === idx;
              return `
                <div class="step-nav-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}" data-idx="${idx}">
                  <span class="step-nav-num">
                    ${isCompleted ? '<i class="fas fa-check"></i>' : idx + 1}
                  </span>
                  <span style="font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 220px;">
                    ${step.title}
                  </span>
                </div>
              `;
            }).join('')}
          </div>
          
          <button class="btn btn-secondary" id="reader-chat-shortcut" style="width: 100%; margin-top: 24px;">
            <i class="fas fa-comments"></i> Creator Chat
          </button>
        </div>

        <!-- Reader Main Body -->
        <div class="glass-panel reader-body">
          <div class="reader-header">
            <span class="reader-step-meta">Step ${this.activeStepIndex + 1} of ${steps.length}</span>
            <h2 class="reader-step-title">${activeStep.title}</h2>
          </div>

          <div class="reader-step-content">
            <p>${activeStep.text.replace(/\n/g, '<br>')}</p>
            
            ${activeStep.code ? `
              <div style="position: relative; margin-top: 20px;">
                <span style="position: absolute; top: 8px; right: 12px; font-size: 11px; color: var(--text-muted); font-family: monospace;">CODE / COMMAND REFERENCE</span>
                <pre><code>${this.escapeHTML(activeStep.code)}</code></pre>
                <button class="btn btn-secondary btn-sm copy-code-btn" data-code="${this.escapeHTML(activeStep.code)}" style="position: absolute; bottom: 12px; right: 12px; font-size: 12px; padding: 4px 8px;">
                  <i class="fas fa-copy"></i> Copy
                </button>
              </div>
            ` : ''}
          </div>

          <div class="reader-footer">
            <button class="btn btn-secondary" id="prev-step-btn" ${this.activeStepIndex === 0 ? 'disabled' : ''}>
              <i class="fas fa-arrow-left"></i> Previous Step
            </button>
            
            <button class="btn btn-success" id="next-step-btn">
              ${this.activeStepIndex === steps.length - 1 ? '<i class="fas fa-check-double"></i> Complete Method' : 'Next Step <i class="fas fa-arrow-right"></i>'}
            </button>
          </div>
        </div>
      </div>
    `;

    this.attachEvents(container, method);
  }

  attachEvents(container, method) {
    const steps = method.steps;

    // Sidebar navigation steps clicks
    container.querySelectorAll('.step-nav-item').forEach(item => {
      item.addEventListener('click', () => {
        this.activeStepIndex = parseInt(item.getAttribute('data-idx'));
        this.renderReaderLayout(container, method);
      });
    });

    // Chat support shortcut
    document.getElementById("reader-chat-shortcut").addEventListener('click', () => {
      window.location.hash = `#chat?id=chat_${method.id}`;
    });

    // Code copy buttons
    container.querySelectorAll('.copy-code-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const codeText = btn.getAttribute('data-code');
        navigator.clipboard.writeText(this.unescapeHTML(codeText)).then(() => {
          showToast("Code copied to clipboard!", "success");
        }).catch(() => {
          showToast("Failed to copy code.", "danger");
        });
      });
    });

    // Previous step
    const prevBtn = document.getElementById("prev-step-btn");
    if (prevBtn && this.activeStepIndex > 0) {
      prevBtn.addEventListener('click', () => {
        this.activeStepIndex--;
        this.renderReaderLayout(container, method);
      });
    }

    // Next step / Complete method
    const nextBtn = document.getElementById("next-step-btn");
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        // Mark current step completed
        this.completedSteps[method.id].add(this.activeStepIndex);

        if (this.activeStepIndex < steps.length - 1) {
          // Go to next step
          this.activeStepIndex++;
          this.renderReaderLayout(container, method);
        } else {
          // Complete method workflow
          showToast(`Completed method: ${method.title}!`, "success");
          window.location.hash = "#dashboard"; // redirect to library/dashboard
        }
      });
    }
  }

  escapeHTML(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  unescapeHTML(str) {
    return str
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, "\"")
      .replace(/&#039;/g, "'");
  }
}
