/* ============================================================
   E-LIBRARY AI ASSISTANT — main controller
   - Floating button + chat window
   - Message history (in-memory + localStorage)
   - Language detection (EN / SW)
   - Contextual suggestions
   - Backend call with local fallback
   ============================================================ */
(function () {
    'use strict';

    const STORAGE_KEY = 'zu_chat_history';
    const MAX_HISTORY = 40;

    const state = {
        open: false,
        history: [],       // [{ role: 'user' | 'assistant', text, time }]
        lang: 'en',
        topic: 'default',
        busy: false
    };

    // ------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------
    const t = (key, lang) => window.ChatbotLang.ui(key, lang || state.lang);
    const detect = (text) => window.ChatbotLang.detect(text);
    const suggestions = (topic, lang) => window.ChatbotLang.suggestions(topic || 'default', lang || state.lang);
    const respondLocal = (text, lang) => window.ChatbotKnowledge.respond(text, lang || state.lang);

    function timeLabel() {
        const d = new Date();
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    // Convert plain text (with <br>, <strong>, links) to safe HTML.
    // The knowledge base is trusted, so we allow its markup.
    function formatMessage(text) {
        return text;
    }

    function saveHistory() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.history.slice(-MAX_HISTORY)));
        } catch (e) { /* ignore */ }
    }

    function loadHistory() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return [];
            const arr = JSON.parse(raw);
            return Array.isArray(arr) ? arr.slice(-MAX_HISTORY) : [];
        } catch (e) { return []; }
    }

    // ------------------------------------------------------------
    // Build the DOM once
    // ------------------------------------------------------------
    function buildUI() {
        if (document.getElementById('cb-fab')) return;

        // Floating button
        const fab = document.createElement('button');
        fab.id = 'cb-fab';
        fab.className = 'cb-fab';
        fab.setAttribute('aria-label', 'Open E-Library AI Assistant');
        fab.innerHTML = `
            <img src="../assets/photo.png" alt="E-Library AI">
            <span class="cb-fab-dot"></span>
            <span class="cb-tooltip" data-cb-tooltip>Ask Library Assistant</span>
        `;
        document.body.appendChild(fab);

        // Chat window
        const win = document.createElement('div');
        win.id = 'cb-window';
        win.className = 'cb-window';
        win.setAttribute('role', 'dialog');
        win.setAttribute('aria-label', 'E-Library AI Assistant');
        win.innerHTML = `
            <div class="cb-header">
                <div class="cb-header-avatar">
                    <img src="../assets/photo.png" alt="Assistant">
                </div>
                <div class="cb-header-info">
                    <h4 data-cb-name>E-Library AI Assistant</h4>
                    <span><span class="cb-dot"></span><span data-cb-status>Online | Ready to Assist</span></span>
                </div>
                <div class="cb-header-actions">
                    <button class="cb-icon-btn" id="cb-new" title="New chat" aria-label="New chat">
                        <i class="bi bi-plus-lg"></i>
                    </button>
                    <button class="cb-icon-btn" id="cb-min" title="Minimize" aria-label="Minimize">
                        <i class="bi bi-dash-lg"></i>
                    </button>
                    <button class="cb-icon-btn" id="cb-close" title="Close" aria-label="Close">
                        <i class="bi bi-x-lg"></i>
                    </button>
                </div>
            </div>
            <div class="cb-body" id="cb-body"></div>
            <div class="cb-suggestions" id="cb-suggestions"></div>
            <div class="cb-input-area">
                <div class="cb-input-wrap">
                    <textarea class="cb-input" id="cb-input" rows="1" placeholder="Ask me anything about E-Library..."></textarea>
                    <button class="cb-mic-btn" id="cb-mic" title="Voice input (coming soon)" aria-label="Voice input">
                        <i class="bi bi-mic"></i>
                    </button>
                </div>
                <button class="cb-send-btn" id="cb-send" disabled aria-label="Send">
                    <i class="bi bi-send-fill"></i>
                </button>
            </div>
        `;
        document.body.appendChild(win);

        // Bind events
        fab.addEventListener('click', toggleOpen);
        document.getElementById('cb-close').addEventListener('click', closeChat);
        document.getElementById('cb-min').addEventListener('click', closeChat);
        document.getElementById('cb-new').addEventListener('click', newChat);

        const input = document.getElementById('cb-input');
        const send = document.getElementById('cb-send');

        input.addEventListener('input', () => {
            input.style.height = 'auto';
            input.style.height = Math.min(input.scrollHeight, 120) + 'px';
            send.disabled = !input.value.trim() || state.busy;
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        send.addEventListener('click', sendMessage);
        document.getElementById('cb-mic').addEventListener('click', () => {
            pushBotMessage(state.lang === 'sw'
                ? 'Vipengele vya sauti vinakuja hivi karibuni. Kwa sasa, tafadhali andika ujumbe wako.'
                : 'Voice input is coming soon. For now, please type your message.');
        });
    }

    // ------------------------------------------------------------
    // UI update helpers
    // ------------------------------------------------------------
    function applyUIStrings() {
        const name = document.querySelector('[data-cb-name]');
        const status = document.querySelector('[data-cb-status]');
        const tooltip = document.querySelector('[data-cb-tooltip]');
        const input = document.getElementById('cb-input');

        if (name) name.textContent = t('name');
        if (status) status.textContent = t('status');
        if (tooltip) tooltip.textContent = t('tooltip');
        if (input) input.placeholder = t('placeholder');

        document.getElementById('cb-new').title = t('newChatLabel');
        document.getElementById('cb-min').title = t('minimizeLabel');
        document.getElementById('cb-close').title = t('closeLabel');
    }

    function renderSuggestions(list) {
        const wrap = document.getElementById('cb-suggestions');
        if (!wrap) return;
        wrap.innerHTML = list.map(q =>
            `<button class="cb-suggestion" data-cb-suggestion="${escapeHtml(q)}">${escapeHtml(q)}</button>`
        ).join('');
        wrap.querySelectorAll('[data-cb-suggestion]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('cb-input').value = btn.dataset.cbSuggestion;
                document.getElementById('cb-send').disabled = false;
                sendMessage();
            });
        });
    }

    function scrollToBottom() {
        const body = document.getElementById('cb-body');
        if (body) body.scrollTop = body.scrollHeight;
    }

    function renderMessage(msg, animate = true) {
        const body = document.getElementById('cb-body');
        if (!body) return;

        const el = document.createElement('div');
        el.className = `cb-msg cb-msg-${msg.role === 'user' ? 'user' : 'bot'}`;
        if (!animate) el.style.animation = 'none';

        el.innerHTML = `
            ${msg.role === 'bot' ? `<div class="cb-avatar"><img src="../assets/photo.png" alt="AI"></div>` : ''}
            <div class="cb-bubble">
                ${formatMessage(msg.text)}
                <div class="cb-time">${msg.time || timeLabel()}</div>
            </div>
        `;
        body.appendChild(el);
        scrollToBottom();
    }

    function renderWelcome() {
        const body = document.getElementById('cb-body');
        if (!body) return;
        const w = document.createElement('div');
        w.className = 'cb-welcome';
        w.innerHTML = `
            <div class="cb-welcome-avatar">
                <img src="../assets/photo.png" alt="E-Library AI">
            </div>
            <h3>${escapeHtml(t('welcomeTitle'))}</h3>
            <p>${escapeHtml(t('welcomeBody')).replace(/\n/g, '<br>')}</p>
        `;
        body.appendChild(w);
        scrollToBottom();
    }

    function showTyping() {
        const body = document.getElementById('cb-body');
        if (!body) return;
        if (document.getElementById('cb-typing')) return;
        const el = document.createElement('div');
        el.id = 'cb-typing';
        el.className = 'cb-msg cb-msg-bot cb-typing';
        el.innerHTML = `
            <div class="cb-avatar"><img src="../assets/photo.png" alt="AI"></div>
            <div class="cb-bubble">
                <span class="cb-dot"></span>
                <span class="cb-dot"></span>
                <span class="cb-dot"></span>
            </div>
        `;
        body.appendChild(el);
        scrollToBottom();
    }

    function hideTyping() {
        const el = document.getElementById('cb-typing');
        if (el) el.remove();
    }

    // ------------------------------------------------------------
    // Message flow
    // ------------------------------------------------------------
    function pushUserMessage(text) {
        const msg = { role: 'user', text, time: timeLabel() };
        state.history.push(msg);
        saveHistory();
        renderMessage(msg);
    }

    function pushBotMessage(text, intent, topic) {
        const msg = { role: 'assistant', text, time: timeLabel(), intent, topic };
        state.history.push(msg);
        saveHistory();
        renderMessage(msg);
    }

    function sendMessage() {
        if (state.busy) return;
        const input = document.getElementById('cb-input');
        const text = (input.value || '').trim();
        if (!text) return;

        // Detect language from the user's message and switch if needed
        const detected = detect(text);
        if (detected !== state.lang) {
            state.lang = detected;
            applyUIStrings();
            renderSuggestions(suggestions(state.topic));
        }

        pushUserMessage(text);
        input.value = '';
        input.style.height = 'auto';
        document.getElementById('cb-send').disabled = true;

        state.busy = true;
        showTyping();

        // Try backend first, fall back to local knowledge base
        callBackend(text, state.lang)
            .then((reply) => {
                hideTyping();
                state.busy = false;
                if (reply && reply.text) {
                    pushBotMessage(reply.text, reply.intent || 'backend', reply.topic || 'default');
                    if (reply.topic) state.topic = reply.topic;
                } else {
                    const local = respondLocal(text, state.lang);
                    pushBotMessage(local.text, local.intent, local.topic);
                    if (local.topic) state.topic = local.topic;
                }
                renderSuggestions(suggestions(state.topic));
            })
            .catch(() => {
                hideTyping();
                state.busy = false;
                // Graceful fallback — local knowledge base
                const local = respondLocal(text, state.lang);
                pushBotMessage(local.text, local.intent, local.topic);
                if (local.topic) state.topic = local.topic;
                renderSuggestions(suggestions(state.topic));
                // Also show a polite error if even the fallback didn't match
                if (local.intent === 'fallback') {
                    pushBotMessage(t('errorConnection'));
                }
            });
    }

    function newChat() {
        state.history = [];
        state.topic = 'default';
        saveHistory();
        const body = document.getElementById('cb-body');
        if (body) body.innerHTML = '';
        renderWelcome();
        renderSuggestions(suggestions('default'));
    }

    // ------------------------------------------------------------
    // Backend call
    // ------------------------------------------------------------
    function callBackend(message, lang) {
        // If no backend is configured, resolve immediately with null
        // so we use the local knowledge base.
        const endpoint = window.CHATBOT_ENDPOINT || '/api/chatbot';
        if (!window.fetch) return Promise.resolve(null);

        return fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message,
                lang,
                history: state.history.slice(-6).map(m => ({ role: m.role, text: m.text }))
            })
        })
        .then(r => {
            if (!r.ok) throw new Error('Backend error');
            return r.json();
        })
        .then(data => {
            if (!data || typeof data.text !== 'string') return null;
            return data;
        })
        .catch(() => null);
    }

    // ------------------------------------------------------------
    // Open / close
    // ------------------------------------------------------------
    function openChat() {
        state.open = true;
        const win = document.getElementById('cb-window');
        if (!win) return;
        win.classList.add('cb-open');
        document.getElementById('cb-fab').style.display = 'none';

        // First-time welcome
        const body = document.getElementById('cb-body');
        if (body && body.children.length === 0) {
            if (state.history.length > 0) {
                state.history.forEach(m => renderMessage(m, false));
            } else {
                renderWelcome();
            }
            renderSuggestions(suggestions(state.topic));
        }
        setTimeout(() => document.getElementById('cb-input')?.focus(), 250);
    }

    function closeChat() {
        state.open = false;
        const win = document.getElementById('cb-window');
        if (!win) return;
        win.classList.remove('cb-open');
        document.getElementById('cb-fab').style.display = '';
    }

    function toggleOpen() {
        state.open ? closeChat() : openChat();
    }

    // ------------------------------------------------------------
    // Boot
    // ------------------------------------------------------------
    function init() {
        // Load language from the site's i18n if available
        if (window.ZU_I18N && typeof ZU_I18N.getLang === 'function') {
            state.lang = ZU_I18N.getLang() === 'sw' ? 'sw' : 'en';
        }

        state.history = loadHistory();
        buildUI();
        applyUIStrings();

        // If the site's language changes, sync the assistant language
        document.addEventListener('zu:langchange', (e) => {
            const lang = (e.detail && e.detail.lang) === 'sw' ? 'sw' : 'en';
            state.lang = lang;
            applyUIStrings();
            if (state.open) renderSuggestions(suggestions(state.topic));
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Expose for debugging
    window.Chatbot = { state, open: openChat, close: closeChat };
})();