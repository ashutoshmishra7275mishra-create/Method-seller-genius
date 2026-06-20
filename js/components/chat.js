import DB from '../data.js';
import { showToast } from '../utils.js';

export default class ChatComponent {
  constructor(app) {
    this.app = app;
    this.activeChatId = null;
  }

  render(container) {
    // Extract chat ID from hash. Example: #chat?id=chat_m1
    const hash = window.location.hash;
    const urlParams = new URLSearchParams(hash.split('?')[1] || '');
    let chatParamId = urlParams.get('id');

    const chats = DB.getChats();
    if (chats.length === 0) {
      container.innerHTML = `
        <div class="animated-view glass-panel empty-state">
          <i class="fas fa-comments"></i>
          <h3>No Support Chats Available</h3>
          <p>Support chats are created automatically when you unlock a method.</p>
          <button class="btn btn-primary" onclick="window.location.hash = '#marketplace'">Unlock a Method</button>
        </div>
      `;
      return;
    }

    // Default to the first chat if none specified or parameter is invalid
    if (!chatParamId || !chats.some(c => c.id === chatParamId)) {
      this.activeChatId = chats[0].id;
    } else {
      this.activeChatId = chatParamId;
    }

    const currentChat = chats.find(c => c.id === this.activeChatId);
    const methods = DB.getMethods();
    const associatedMethod = methods.find(m => m.id === currentChat.methodId);

    container.innerHTML = `
      <div class="animated-view glass-panel chat-layout">
        <!-- Sidebar: Chat Channels -->
        <div class="chat-sidebar">
          <h3 style="font-size: 18px; margin-bottom: 15px;">Support Rooms</h3>
          <div class="chat-list">
            ${chats.map(c => {
              const method = methods.find(m => m.id === c.methodId);
              const name = method ? method.title : c.sellerName;
              const lastMsg = c.messages[c.messages.length - 1];
              const isActive = c.id === this.activeChatId;
              return `
                <div class="chat-user-item ${isActive ? 'active' : ''}" data-id="${c.id}">
                  <div class="chat-user-avatar">${c.sellerName.substring(0,2)}</div>
                  <div class="chat-user-details">
                    <h4>${name}</h4>
                    <p>${lastMsg ? lastMsg.text : 'No messages yet'}</p>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Chat Main Area -->
        <div class="chat-window">
          <div class="chat-window-header">
            <div class="chat-user-avatar" style="width: 32px; height: 32px; font-size: 11px;">
              ${currentChat.sellerName.substring(0,2)}
            </div>
            <div>
              <h4 style="margin: 0; font-size: 15px;">Support Chat: ${associatedMethod ? associatedMethod.title : currentChat.sellerName}</h4>
              <span style="font-size: 11px; color: var(--success);"><i class="fas fa-circle" style="font-size: 8px; margin-right: 4px;"></i> Creator is Online</span>
            </div>
          </div>

          <!-- Message History -->
          <div class="chat-messages" id="chat-messages-container">
            ${currentChat.messages.map(msg => `
              <div class="chat-bubble ${msg.sender === 'buyer' ? 'sent' : 'received'}">
                <div>${this.escapeHTML(msg.text)}</div>
                <div class="chat-time">${msg.time}</div>
              </div>
            `).join('')}
            <div id="typing-indicator" style="display: none; align-self: flex-start; background: var(--bg-tertiary); border: 1px solid var(--glass-border); padding: 12px 16px; border-radius: 12px; font-size: 13px; color: var(--text-muted);">
              <i class="fas fa-keyboard fa-fade"></i> ${currentChat.sellerName} is writing...
            </div>
          </div>

          <!-- Footer: Text Input -->
          <div class="chat-window-footer">
            <form id="chat-send-form" class="chat-input-wrapper">
              <input type="text" id="chat-text-input" class="chat-input" placeholder="Type a message..." required autocomplete="off">
              <button type="submit" class="chat-send-btn">
                <i class="fas fa-paper-plane"></i>
              </button>
            </form>
          </div>
        </div>
      </div>
    `;

    this.scrollToBottom();
    this.attachEvents(container, currentChat);
  }

  scrollToBottom() {
    const container = document.getElementById("chat-messages-container");
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }

  attachEvents(container, currentChat) {
    // Channel items switching clicks
    container.querySelectorAll('.chat-user-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = item.getAttribute('data-id');
        window.location.hash = `#chat?id=${id}`;
      });
    });

    // Form submit sending message
    const form = document.getElementById("chat-send-form");
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById("chat-text-input");
        const text = input.value.trim();
        if (!text) return;

        // Save and append sent message
        const updatedChat = DB.addChatMessage(this.activeChatId, text, "buyer");
        input.value = "";
        
        // Re-render message list
        this.renderMessages(updatedChat);
        this.scrollToBottom();

        // Simulate reply from the creator
        this.triggerCreatorReply(updatedChat);
      });
    }
  }

  renderMessages(chat) {
    const container = document.getElementById("chat-messages-container");
    const indicator = document.getElementById("typing-indicator");
    if (!container) return;

    // Filter out the typing indicator and re-build messages list
    const messagesHTML = chat.messages.map(msg => `
      <div class="chat-bubble ${msg.sender === 'buyer' ? 'sent' : 'received'}">
        <div>${this.escapeHTML(msg.text)}</div>
        <div class="chat-time">${msg.time}</div>
      </div>
    `).join('');

    container.innerHTML = messagesHTML;
    if (indicator) {
      container.appendChild(indicator);
    }
  }

  triggerCreatorReply(chat) {
    const indicator = document.getElementById("typing-indicator");
    if (indicator) indicator.style.display = "block";
    this.scrollToBottom();

    // Select automated reply based on query
    const buyerMessages = chat.messages.filter(m => m.sender === "buyer");
    const lastBuyerMessage = buyerMessages[buyerMessages.length - 1].text.toLowerCase();
    
    let replyText = `Thanks for reaching out! Let me check the documentation on that step and get back to you shortly. Do you have any specific error messages in the terminal?`;
    
    if (lastBuyerMessage.includes("error") || lastBuyerMessage.includes("fail") || lastBuyerMessage.includes("bug")) {
      replyText = `Oh, let's resolve this error! Could you copy and paste the stack trace? Usually it is a simple Node package version conflict or missing config values in your .env file.`;
    } else if (lastBuyerMessage.includes("hello") || lastBuyerMessage.includes("hi") || lastBuyerMessage.includes("hey")) {
      replyText = `Hey there! Happy to help. How is your project going? Are you stuck on any specific step?`;
    } else if (lastBuyerMessage.includes("thank") || lastBuyerMessage.includes("great") || lastBuyerMessage.includes("awesome")) {
      replyText = `You are very welcome! If you enjoy the method, please leave a star rating on the marketplace. Good luck with the deployment!`;
    }

    setTimeout(() => {
      if (indicator) indicator.style.display = "none";
      const updatedChat = DB.addChatMessage(chat.id, replyText, "seller");
      this.renderMessages(updatedChat);
      this.scrollToBottom();
      
      // Update sidebar preview text
      const chats = DB.getChats();
      const sidebarItem = document.querySelector(`.chat-user-item[data-id="${chat.id}"] p`);
      if (sidebarItem) {
        sidebarItem.innerText = replyText;
      }
    }, 1500);
  }

  escapeHTML(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}
