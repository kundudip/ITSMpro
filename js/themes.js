// Theme Management System
class ThemeManager {
    constructor() {
        this.themes = [
            'light', 'dark', 'blue', 'green', 'purple', 'red', 'orange'
        ];
        this.currentTheme = 'light';
        this.init();
    }

    init() {
        this.loadSavedTheme();
        this.bindEvents();
        this.createThemeSelector();
    }

    loadSavedTheme() {
        const savedTheme = localStorage.getItem('selectedTheme');
        if (savedTheme && this.themes.includes(savedTheme)) {
            this.currentTheme = savedTheme;
        }
        this.applyTheme(this.currentTheme);
    }

    bindEvents() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    }

    toggleTheme() {
        // Simple toggle between light and dark
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    setTheme(themeName) {
        if (!this.themes.includes(themeName)) {
            console.warn(`Theme "${themeName}" not found`);
            return;
        }

        this.currentTheme = themeName;
        this.applyTheme(themeName);
        this.saveTheme(themeName);
        this.updateThemeToggleIcon();
        this.updateThemeSelector();
    }

    applyTheme(themeName) {
        // Remove all theme classes
        this.themes.forEach(theme => {
            document.body.classList.remove(`theme-${theme}`);
        });
        
        // Add new theme class
        document.body.classList.add(`theme-${themeName}`);
        
        // Update meta theme-color for mobile browsers
        this.updateMetaThemeColor(themeName);
    }

    updateMetaThemeColor(themeName) {
        let themeColor = '#667eea'; // default
        
        const themeColors = {
            light: '#667eea',
            dark: '#1f2937',
            blue: '#3b82f6',
            green: '#059669',
            purple: '#7c3aed',
            red: '#dc2626',
            orange: '#ea580c'
        };
        
        themeColor = themeColors[themeName] || themeColor;
        
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = 'theme-color';
            document.head.appendChild(metaThemeColor);
        }
        metaThemeColor.content = themeColor;
    }

    updateThemeToggleIcon() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                if (this.currentTheme === 'dark') {
                    icon.className = 'fas fa-sun';
                } else {
                    icon.className = 'fas fa-moon';
                }
            }
        }
    }

    saveTheme(themeName) {
        localStorage.setItem('selectedTheme', themeName);
    }

    createThemeSelector() {
        // Create theme selector for settings page
        const themeSelector = document.createElement('div');
        themeSelector.className = 'theme-selector';
        themeSelector.innerHTML = `
            <label class="form-label">Color Theme</label>
            <div class="theme-options">
                ${this.themes.map(theme => `
                    <div class="theme-option ${theme === this.currentTheme ? 'active' : ''}" 
                         data-theme="${theme}" 
                         title="${this.getThemeDisplayName(theme)}">
                    </div>
                `).join('')}
            </div>
        `;

        // Bind click events
        themeSelector.addEventListener('click', (e) => {
            if (e.target.classList.contains('theme-option')) {
                const theme = e.target.getAttribute('data-theme');
                this.setTheme(theme);
            }
        });

        // Store reference for later use
        this.themeSelectorElement = themeSelector;
    }

    updateThemeSelector() {
        if (this.themeSelectorElement) {
            const options = this.themeSelectorElement.querySelectorAll('.theme-option');
            options.forEach(option => {
                const theme = option.getAttribute('data-theme');
                if (theme === this.currentTheme) {
                    option.classList.add('active');
                } else {
                    option.classList.remove('active');
                }
            });
        }
    }

    getThemeDisplayName(theme) {
        const displayNames = {
            light: 'Light Theme',
            dark: 'Dark Theme',
            blue: 'Blue Theme',
            green: 'Green Theme',
            purple: 'Purple Theme',
            red: 'Red Theme',
            orange: 'Orange Theme'
        };
        return displayNames[theme] || theme;
    }

    getThemeSelector() {
        return this.themeSelectorElement;
    }

    getCurrentTheme() {
        return this.currentTheme;
    }

    // Auto theme detection based on system preference
    enableAutoTheme() {
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            
            const handleThemeChange = (e) => {
                if (!localStorage.getItem('selectedTheme')) {
                    this.setTheme(e.matches ? 'dark' : 'light');
                }
            };

            mediaQuery.addListener(handleThemeChange);
            handleThemeChange(mediaQuery);
        }
    }

    // Export theme configuration
    exportThemeConfig() {
        return {
            currentTheme: this.currentTheme,
            availableThemes: this.themes,
            themePreference: localStorage.getItem('selectedTheme')
        };
    }

    // Import theme configuration
    importThemeConfig(config) {
        if (config.themePreference && this.themes.includes(config.themePreference)) {
            this.setTheme(config.themePreference);
        }
    }

    // Theme-specific utilities
    isDarkTheme() {
        return this.currentTheme === 'dark';
    }

    isLightTheme() {
        return this.currentTheme === 'light';
    }

    getThemeCSS() {
        // Return CSS variables for current theme
        const styles = getComputedStyle(document.body);
        return {
            primaryColor: styles.getPropertyValue('--primary-color').trim(),
            backgroundColor: styles.getPropertyValue('--bg-color').trim(),
            textColor: styles.getPropertyValue('--text-color').trim(),
            borderColor: styles.getPropertyValue('--border-color').trim()
        };
    }

    // Animation for theme transitions
    animateThemeChange() {
        document.body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    // Custom theme creation (advanced feature)
    createCustomTheme(name, colors) {
        const customThemeCSS = `
            .theme-${name} {
                --primary-color: ${colors.primary};
                --bg-color: ${colors.background};
                --text-color: ${colors.text};
                --border-color: ${colors.border};
                /* Add more color variables as needed */
            }
        `;

        // Inject custom theme CSS
        let customStyleSheet = document.getElementById('custom-themes');
        if (!customStyleSheet) {
            customStyleSheet = document.createElement('style');
            customStyleSheet.id = 'custom-themes';
            document.head.appendChild(customStyleSheet);
        }

        customStyleSheet.textContent += customThemeCSS;
        
        // Add to available themes
        if (!this.themes.includes(name)) {
            this.themes.push(name);
        }
    }

    // Theme accessibility features
    enableHighContrast() {
        document.body.classList.add('high-contrast');
    }

    disableHighContrast() {
        document.body.classList.remove('high-contrast');
    }

    enableReducedMotion() {
        document.body.classList.add('reduced-motion');
    }

    disableReducedMotion() {
        document.body.classList.remove('reduced-motion');
    }

    // Theme analytics (for admin)
    getThemeUsageStats() {
        // This would typically connect to analytics service
        return {
            currentTheme: this.currentTheme,
            totalThemeChanges: parseInt(localStorage.getItem('themeChangeCount') || '0'),
            lastThemeChange: localStorage.getItem('lastThemeChange'),
            preferredThemes: this.getPreferredThemes()
        };
    }

    getPreferredThemes() {
        // Get theme usage from localStorage
        const usage = JSON.parse(localStorage.getItem('themeUsage') || '{}');
        return Object.entries(usage)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3)
            .map(([theme]) => theme);
    }

    trackThemeUsage(theme) {
        const usage = JSON.parse(localStorage.getItem('themeUsage') || '{}');
        usage[theme] = (usage[theme] || 0) + 1;
        localStorage.setItem('themeUsage', JSON.stringify(usage));
        
        const changeCount = parseInt(localStorage.getItem('themeChangeCount') || '0') + 1;
        localStorage.setItem('themeChangeCount', changeCount.toString());
        localStorage.setItem('lastThemeChange', new Date().toISOString());
    }
}

// Initialize theme manager
document.addEventListener('DOMContentLoaded', () => {
    window.themeManager = new ThemeManager();
});

// Add high contrast and reduced motion CSS
const accessibilityStyles = `
    .high-contrast {
        filter: contrast(150%);
    }
    
    .reduced-motion * {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
    }
    
    .theme-options {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        margin-top: 10px;
    }
    
    .theme-option {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        cursor: pointer;
        border: 2px solid transparent;
        transition: all 0.2s ease;
        position: relative;
        overflow: hidden;
    }
    
    .theme-option:hover {
        transform: scale(1.05);
        border-color: var(--text-secondary);
    }
    
    .theme-option.active {
        border-color: var(--primary-color);
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.2);
    }
    
    .theme-option.active::after {
        content: '✓';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: white;
        font-size: 16px;
        font-weight: bold;
        text-shadow: 0 0 3px rgba(0,0,0,0.5);
    }
`;

// Inject accessibility styles
const accessibilityStyleSheet = document.createElement('style');
accessibilityStyleSheet.textContent = accessibilityStyles;
document.head.appendChild(accessibilityStyleSheet);