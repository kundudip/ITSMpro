// Main Application Controller
class App {
    constructor() {
        this.currentUser = null;
        this.currentPage = null;
        this.sidebarCollapsed = false;
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkAuthStatus();
        this.initializeTheme();
    }

    bindEvents() {
        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebarToggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => this.toggleSidebar());
        }

        // User menu toggle
        const userMenuBtn = document.getElementById('userMenuBtn');
        const userDropdown = document.getElementById('userDropdown');
        if (userMenuBtn && userDropdown) {
            userMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                userDropdown.classList.toggle('show');
            });

            // Close dropdown when clicking outside
            document.addEventListener('click', () => {
                userDropdown.classList.remove('show');
            });
        }

        // Navigation links
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-page]') || e.target.closest('[data-page]')) {
                e.preventDefault();
                const link = e.target.matches('[data-page]') ? e.target : e.target.closest('[data-page]');
                const page = link.getAttribute('data-page');
                this.navigateTo(page);
            }
        });

        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }
    }

    checkAuthStatus() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showMainApp();
        } else {
            this.showLoginScreen();
        }
    }

    showLoginScreen() {
        document.getElementById('loginScreen').classList.remove('hidden');
        document.getElementById('mainApp').classList.add('hidden');
    }

    showMainApp() {
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');
        
        if (this.currentUser) {
            this.setupUserInterface();
            this.loadDefaultPage();
        }
    }

    setupUserInterface() {
        const { username, userType } = this.currentUser;
        
        // Update user display
        document.getElementById('currentUser').textContent = username;
        
        // Show appropriate menu
        this.hideAllMenus();
        const menuId = `${userType}Menu`;
        const menu = document.getElementById(menuId);
        if (menu) {
            menu.classList.remove('hidden');
        }
    }

    hideAllMenus() {
        document.getElementById('adminMenu').classList.add('hidden');
        document.getElementById('agentMenu').classList.add('hidden');
        document.getElementById('userMenu').classList.add('hidden');
    }

    loadDefaultPage() {
        const defaultPages = {
            admin: 'admin-dashboard',
            agent: 'agent-dashboard',
            user: 'user-chat'
        };
        
        const defaultPage = defaultPages[this.currentUser.userType];
        if (defaultPage) {
            this.navigateTo(defaultPage);
        }
    }

    navigateTo(page) {
        // Update active navigation
        this.updateActiveNav(page);
        
        // Load page content
        this.loadPageContent(page);
        
        this.currentPage = page;
    }

    updateActiveNav(page) {
        // Remove active class from all nav links
        document.querySelectorAll('.sidebar-nav a').forEach(link => {
            link.classList.remove('active');
        });
        
        // Add active class to current page
        const activeLink = document.querySelector(`[data-page="${page}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }

    loadPageContent(page) {
        const mainContent = document.getElementById('mainContent');
        
        // Show loading state
        mainContent.innerHTML = `
            <div class="flex-center" style="height: 200px;">
                <div class="spinner"></div>
            </div>
        `;
        
        // Simulate loading and render page
        setTimeout(() => {
            const content = this.getPageContent(page);
            mainContent.innerHTML = content;
            
            // Initialize page-specific functionality
            this.initPageFunctionality(page);
        }, 300);
    }

    getPageContent(page) {
        const pageContents = {
            // Admin Pages
            'admin-dashboard': this.getAdminDashboardContent(),
            'admin-analytics': this.getAdminAnalyticsContent(),
            'admin-users': this.getAdminUsersContent(),
            'admin-agents': this.getAdminAgentsContent(),
            'admin-chats': this.getAdminChatsContent(),
            'admin-data-feed': this.getAdminDataFeedContent(),
            'admin-settings': this.getAdminSettingsContent(),
            'admin-reports': this.getAdminReportsContent(),
            
            // Agent Pages
            'agent-dashboard': this.getAgentDashboardContent(),
            'agent-chats': this.getAgentChatsContent(),
            'agent-queue': this.getAgentQueueContent(),
            'agent-status': this.getAgentStatusContent(),
            'agent-availability': this.getAgentAvailabilityContent(),
            'agent-reports': this.getAgentReportsContent(),
            'agent-performance': this.getAgentPerformanceContent(),
            
            // User Pages
            'user-chat': this.getUserChatContent(),
            'user-history': this.getUserHistoryContent(),
            'user-help': this.getUserHelpContent(),
            'user-feedback': this.getUserFeedbackContent()
        };
        
        return pageContents[page] || '<div class="page-container"><h1>Page Not Found</h1></div>';
    }

    initPageFunctionality(page) {
        // Initialize page-specific JavaScript functionality
        switch (page) {
            case 'admin-dashboard':
                if (window.AdminDashboard) {
                    new AdminDashboard();
                }
                break;
            case 'admin-users':
                if (window.UserManagement) {
                    new UserManagement();
                }
                break;
            case 'agent-dashboard':
                if (window.AgentDashboard) {
                    new AgentDashboard();
                }
                break;
            case 'user-chat':
                if (window.UserChat) {
                    new UserChat();
                }
                break;
            // Add more page initializations as needed
        }
    }

    toggleSidebar() {
        const mainApp = document.getElementById('mainApp');
        const sidebar = document.getElementById('sidebar');
        
        this.sidebarCollapsed = !this.sidebarCollapsed;
        
        if (this.sidebarCollapsed) {
            mainApp.classList.add('sidebar-collapsed');
        } else {
            mainApp.classList.remove('sidebar-collapsed');
        }
        
        // On mobile, show/hide sidebar
        if (window.innerWidth <= 768) {
            sidebar.classList.toggle('show');
        }
    }

    logout() {
        localStorage.removeItem('currentUser');
        this.currentUser = null;
        this.currentPage = null;
        this.showLoginScreen();
        
        // Reset any active states
        this.hideAllMenus();
        document.getElementById('mainContent').innerHTML = '';
    }

    initializeTheme() {
        const savedTheme = localStorage.getItem('selectedTheme') || 'light';
        document.body.className = `theme-${savedTheme}`;
    }

    // Utility methods
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span>${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);
        
        // Manual close
        notification.querySelector('.notification-close').addEventListener('click', () => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        });
    }

    // Utility methods
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span>${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);
        
        // Manual close
        notification.querySelector('.notification-close').addEventListener('click', () => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        });
    }

    // Page Content Methods (will be expanded in separate files)
    getAdminDashboardContent() {
        return `
            <div class="page-container fade-in">
                <div class="page-header">
                    <h1 class="page-title">Admin Dashboard</h1>
                    <p class="page-subtitle">System overview and key metrics</p>
                </div>
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-users"></i></div>
                        <div class="stat-value" id="totalUsers">0</div>
                        <div class="stat-label">Total Users</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-headset"></i></div>
                        <div class="stat-value" id="activeAgents">0</div>
                        <div class="stat-label">Active Agents</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-comments"></i></div>
                        <div class="stat-value" id="activeChats">0</div>
                        <div class="stat-label">Active Chats</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-clock"></i></div>
                        <div class="stat-value" id="avgResponseTime">0</div>
                        <div class="stat-label">Avg Response Time</div>
                    </div>
                </div>
                
                <div class="grid grid-2">
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Recent Activity</h3>
                        </div>
                        <div id="recentActivity">
                            <!-- Activity content will be loaded here -->
                        </div>
                    </div>
                    
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">System Status</h3>
                        </div>
                        <div id="systemStatus">
                            <!-- System status will be loaded here -->
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getUserChatContent() {
        return `
            <div class="page-container fade-in">
                <div class="page-header">
                    <h1 class="page-title">Chat Support</h1>
                    <p class="page-subtitle">Get help from our support team</p>
                </div>
                
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Start New Chat</h3>
                    </div>
                    <div class="form-row">
                        <div class="form-col">
                            <label class="form-label">Subject</label>
                            <input type="text" class="form-input" id="chatSubject" placeholder="What can we help you with?">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-col">
                            <label class="form-label">Message</label>
                            <textarea class="form-textarea" id="chatMessage" placeholder="Describe your issue or question..."></textarea>
                        </div>
                    </div>
                    <button class="btn btn-primary" id="startChatBtn">
                        <i class="fas fa-comment"></i> Start Chat
                    </button>
                </div>
                
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Quick Help</h3>
                    </div>
                    <div class="grid grid-3">
                        <div class="help-item">
                            <h4><i class="fas fa-question-circle"></i> FAQ</h4>
                            <p>Find answers to common questions</p>
                        </div>
                        <div class="help-item">
                            <h4><i class="fas fa-book"></i> Documentation</h4>
                            <p>Browse our help documentation</p>
                        </div>
                        <div class="help-item">
                            <h4><i class="fas fa-video"></i> Tutorials</h4>
                            <p>Watch step-by-step tutorials</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getAgentDashboardContent() {
        return `
            <div class="page-container fade-in">
                <div class="page-header">
                    <h1 class="page-title">Agent Dashboard</h1>
                    <p class="page-subtitle">Manage your chats and availability</p>
                </div>
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-comments"></i></div>
                        <div class="stat-value" id="myActiveChats">0</div>
                        <div class="stat-label">Active Chats</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-clock"></i></div>
                        <div class="stat-value" id="myAvgResponse">0</div>
                        <div class="stat-label">Avg Response Time</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-star"></i></div>
                        <div class="stat-value" id="myRating">0</div>
                        <div class="stat-label">Rating</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-check"></i></div>
                        <div class="stat-value" id="resolvedToday">0</div>
                        <div class="stat-label">Resolved Today</div>
                    </div>
                </div>
                
                <div class="grid grid-2">
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Status Control</h3>
                        </div>
                        <div class="status-controls">
                            <div class="status-toggle">
                                <label>
                                    <input type="checkbox" id="agentOnlineToggle">
                                    <span class="toggle-slider"></span>
                                    Online Status
                                </label>
                            </div>
                            <div class="status-info">
                                <p>Current Status: <span class="status-badge status-online" id="currentStatus">Online</span></p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Pending Chats</h3>
                        </div>
                        <div id="pendingChats">
                            <!-- Pending chats will be loaded here -->
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Additional page content methods will be added in separate files
    getAdminAnalyticsContent() { return '<div class="page-container"><h1>Analytics</h1><p>Analytics content coming soon...</p></div>'; }
    getAdminUsersContent() { 
        if (window.UserManagement) {
            setTimeout(() => new UserManagement(), 100);
        }
        return '<div class="page-container"><h1>User Management</h1><p>Loading...</p></div>'; 
    }
    getAdminAgentsContent() { return '<div class="page-container"><h1>Agent Management</h1><p>Agent management content coming soon...</p></div>'; }
    getAdminChatsContent() { return '<div class="page-container"><h1>Chat Review</h1><p>Chat review content coming soon...</p></div>'; }
    getAdminDataFeedContent() { 
        if (window.DataFeedManager) {
            setTimeout(() => new DataFeedManager(), 100);
        }
        return '<div class="page-container"><h1>Data Feed</h1><p>Loading...</p></div>'; 
    }
    getAdminSettingsContent() { return '<div class="page-container"><h1>System Settings</h1><p>Settings content coming soon...</p></div>'; }
    getAdminReportsContent() { return '<div class="page-container"><h1>Reports</h1><p>Reports content coming soon...</p></div>'; }
    getAgentChatsContent() { 
        if (window.AgentChatManager) {
            setTimeout(() => new AgentChatManager(), 100);
        }
        return '<div class="page-container"><h1>My Chats</h1><p>Loading...</p></div>'; 
    }
    getAgentQueueContent() { return '<div class="page-container"><h1>Queue</h1><p>Queue content coming soon...</p></div>'; }
    getAgentStatusContent() { return '<div class="page-container"><h1>Status</h1><p>Status content coming soon...</p></div>'; }
    getAgentAvailabilityContent() { return '<div class="page-container"><h1>Availability</h1><p>Availability content coming soon...</p></div>'; }
    getAgentReportsContent() { 
        if (window.AgentReports) {
            setTimeout(() => new AgentReports(), 100);
        }
        return '<div class="page-container"><h1>My Reports</h1><p>Loading...</p></div>'; 
    }
    getAgentPerformanceContent() { return '<div class="page-container"><h1>Performance</h1><p>Performance content coming soon...</p></div>'; }
    getUserHistoryContent() { 
        if (window.UserChatHistory) {
            setTimeout(() => new UserChatHistory(), 100);
        }
        return '<div class="page-container"><h1>Chat History</h1><p>Loading...</p></div>'; 
    }
    getUserHelpContent() { return '<div class="page-container"><h1>Help</h1><p>Help content coming soon...</p></div>'; }
    getUserFeedbackContent() { return '<div class="page-container"><h1>Feedback</h1><p>Feedback content coming soon...</p></div>'; }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});