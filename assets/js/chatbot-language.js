/* ============================================================
   E-LIBRARY CHATBOT — LANGUAGE DETECTION (EN / SW)
   Detects the user's language from a message and keeps track of
   the active conversation language. Handles mixed input.
   ============================================================ */
(function (global) {
    'use strict';

    // Common Swahili function words / markers
    const SW_WORDS = [
        'habari', 'mambo', 'hujambo', 'shikamoo', 'marahaba', 'asante', 'sana',
        'karibu', 'tafadhali', 'kwaheri', 'unaendeleaje', 'naomba', 'msaada',
        'naweza', 'kupataje', 'kitabu', 'vitabu', 'maktaba', 'kusoma', 'soma',
        'tafuta', 'utafutaji', 'makundi', 'huduma', 'akaunti', 'fungua',
        'ingia', 'toka', 'nenosiri', 'sahau', 'dashibodi', 'mipangilio',
        'wasifu', 'arifa', 'takwimu', 'masomo', 'somo', 'mwalimu', 'mwanafunzi',
        'wanafunzi', 'chuo', 'kikuu', 'zanzibar', 'leo', 'kesho', 'jana',
        'nini', 'vipi', 'wapi', 'lini', 'kwa', 'na', 'ya', 'wa', 'ni', 'si',
        'ndiyo', 'hapana', 'sawa', 'poa', 'freshi', 'vzr', 'mzuri', 'nzuri'
    ];

    // Common English markers
    const EN_WORDS = [
        'hello', 'hi', 'hey', 'how', 'what', 'when', 'where', 'which', 'why',
        'who', 'can', 'could', 'please', 'thank', 'thanks', 'good', 'morning',
        'afternoon', 'evening', 'night', 'book', 'books', 'library', 'read',
        'reading', 'find', 'search', 'category', 'categories', 'account',
        'sign', 'in', 'out', 'login', 'logout', 'password', 'dashboard',
        'settings', 'profile', 'notifications', 'study', 'student', 'university'
    ];

    /**
     * Detect language from a message.
     * @param {string} text
     * @returns {'en'|'sw'}
     */
    function detectLanguage(text) {
        if (!text || typeof text !== 'string') return 'en';
        const lower = text.toLowerCase();

        let swScore = 0;
        let enScore = 0;

        // Word-level scoring
        SW_WORDS.forEach(w => {
            if (lower.includes(w)) swScore += 1;
        });
        EN_WORDS.forEach(w => {
            if (lower.includes(w)) enScore += 1;
        });

        // Character-level hints
        if (/[^\x00-\x7F]/.test(lower)) swScore += 0.5; // non-ASCII chars (é, ñ, etc.)

        // Common Swahili digraphs / patterns
        if (/\b(na|ya|wa|kwa|ni)\b/.test(lower)) swScore += 0.5;
        if (/\b(the|and|is|of|to|in|for|with|you|your)\b/.test(lower)) enScore += 0.5;

        // Tie → default to the last-used language (or English)
        if (swScore === 0 && enScore === 0) return 'en';
        return swScore >= enScore ? 'sw' : 'en';
    }

    /**
     * Bilingual static strings for the chatbot UI itself.
     */
    const UI_STRINGS = {
        en: {
            name: 'E-Library AI Assistant',
            status: 'Online | Ready to Assist',
            description: 'Your intelligent digital library companion',
            tooltip: 'Ask Library Assistant',
            placeholder: 'Ask me anything about E-Library...',
            sendLabel: 'Send',
            minimizeLabel: 'Minimize',
            closeLabel: 'Close',
            newChatLabel: 'New chat',
            typingLabel: 'Assistant is typing...',
            welcomeTitle: 'Hello! 👋 Welcome to E-Library.',
            welcomeBody: 'I\'m your intelligent library assistant. I can help you discover books, explore categories, understand library services, navigate the platform, and answer your questions.\n\nHow can I assist you today?',
            errorConnection: 'Sorry, I\'m having trouble connecting right now. Please try again in a moment.',
            errorEmpty: 'Please type a message first.',
            suggestionsTitle: 'Try asking:',
            suggestionGreeting: 'What is E-Library?',
            suggestionFindBook: 'How can I find a book?',
            suggestionAccount: 'How do I create an account?',
            suggestionCategories: 'What categories are available?',
            suggestionRead: 'How can I read books online?',
            suggestionFavourite: 'How do I save favourite books?',
            suggestionAI: 'How does Study AI work?',
            suggestionProgress: 'Where do I see my reading progress?'
        },
        sw: {
            name: 'Msaidizi wa AI wa E-Library',
            status: 'Mtandaoni | Tayari Kusaidia',
            description: 'Mwenzako mahiri wa kidijitali wa maktaba',
            tooltip: 'Muulize Msaidizi',
            placeholder: 'Niulize chochote kuhusu E-Library...',
            sendLabel: 'Tuma',
            minimizeLabel: 'Punguza',
            closeLabel: 'Funga',
            newChatLabel: 'Gumzo jipya',
            typingLabel: 'Msaidizi anaandika...',
            welcomeTitle: 'Habari! 👋 Karibu kwenye E-Library.',
            welcomeBody: 'Mimi ni msaidizi wako mahiri wa maktaba. Ninaweza kukusaidia kutafuta vitabu, kuchunguza makundi ya vitabu, kuelewa huduma za maktaba, na kutumia mfumo huu.\n\nNaweza kukusaidia nini leo?',
            errorConnection: 'Samahani, kwa sasa ninapata changamoto ya kuunganisha huduma. Tafadhali jaribu tena baada ya muda mfupi.',
            errorEmpty: 'Tafadhali andika ujumbe kwanza.',
            suggestionsTitle: 'Jaribu kuuliza:',
            suggestionGreeting: 'E-Library ni nini?',
            suggestionFindBook: 'Ninawezaje kutafuta kitabu?',
            suggestionAccount: 'Ninawezaje kufungua akaunti?',
            suggestionCategories: 'Ni makundi gani yanapatikana?',
            suggestionRead: 'Ninawezaje kusoma vitabu mtandaoni?',
            suggestionFavourite: 'Ninawezaje kuhifadhi vitabu vipendwa?',
            suggestionAI: 'Study AI inafanyaje kazi?',
            suggestionProgress: 'Naona wapi maendeleo yangu ya kusoma?'
        }
    };

    /**
     * Get a UI string in a specific language.
     */
    function uiString(key, lang) {
        const l = lang === 'sw' ? 'sw' : 'en';
        return UI_STRINGS[l][key] || UI_STRINGS.en[key] || '';
    }

    /**
     * Contextual suggestion sets — used by chatbot.js to build chips
     * based on the last topic the user asked about.
     */
    const SUGGESTION_SETS = {
        en: {
            default: [
                'What is E-Library?',
                'How can I find a book?',
                'How do I create an account?',
                'What categories are available?'
            ],
            account: [
                'How do I sign in?',
                'I forgot my password.',
                'What can I access after registration?'
            ],
            books: [
                'How can I search by author?',
                'What categories are available?',
                'How do I read a book?'
            ],
            dashboard: [
                'Where can I find my favourite books?',
                'How do I track my reading progress?',
                'How do I update my profile?'
            ],
            ai: [
                'How does Study AI work?',
                'Can I save my study notes?',
                'What can I ask the AI?'
            ],
            services: [
                'What digital services are available?',
                'How do I access research materials?',
                'How do I contact the library?'
            ]
        },
        sw: {
            default: [
                'E-Library ni nini?',
                'Ninawezaje kutafuta kitabu?',
                'Ninawezaje kufungua akaunti?',
                'Ni makundi gani yanapatikana?'
            ],
            account: [
                'Ninaingiaje?',
                'Nimesahau nenosiri langu.',
                'Ninaweza kufikia nini baada ya usajili?'
            ],
            books: [
                'Ninawezaje kutafuta kwa mwandishi?',
                'Ni makundi gani yanapatikana?',
                'Ninasomaje kitabu?'
            ],
            dashboard: [
                'Vitabu vipendwa viko wapi?',
                'Ninafuatiliaje maendeleo yangu ya kusoma?',
                'Ninasasishaje wasifu wangu?'
            ],
            ai: [
                'Study AI inafanyaje kazi?',
                'Ninaweza kuhifadhi maelezo yangu ya kusoma?',
                'Ninaweza kumuuliza AI nini?'
            ],
            services: [
                'Ni huduma gani za kidijitali zinapatikana?',
                'Ninawezaje kufikia nyenzo za utafiti?',
                'Ninawasilianaje na maktaba?'
            ]
        }
    };

    function getSuggestions(topic, lang) {
        const l = lang === 'sw' ? 'sw' : 'en';
        const set = SUGGESTION_SETS[l][topic] || SUGGESTION_SETS[l].default;
        return set.slice();
    }

    global.ChatbotLang = {
        detect: detectLanguage,
        ui: uiString,
        suggestions: getSuggestions,
        UI_STRINGS,
        SUGGESTION_SETS
    };
})(window);