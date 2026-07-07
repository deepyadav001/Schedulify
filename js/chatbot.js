// Minimal, dependency-free chatbot UI + backend integration
// Assumes backend routes under /api/chatbot per AI_INTEGRATION_SETUP.md

(function () {
  if (window.__chatbotInitialized) return; // idempotent
  window.__chatbotInitialized = true;

  // Resolve backend base dynamically. When served from localhost:5500, target backend at localhost:3000.
  // If hosted behind the same origin with a reverse proxy, '' keeps it relative.
  const isLocalStatic = /^(http|https):\/\/((localhost|127\.0\.0\.1):5500)/i.test(location.origin);
  const apiOrigin = isLocalStatic ? 'http://localhost:3000' : '';
  const BACKEND_BASE = `${apiOrigin}/api/chatbot`;

  function createEl(tag, attrs, html) {
    const el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(k => el.setAttribute(k, attrs[k]));
    if (html) el.innerHTML = html;
    return el;
  }

  function nowTime() {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function addMessage(list, text, role) {
    const wrapper = createEl('div', { class: `message ${role}` });
    const avatar = createEl('div', { class: 'message-avatar' }, role === 'user' ? 'U' : 'AI');
    const content = createEl('div', { class: 'message-content' });
    content.textContent = text;
    const time = createEl('div', { class: 'message-time' }, nowTime());
    wrapper.appendChild(avatar);
    const right = createEl('div');
    right.appendChild(content);
    right.appendChild(time);
    wrapper.appendChild(right);
    list.appendChild(wrapper);
    list.scrollTop = list.scrollHeight;
  }

  function setTyping(list, on) {
    let node = document.getElementById('chatbot-typing');
    if (on) {
      if (!node) {
        node = createEl('div', { id: 'chatbot-typing', class: 'typing-indicator' });
        node.innerHTML = '<span>AI is typing</span> <span class="typing-dots"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></span>';
        list.appendChild(node);
      }
    } else if (node) {
      node.remove();
    }
    list.scrollTop = list.scrollHeight;
  }

  function buildUI() {
    // Toggle button
    const toggle = createEl('button', { class: 'chatbot-toggle', 'aria-label': 'Open chatbot', id: 'chatbot-toggle' }, '💬');
    document.body.appendChild(toggle);

    // Container
    const container = createEl('div', { class: 'chatbot-container', id: 'chatbot-container', role: 'dialog', 'aria-modal': 'false' });
    container.innerHTML = `
      <div class="chatbot-header">
        <h3 class="chatbot-title">Schedulify Assistant</h3>
        <div class="chatbot-status"><span class="status-dot"></span><span id="chatbot-status-text">Online</span></div>
        <button class="chatbot-close" id="chatbot-close" aria-label="Close">×</button>
      </div>
      <div class="chatbot-messages" id="chatbot-messages">
        <div class="chatbot-welcome">
          <h3>Hi! I can help with timetables.</h3>
          <p>Ask things like: “Generate an optimal schedule for Batch A”</p>
        </div>
      </div>
      <div class="chatbot-quick-actions" id="chatbot-quick">
        <button class="quick-action" data-q="Generate optimal timetable">Generate optimal timetable</button>
        <button class="quick-action" data-q="Resolve scheduling conflicts">Resolve conflicts</button>
        <button class="quick-action" data-q="Suggest time slots for Math">Suggest time slots</button>
      </div>
      <div class="chatbot-input-container">
        <div class="chatbot-input-wrapper">
          <textarea id="chatbot-input" class="chatbot-input" rows="1" placeholder="Type a message..."></textarea>
          <button id="chatbot-send" class="chatbot-send" aria-label="Send">➤</button>
        </div>
      </div>`;
    document.body.appendChild(container);

    // Wire open/close
    function open() {
      container.classList.add('open');
      container.setAttribute('aria-modal', 'true');
    }
    function close() {
      container.classList.remove('open');
      container.setAttribute('aria-modal', 'false');
    }
    toggle.addEventListener('click', () => {
      if (container.classList.contains('open')) close(); else open();
    });
    container.querySelector('#chatbot-close').addEventListener('click', close);

    // Elements
    const messages = container.querySelector('#chatbot-messages');
    const input = container.querySelector('#chatbot-input');
    const sendBtn = container.querySelector('#chatbot-send');
    const quick = container.querySelector('#chatbot-quick');
    const statusText = container.querySelector('#chatbot-status-text');

    // Helpers
    async function getStatus() {
      try {
        const res = await fetch(`${BACKEND_BASE}/status`, { cache: 'no-store' });
        if (!res.ok) throw new Error('status failed');
        const data = await res.json();
        statusText.textContent = 'Online';
        return data;
      } catch (_) {
        statusText.textContent = 'Offline';
        return null;
      }
    }

    async function sendMessage(text) {
      const trimmed = (text || '').trim();
      if (!trimmed) return;
      addMessage(messages, trimmed, 'user');
      input.value = '';
      setTyping(messages, true);
      try {
        const ctx = {
          page: location.pathname,
          userRole: (JSON.parse(localStorage.getItem('currentUser') || '{}').role) || 'guest'
        };
        const res = await fetch(`${BACKEND_BASE}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: trimmed, context: ctx })
        });
        let reply = '';
        if (res.ok) {
          const data = await res.json();
          reply = (data && (data.reply || data.message || data.text)) || 'Okay.';
        } else {
          reply = 'The assistant is unavailable right now. Please try again later.';
        }
        setTyping(messages, false);
        addMessage(messages, reply, 'bot');
      } catch (e) {
        setTyping(messages, false);
        addMessage(messages, 'Network error. Is the backend running on /api/chatbot?', 'bot');
      }
    }

    // Events
    sendBtn.addEventListener('click', () => sendMessage(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage(input.value);
      }
    });
    quick.addEventListener('click', (e) => {
      const t = e.target.closest('.quick-action');
      if (t) sendMessage(t.getAttribute('data-q'));
    });

    // Initial status probe (non-blocking)
    getStatus();
  }

  // Initialize after DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildUI);
  } else {
    buildUI();
  }
})();


