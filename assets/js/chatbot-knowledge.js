/* ============================================================
   E-LIBRARY CHATBOT — KNOWLEDGE BASE
   Bilingual responses for the Zanzibar University E-Library.
   All content is grounded in the actual project (no invented
   books, authors or availability).
   ============================================================ */
(function (global) {
    'use strict';

    // ------------------------------------------------------------
    // Book data (matches explore.html / index.html catalogue)
    // ------------------------------------------------------------
    const BOOKS = [
        { title: 'Research Methods for University Students', author: 'Prof. A. Mwinyi', category: 'Education' },
        { title: 'Uchambuzi wa Fasihi ya Kiswahili', author: 'Dr. S. Abdulrahman', category: 'Literature' },
        { title: 'Islamic Finance: Theory and Practice', author: 'Dr. H. Al-Busaidi', category: 'Business' },
        { title: 'Introduction to Computer Science', author: 'Dr. F. Juma', category: 'Technology' },
        { title: 'Principles of Management', author: 'Prof. M. Hamad', category: 'Business' },
        { title: 'African History: A Comprehensive Survey', author: 'Dr. J. Kimambo', category: 'History' },
        { title: 'Introduction to Public Health', author: 'Dr. Z. Mohammed', category: 'Medicine & Health' },
        { title: 'The Holy Qur\'an: Translation and Commentary', author: 'Abdullah Yusuf Ali', category: 'Islamic Studies' },
        { title: 'Fundamentals of Physics', author: 'Dr. K. Mwamba', category: 'Science' },
        { title: 'Kiswahili Grammar for Beginners', author: 'Mwalimu A. Hassan', category: 'Literature' },
        { title: 'Digital Marketing Strategy', author: 'Dr. R. Said', category: 'Business' },
        { title: 'Journal of East African Studies', author: 'ZU Research Dept.', category: 'History' },
        { title: 'Marine Biology of the Indian Ocean', author: 'Dr. L. Baraka', category: 'Science' },
        { title: 'Introduction to Islamic Law', author: 'Prof. Y. Othman', category: 'Islamic Studies' },
        { title: 'Statistics for Researchers', author: 'Dr. N. Suleiman', category: 'Education' }
    ];

    const CATEGORIES = [
        { name: 'Islamic Studies', desc: 'Qur\'anic sciences, Hadith, Fiqh, and Islamic thought' },
        { name: 'Education', desc: 'Pedagogy, curriculum studies, and teaching methodologies' },
        { name: 'Business & Finance', desc: 'Management, entrepreneurship, accounting, and Islamic finance' },
        { name: 'Law & Shariah', desc: 'Constitutional law, civil law, and Islamic jurisprudence' },
        { name: 'Computer Science & IT', desc: 'Programming, algorithms, networking, and artificial intelligence' },
        { name: 'Science', desc: 'Physics, chemistry, biology, and environmental studies' },
        { name: 'Marine & Environmental Studies', desc: 'Indian Ocean ecosystems, marine biology, and sustainability' },
        { name: 'Medicine & Health Sciences', desc: 'Public health, nursing, clinical medicine, and pharmacy' },
        { name: 'Literature & Languages', desc: 'Kiswahili literature, English, Arabic, and African writing' },
        { name: 'History & Heritage', desc: 'Zanzibar, East Africa, the Swahili coast, and world civilizations' }
    ];

    // ------------------------------------------------------------
    // Intent patterns — English + Swahili
    // ------------------------------------------------------------
    const INTENTS = [
        // Greetings
        {
            id: 'greeting',
            patterns: [
                /^(hi|hello|hey|habari|mambo|hujambo|shikamoo|salama|salam)\b/i,
                /habari\s+za\s+(asubuhi|mchana|jioni)/i,
                /^good\s+(morning|afternoon|evening|day)/i
            ],
            en: 'Hello! 👋 Welcome to E-Library. How can I help you today? You can ask me about books, categories, your account, reading services, and more.',
            sw: 'Habari! 👋 Karibu E-Library. Naweza kukusaidia nini leo? Unaweza kuniuliza kuhusu vitabu, makundi, akaunti yako, huduma za kusoma na zaidi.'
        },
        // How are you
        {
            id: 'how_are_you',
            patterns: [/how\s+are\s+you/i, /unaendeleaje/i, /vipi\s+leo/i, /uko\s+vipi/i],
            en: 'I\'m doing great, thank you for asking! I\'m ready to help you explore E-Library. How are you doing today?',
            sw: 'Nzuri sana, asante kwa kuniuliza! Nipo tayari kukusaidia kuchunguza E-Library. Wewe unaendeleaje leo?'
        },
        // Thanks
        {
            id: 'thanks',
            patterns: [/\bthank(s| you)?\b/i, /asante/i, /nashukuru/i],
            en: 'You\'re very welcome! I\'m always happy to help. If you have any more questions about E-Library, feel free to ask.',
            sw: 'Karibu sana! Nipo hapa kukusaidia wakati wowote. Kama una maswali zaidi kuhusu E-Library, usisite kuuliza.'
        },
        // Goodbye
        {
            id: 'goodbye',
            patterns: [/\bbye\b/i, /goodbye/i, /see you/i, /kwaheri/i, /tutaonana/i],
            en: 'Goodbye! 👋 Come back anytime if you need help with E-Library. Happy reading!',
            sw: 'Kwaheri! 👋 Rudi wakati wowote kama unahitaji msaada na E-Library. Furaha ya kusoma!'
        },
        // Who are you / name
        {
            id: 'who_are_you',
            patterns: [/who are you/i, /your name/i, /what are you/i, /wewe ni nani/i, /jina lako/i],
            en: 'I\'m the E-Library AI Assistant — a virtual library companion developed for the Zanzibar University E-Library platform. I help students, researchers and visitors discover books, understand the platform, and use library services.',
            sw: 'Mimi ni Msaidizi wa AI wa E-Library — mwenzako wa maktaba ulioandaliwa kwa ajili ya mfumo wa Maktaba ya Chuo Kikuu cha Zanzibar. Ninasaidia wanafunzi, watafiti na wageni kugundua vitabu, kuelewa mfumo, na kutumia huduma za maktaba.'
        },
        // What is E-Library
        {
            id: 'about',
            patterns: [
                /what is (the )?e-?library/i,
                /about (the )?(e-?library|platform|system)/i,
                /e-?library ni nini/i,
                /kuhusu (e-?library|mfumo|maktaba)/i,
                /what can you do/i,
                /unaweza kunisaidia nini/i
            ],
            en: '<strong>E-Library</strong> is the Zanzibar University Digital Library — a modern platform where students, researchers, and visitors can discover books, explore academic categories, and read digital resources. It brings together <strong>1,500+ eBooks</strong>, research materials, and the physical library\'s collections into one accessible online space. It\'s designed to make learning easier, faster, and available 24/7.',
            sw: '<strong>E-Library</strong> ni Maktaba ya Kidijitali ya Chuo Kikuu cha Zanzibar — jukwaa la kisasa ambapo wanafunzi, watafiti na wageni wanaweza kugundua vitabu, kuchunguza makundi ya kitaaluma, na kusoma rasilimali za kidijitali. Inaunganisha <strong>vitabu 1,500+ vya kielektroniki</strong>, nyenzo za utafiti, na mkusanyiko wa maktaba halisi katika nafasi moja ya mtandaoni. Imeundwa kufanya kujifunza kuwa rahisi, haraka na kupatikana 24/7.'
        },
        // How to find a book
        {
            id: 'find_book',
            patterns: [
                /how (can|do) i find (a )?book/i,
                /find (a )?book/i,
                /search (for )?(a )?book/i,
                /how (can|do) i search/i,
                /naweza(kupataje|kutafuta)/i,
                /kutafuta kitabu/i,
                /tafuta kitabu/i
            ],
            en: '<strong>Finding a book is easy:</strong><br><br>1. Click <strong>Explore Books</strong> in the sidebar menu<br>2. Type the title, author, or ISBN in the search bar<br>3. Or use the <strong>Categories</strong> filter to browse<br>4. Click a book card to see details<br><br>Tip: You can also use the <strong>popular searches</strong> on the home page for quick access to common topics.',
            sw: '<strong>Kutafuta kitabu ni rahisi:</strong><br><br>1. Bonyeza <strong>Vinjari Vitabu</strong> kwenye menyu ya pembeni<br>2. Andika jina, mwandishi au ISBN kwenye sehemu ya utafutaji<br>3. Au tumia kichujio cha <strong>Makundi</strong> kuchunguza<br>4. Bonyeza kadi ya kitabu kuona maelezo<br><br>Kidokezo: Unaweza pia kutumia <strong>utafutaji maarufu</strong> kwenye ukurasa wa mwanzo.'
        },
        // Account
        {
            id: 'account',
            patterns: [
                /how (do|can) i (create|make|open|register) (an )?account/i,
                /sign\s?up/i,
                /register/i,
                /how (do|can) i sign\s?in/i,
                /login/i,
                /forgot (my )?password/i,
                /reset password/i,
                /akaunti/i,
                /jisajili/i,
                /kufungua akaunti/i,
                /ingia/i,
                /nenosiri/i
            ],
            en: '<strong>Creating an account is free:</strong><br><br>1. Click <strong>Sign Up</strong> at the top of any page<br>2. Enter your full name, email, username, and password<br>3. Accept the Terms &amp; Conditions (scroll to the bottom)<br>4. Click <strong>Create Account</strong><br><br>After registering, you can <strong>Sign In</strong> with your email or username and password. If you forget your password, click <strong>"Forgot Password?"</strong> on the Sign In page to receive a reset link.<br><br>Accounts are free for all Zanzibar University students and staff.',
            sw: '<strong>Kufungua akaunti ni bure:</strong><br><br>1. Bonyeza <strong>Jisajili</strong> juu ya ukurasa wowote<br>2. Weka jina lako kamili, barua pepe, jina la mtumiaji, na nenosiri<br>3. Kubali Masharti na Vigezo (sogeza hadi chini)<br>4. Bonyeza <strong>Fungua Akaunti</strong><br><br>Baada ya kujisajili, unaweza <strong>Kuingia</strong> kwa barua pepe au jina la mtumiaji na nenosiri. Umesahau nenosiri? Bonyeza <strong>"Umesahau Nenosiri?"</strong> kwenye ukurasa wa kuingia ili kupokea kiungo cha kubadilisha.<br><br>Akaunti ni bure kwa wanafunzi na wafanyakazi wote wa Chuo Kikuu cha Zanzibar.'
        },
        // Categories
        {
            id: 'categories',
            patterns: [
                /what (book )?categories/i,
                /what categories/i,
                /list (of )?categories/i,
                /makundi gani/i,
                /ni makundi gani/i,
                /kundi/i
            ],
            en: `<strong>Available categories in E-Library:</strong><br><br>${CATEGORIES.map(c => `• <strong>${c.name}</strong> — ${c.desc}`).join('<br>')}<br><br>Click <strong>Categories</strong> in the sidebar to browse all of them.`,
            sw: `<strong>Makundi yanayopatikana katika E-Library:</strong><br><br>${CATEGORIES.map(c => `• <strong>${c.name}</strong> — ${c.desc}`).join('<br>')}<br><br>Bonyeza <strong>Makundi</strong> kwenye menyu ya pembeni ili kuchunguza yote.`
        },
        // Books list
        {
            id: 'books',
            patterns: [
                /what books/i,
                /available books/i,
                /books (do you|are)/i,
                /show me books/i,
                /vitabu gani/i,
                /vitabu vilivyopo/i,
                /onyesha vitabu/i
            ],
            en: `<strong>Sample books currently in the library:</strong><br><br>${BOOKS.slice(0, 8).map(b => `• <strong>${b.title}</strong> by ${b.author} (${b.category})`).join('<br>')}<br><br>Visit <strong>Explore Books</strong> to see the full catalogue.`,
            sw: `<strong>Baadhi ya vitabu vilivyopo maktabani:</strong><br><br>${BOOKS.slice(0, 8).map(b => `• <strong>${b.title}</strong> — ${b.author} (${b.category})`).join('<br>')}<br><br>Tembelea <strong>Vinjari Vitabu</strong> kuona orodha kamili.`
        },
        // Read online
        {
            id: 'read_online',
            patterns: [
                /how (do|can) i read/i,
                /read (books?|online)/i,
                /open (a )?book/i,
                /reading interface/i,
                /kusoma vitabu/i,
                /ninasomaje/i,
                /kufungua kitabu/i
            ],
            en: '<strong>Reading books online:</strong><br><br>1. <strong>Sign In</strong> to your account first (reading requires a session)<br>2. Open <strong>Explore Books</strong><br>3. Click any book card<br>4. You\'ll be taken to the reading workspace where you can navigate pages, adjust text size, use reading themes, and save bookmarks<br><br>Note: Reading is available to registered users. If you\'re not signed in, you\'ll be asked to sign in first.',
            sw: '<strong>Kusoma vitabu mtandaoni:</strong><br><br>1. <strong>Ingia</strong> kwenye akaunti yako kwanza (kusoma kunahitaji kipindi)<br>2. Fungua <strong>Vinjari Vitabu</strong><br>3. Bonyeza kadi yoyote ya kitabu<br>4. Utaelekezwa kwenye nafasi ya kusoma ambapo unaweza kubadilisha kurasa, kurekebisha ukubwa wa maandishi, kutumia mada za kusoma, na kuhifadhi alama<br><br>Kumbuka: Kusoma kunapatikana kwa watumiaji waliosajiliwa. Kama haujaingia, utaombwa kuingia kwanza.'
        },
        // Dashboard
        {
            id: 'dashboard',
            patterns: [
                /dashboard/i,
                /my account/i,
                /profile/i,
                /settings/i,
                /dashibodi/i,
                /wasifu/i,
                /mipangilio/i
            ],
            en: '<strong>Your personal dashboard</strong> gives you access to:<br><br>• <strong>Overview</strong> — your reading activity and stats<br>• <strong>My Books</strong> — books you\'ve borrowed or saved<br>• <strong>Favourites</strong> — books you\'ve marked as favourite<br>• <strong>Study AI</strong> — the AI study assistant<br>• <strong>Reading Goals</strong> — set and track your reading targets<br>• <strong>Visits</strong> — recent activity<br>• <strong>Reports</strong> — your reading statistics<br>• <strong>Notifications</strong> — updates and reminders<br>• <strong>Profile &amp; Settings</strong> — manage your account<br><br>You\'ll reach your dashboard automatically after signing in.',
            sw: '<strong>Dashibodi yako binafsi</strong> inakupa ufikiaji wa:<br><br>• <strong>Muhtasari</strong> — shughuli zako za kusoma na takwimu<br>• <strong>Vitabu Vyangu</strong> — vitabu ulivyokopa au kuhifadhi<br>• <strong>Vipendwa</strong> — vitabu ulivyoweka alama<br>• <strong>Study AI</strong> — msaidizi wa kusoma wa AI<br>• <strong>Malengo ya Kusoma</strong> — weka na fuatilia malengo yako<br>• <strong>Ziara</strong> — shughuli za hivi karibuni<br>• <strong>Ripoti</strong> — takwimu zako za kusoma<br>• <strong>Arifa</strong> — taarifa na vikumbusho<br>• <strong>Wasifu na Mipangilio</strong> — simamia akaunti yako<br><br>Utafika kwenye dashibodi yako kiotomatiki baada ya kuingia.'
        },
        // Study AI
        {
            id: 'study_ai',
            patterns: [
                /study\s?ai/i,
                /ai (study|assistant)/i,
                /how does (the )?ai work/i,
                /study with ai/i,
                /msaidizi wa ai/i,
                /study ai inafanyaje/i
            ],
            en: '<strong>Study with AI</strong> is our intelligent study companion. It can:<br><br>• Answer questions about your courses<br>• Summarize chapters and articles<br>• Explain complex concepts in simple terms<br>• Create study plans for exams<br>• Recommend relevant library resources<br><br>You can find it in the sidebar under <strong>Study with AI</strong>, or inside your dashboard.',
            sw: '<strong>Study with AI</strong> ni mwenzako mahiri wa kusoma. Inaweza:<br><br>• Kujibu maswali kuhusu kozi zako<br>• Kufupisha sura na makala<br>• Kueleza dhana ngumu kwa maneno rahisi<br>• Kuunda mipango ya kusoma kwa mitihani<br>• Kupendekeza rasilimali muhimu za maktaba<br><br>Unaweza kuipata kwenye menyu ya pembeni chini ya <strong>Study with AI</strong>, au ndani ya dashibodi yako.'
        },
        // Services
        {
            id: 'services',
            patterns: [
                /what services/i,
                /library services/i,
                /what can i do/i,
                /huduma gani/i,
                /huduma za maktaba/i
            ],
            en: '<strong>Zanzibar University E-Library offers:</strong><br><br>• <strong>Digital Lending</strong> — access 1,500+ eBooks 24/7<br>• <strong>Research Support</strong> — e-journals, theses, and the ZU Research Repository<br>• <strong>User Training</strong> — information literacy sessions and orientation<br>• <strong>Reading Spaces</strong> — a 200-seat reading hall with Wi-Fi<br>• <strong>AI Study Assistant</strong> — intelligent learning support<br>• <strong>Smart Search</strong> — search across books, categories, and authors<br><br>Visit the <strong>Library Services</strong> page for full details.',
            sw: '<strong>Maktaba ya Chuo Kikuu cha Zanzibar inatoa:</strong><br><br>• <strong>Ukopaji wa Kidijitali</strong> — vitabu 1,500+ vya kielektroniki 24/7<br>• <strong>Msaada wa Utafiti</strong> — majarida ya kielektroniki, tasnifu, na Hazina ya Utafiti ya ZU<br>• <strong>Mafunzo ya Watumiaji</strong> — vipindi vya ujuzi wa taarifa na mafunzo ya mwanzo<br>• <strong>Nafasi za Kusoma</strong> — ukumbi wa viti 200 wenye Wi-Fi<br>• <strong>Msaidizi wa AI</strong> — msaada wa kujifunza kwa akili<br>• <strong>Utafutaji Mahiri</strong> — tafuta vitabu, makundi, na waandishi<br><br>Tembelea ukurasa wa <strong>Huduma za Maktaba</strong> kwa maelezo kamili.'
        },
        // Contact
        {
            id: 'contact',
            patterns: [
                /contact/i,
                /how (do|can) i reach/i,
                /email/i,
                /phone/i,
                /support/i,
                /wasiliana/i,
                /barua pepe/i,
                /simu/i,
                /msaada/i
            ],
            en: '<strong>Contact Zanzibar University E-Library:</strong><br><br>• <strong>Email:</strong> library@zanvarsity.ac.tz<br>• <strong>General enquiries:</strong> info@zanvarsity.ac.tz<br>• <strong>Phone:</strong> +255 772 601 303 (Admissions Office)<br>• <strong>Visits:</strong> Tunguu Campus (19 km from Zanzibar Town) and Mpendae Campus<br>• <strong>Office hours:</strong> Mon–Fri, 8:00am–3:30pm<br><br>Visit the <strong>Contact Us</strong> page for a message form.',
            sw: '<strong>Wasiliana na Maktaba ya Chuo Kikuu cha Zanzibar:</strong><br><br>• <strong>Barua pepe:</strong> library@zanvarsity.ac.tz<br>• <strong>Maswali ya jumla:</strong> info@zanvarsity.ac.tz<br>• <strong>Simu:</strong> +255 772 601 303 (Ofisi ya Udahili)<br>• <strong>Ziara:</strong> Chuo cha Tunguu (km 19 kutoka Mji wa Zanzibar) na Chuo cha Mpendae<br>• <strong>Saa za kazi:</strong> Jumatatu–Ijumaa, 8:00am–3:30pm<br><br>Tembelea ukurasa wa <strong>Wasiliana Nasi</strong> kwa fomu ya ujumbe.'
        },
        // Popular / recommendations
        {
            id: 'recommend',
            patterns: [
                /recommend/i,
                /suggest (a )?book/i,
                /what should i read/i,
                /popular book/i,
                /pendekeza/i,
                /nipendekezee kitabu/i,
                /maarufu/i
            ],
            en: `<strong>Popular books in the library right now:</strong><br><br>${BOOKS.slice(0, 5).map(b => `• <strong>${b.title}</strong> by ${b.author}`).join('<br>')}<br><br>Tell me your interests (e.g. "Islamic studies", "programming", "Kiswahili literature") and I can suggest more specific titles.`,
            sw: `<strong>Vitabu maarufu maktabani sasa:</strong><br><br>${BOOKS.slice(0, 5).map(b => `• <strong>${b.title}</strong> — ${b.author}`).join('<br>')}<br><br>Niambie unavyopenda (mfano: "masomo ya Kiislamu", "programu", "fasihi ya Kiswahili") na nitakupendekezea vitabu maalum.`
        }
    ];

    // ------------------------------------------------------------
    // Generic responses
    // ------------------------------------------------------------
    const FALLBACK = {
        en: 'I\'m not sure I understood that. I\'m here to help with anything about the E-Library — books, categories, your account, reading services, and the platform itself. Could you rephrase your question? Or try one of the suggestions below.',
        sw: 'Sijaelewa vizuri. Nipo hapa kukusaidia kuhusu E-Library — vitabu, makundi, akaunti yako, huduma za kusoma, na mfumo wenyewe. Unaweza kurudia swali lako? Au jaribu moja ya mapendekezo hapa chini.'
    };

    const GREETING_ONLY = {
        en: 'Hey there! 👋 Welcome to E-Library. How can I help you today?',
        sw: 'Habari! 👋 Karibu E-Library. Naweza kukusaidia nini leo?'
    };

    /**
     * Find the best matching intent for a user message.
     * @param {string} text
     * @returns {object|null}
     */
    function matchIntent(text) {
        if (!text) return null;
        for (let i = 0; i < INTENTS.length; i++) {
            const intent = INTENTS[i];
            for (let j = 0; j < intent.patterns.length; j++) {
                if (intent.patterns[j].test(text)) {
                    return intent;
                }
            }
        }
        return null;
    }

    /**
     * Build a response from the local knowledge base.
     * @param {string} text
     * @param {string} lang 'en' | 'sw'
     * @returns {{text: string, intent: string, topic: string}}
     */
    function respond(text, lang) {
        const l = lang === 'sw' ? 'sw' : 'en';
        const intent = matchIntent(text);

        if (intent) {
            return {
                text: intent[l] || intent.en,
                intent: intent.id,
                topic: topicForIntent(intent.id)
            };
        }

        // Special: very short greeting-only message → greeting response
        if (/^\s*(hi|hey|hello|habari|mambo|hujambo|shikamoo)\s*[!?.]*\s*$/i.test(text)) {
            return {
                text: GREETING_ONLY[l],
                intent: 'greeting',
                topic: 'default'
            };
        }

        // Fallback
        return {
            text: FALLBACK[l],
            intent: 'fallback',
            topic: 'default'
        };
    }

    function topicForIntent(id) {
        switch (id) {
            case 'account': return 'account';
            case 'find_book':
            case 'books':
            case 'read_online':
            case 'recommend': return 'books';
            case 'dashboard': return 'dashboard';
            case 'study_ai': return 'ai';
            case 'services': return 'services';
            default: return 'default';
        }
    }

    global.ChatbotKnowledge = {
        respond,
        matchIntent,
        BOOKS,
        CATEGORIES,
        INTENTS
    };
})(window);