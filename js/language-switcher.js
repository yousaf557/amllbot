document.addEventListener('DOMContentLoaded', function() {
    // Store original hardcoded content
    const originalContent = {};
    
    // Get default language from HTML or use 'en'
    const languageData = document.getElementById('language-data');
    const defaultLang = languageData ? languageData.dataset.defaultLang || 'en' : 'en';
    
    let currentLanguage = localStorage.getItem('preferredLanguage') || defaultLang;
    let translations = {};

    // Store original content before any translations
    function storeOriginalContent() {
        document.querySelectorAll('[data-translate]').forEach(el => {
            const key = el.getAttribute('data-translate');
            originalContent[key] = el.textContent;
        });
        
        document.querySelectorAll('[data-translate-alt]').forEach(el => {
            const key = el.getAttribute('data-translate-alt');
            originalContent[key] = el.getAttribute('alt');
        });
    }

    // Apply translations to the page
    function applyTranslations() {
        // If English is selected, restore original content
        if (currentLanguage === 'en') {
            restoreOriginalContent();
            return;
        }
        
        if (!translations) return;
        
        // Update all translatable elements
        document.querySelectorAll('[data-translate]').forEach(el => {
            const keys = el.getAttribute('data-translate').split('.');
            let value = translations;
            
            try {
                keys.forEach(key => {
                    value = value[key];
                });
                
                if (value !== undefined) {
                    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                        el.value = value;
                    } else {
                        el.textContent = value;
                    }
                }
            } catch (e) {
                console.warn(`Missing translation for: ${el.getAttribute('data-translate')}`);
            }
        });

        // Update alt texts
        document.querySelectorAll('[data-translate-alt]').forEach(el => {
            const keys = el.getAttribute('data-translate-alt').split('.');
            let value = translations;
            
            try {
                keys.forEach(key => {
                    value = value[key];
                });
                
                if (value !== undefined) {
                    el.setAttribute('alt', value);
                }
            } catch (e) {
                console.warn(`Missing alt translation for: ${el.getAttribute('data-translate-alt')}`);
            }
        });
    }

    // Restore original content
    function restoreOriginalContent() {
        document.querySelectorAll('[data-translate]').forEach(el => {
            const key = el.getAttribute('data-translate');
            if (originalContent[key]) {
                el.textContent = originalContent[key];
            }
        });
        
        document.querySelectorAll('[data-translate-alt]').forEach(el => {
            const key = el.getAttribute('data-translate-alt');
            if (originalContent[key]) {
                el.setAttribute('alt', originalContent[key]);
            }
        });
    }

    // Load translations
    async function loadTranslations(lang) {
        if (lang === 'en') {
            // For English, we'll use the original content
            storeOriginalContent();
            applyTranslations(); // This will restore original content
            localStorage.setItem('preferredLanguage', lang);
            return;
        }
        
        try {
            const response = await fetch(`./locales/${lang}.json`);
            if (!response.ok) throw new Error('Failed to load translations');
            translations = await response.json();
            applyTranslations();
            localStorage.setItem('preferredLanguage', lang);
        } catch (error) {
            console.error('Error loading translations:', error);
            if (lang !== 'en') loadTranslations('en'); // Fallback to English
        }
    }

    // Initialize language switcher
    function initLanguageSwitcher() {
        // Set initial language display
        updateLanguageDisplay(currentLanguage);
        
        // Setup click handlers for all language options
        document.querySelectorAll('.language-option, .vertical-language-option').forEach(option => {
            option.addEventListener('click', (e) => {
                e.preventDefault();
                const lang = option.dataset.lang;
                if (lang && lang !== currentLanguage) {
                    currentLanguage = lang;
                    loadTranslations(lang);
                    updateLanguageDisplay(lang);
                    
                    // Close dropdowns
                    document.querySelector('.language-dropdown').style.display = 'none';
                    document.querySelector('.vertical-language-dropdown').style.display = 'none';
                }
            });
        });
    }

    // Update language selector displays
    function updateLanguageDisplay(lang) {
        const languages = {
            en: { full: 'English (EN)', short: 'EN' },
            ua: { full: 'Українська (UA)', short: 'UA' },
            ru: { full: 'Русский (RU)', short: 'RU' },
            es: { full: 'Español (ES)', short: 'ES' },
            fr: { full: 'Français (FR)', short: 'FR' }
        };

        // Update desktop selector
        const desktopSelector = document.querySelector('.language-selector');
        if (desktopSelector) {
            desktopSelector.innerHTML = `${languages[lang]?.full || lang}`;
        }

        // Update mobile selector
        const mobileSelector = document.querySelector('.mobile-language-selector .language-selector');
        if (mobileSelector) {
            mobileSelector.innerHTML = `${languages[lang]?.full || lang}`;
        }
    }

    // Start everything
    storeOriginalContent(); // Store original content first
    loadTranslations(currentLanguage);
    initLanguageSwitcher();
});