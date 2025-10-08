// Admin Dashboard and Management Functions
class AdminDashboard {
    constructor() {
        this.init();
    }

    init() {
        this.loadDashboardData();
        this.bindEvents();
    }

    bindEvents() {
        // Refresh dashboard
        document.addEventListener('click', (e) => {
            if (e.target.id === 'refreshDashboard') {
                this.loadDashboardData();
            }
        });
    }

    loadDashboardData() {
        // Load statistics
        this.updateStats();
        this.loadRecentActivity();
        this.loadSystemStatus();
    }

    updateStats() {
        const chatStats = window.chatSystem?.getChatStats() || {};
        const users = window.authSystem?.getAllUsers() || [];
        const agents = window.authSystem?.getAllAgents() || [];

        // Update stat cards
        document.getElementById('totalUsers').textContent = users.length;
        document.getElementById('activeAgents').textContent = 
            agents.filter(agent => agent.status === 'online').length;
        document.getElementById('activeChats').textContent = chatStats.active || 0;
        document.getElementById('avgResponseTime').textContent = 
            `${chatStats.avgResponseTime || 0}s`;
    }

    loadRecentActivity() {
        const activityContainer = document.getElementById('recentActivity');
        if (!activityContainer) return;

        const activities = this.generateRecentActivities();
        
        activityContainer.innerHTML = `
            <div class="activity-list">
                ${activities.map(activity => `
                    <div class="activity-item">
                        <div class="activity-icon">
                            <i class="fas fa-${activity.icon}"></i>
                        </div>
                        <div class="activity-content">
                            <div class="activity-text">${activity.text}</div>
                            <div class="activity-time">${activity.time}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    generateRecentActivities() {
        const now = new Date();
        return [
            {
                icon: 'user-plus',
                text: 'New user registration: john.doe@email.com',
                time: this.formatTimeAgo(new Date(now - 5 * 60 * 1000))
            },
            {
                icon: 'comments',
                text: 'Chat escalated to Agent Sarah',
                time: this.formatTimeAgo(new Date(now - 12 * 60 * 1000))
            },
            {
                icon: 'check-circle',
                text: 'System backup completed successfully',
                time: this.formatTimeAgo(new Date(now - 25 * 60 * 1000))
            },
            {
                icon: 'headset',
                text: 'Agent John went online',
                time: this.formatTimeAgo(new Date(now - 35 * 60 * 1000))
            },
            {
                icon: 'database',
                text: 'Data feed updated with 15 new responses',
                time: this.formatTimeAgo(new Date(now - 45 * 60 * 1000))
            }
        ];
    }

    loadSystemStatus() {
        const statusContainer = document.getElementById('systemStatus');
        if (!statusContainer) return;

        const status = {
            server: 'online',
            database: 'online',
            chatService: 'online',
            notifications: 'warning'
        };

        statusContainer.innerHTML = `
            <div class="status-list">
                <div class="status-item">
                    <span class="status-label">Server Status</span>
                    <span class="status-badge status-${status.server}">${status.server}</span>
                </div>
                <div class="status-item">
                    <span class="status-label">Database</span>
                    <span class="status-badge status-${status.database}">${status.database}</span>
                </div>
                <div class="status-item">
                    <span class="status-label">Chat Service</span>
                    <span class="status-badge status-${status.chatService}">${status.chatService}</span>
                </div>
                <div class="status-item">
                    <span class="status-label">Notifications</span>
                    <span class="status-badge status-${status.notifications}">${status.notifications}</span>
                </div>
            </div>
        `;
    }

    formatTimeAgo(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    }
}

// User Management System
class UserManagement {
    constructor() {
        this.users = [];
        this.currentEditUser = null;
        this.init();
    }

    init() {
        this.loadUsers();
        this.renderUserTable();
        this.bindEvents();
    }

    bindEvents() {
        // Add user button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'addUserBtn') {
                this.showAddUserModal();
            }
            if (e.target.classList.contains('edit-user-btn')) {
                const username = e.target.getAttribute('data-username');
                this.showEditUserModal(username);
            }
            if (e.target.classList.contains('delete-user-btn')) {
                const username = e.target.getAttribute('data-username');
                this.deleteUser(username);
            }
        });
    }

    loadUsers() {
        this.users = window.authSystem?.getAllUsers() || [];
    }

    renderUserTable() {
        const container = document.getElementById('mainContent');
        if (!container) return;

        container.innerHTML = `
            <div class="page-container fade-in">
                <div class="page-header">
                    <h1 class="page-title">User Management</h1>
                    <p class="page-subtitle">Manage system users and their permissions</p>
                </div>
                
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Users</h3>
                        <div class="card-actions">
                            <button class="btn btn-primary" id="addUserBtn">
                                <i class="fas fa-plus"></i> Add User
                            </button>
                        </div>
                    </div>
                    
                    <div class="table-container">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Username</th>
                                    <th>Full Name</th>
                                    <th>Email</th>
                                    <th>Type</th>
                                    <th>Status</th>
                                    <th>Department</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${this.users.map(user => `
                                    <tr>
                                        <td>${user.username}</td>
                                        <td>${user.fullName}</td>
                                        <td>${user.email}</td>
                                        <td><span class="badge badge-${user.userType}">${user.userType}</span></td>
                                        <td><span class="status-badge status-${user.status || 'offline'}">${user.status || 'offline'}</span></td>
                                        <td>${user.department}</td>
                                        <td>
                                            <button class="btn btn-sm btn-secondary edit-user-btn" data-username="${user.username}">
                                                <i class="fas fa-edit"></i>
                                            </button>
                                            <button class="btn btn-sm btn-danger delete-user-btn" data-username="${user.username}">
                                                <i class="fas fa-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    }

    showAddUserModal() {
        this.showUserModal('Add User', {});
    }

    showEditUserModal(username) {
        const user = this.users.find(u => u.username === username);
        if (user) {
            this.currentEditUser = username;
            this.showUserModal('Edit User', user);
        }
    }

    showUserModal(title, user = {}) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="userForm">
                        <div class="form-row">
                            <div class="form-col">
                                <label class="form-label">Username</label>
                                <input type="text" class="form-input" name="username" value="${user.username || ''}" ${user.username ? 'readonly' : ''} required>
                            </div>
                            <div class="form-col">
                                <label class="form-label">Full Name</label>
                                <input type="text" class="form-input" name="fullName" value="${user.fullName || ''}" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-col">
                                <label class="form-label">Email</label>
                                <input type="email" class="form-input" name="email" value="${user.email || ''}" required>
                            </div>
                            <div class="form-col">
                                <label class="form-label">User Type</label>
                                <select class="form-select" name="userType" required>
                                    <option value="user" ${user.userType === 'user' ? 'selected' : ''}>User</option>
                                    <option value="agent" ${user.userType === 'agent' ? 'selected' : ''}>Agent</option>
                                    <option value="admin" ${user.userType === 'admin' ? 'selected' : ''}>Admin</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-col">
                                <label class="form-label">Department</label>
                                <input type="text" class="form-input" name="department" value="${user.department || ''}">
                            </div>
                            ${!user.username ? `
                            <div class="form-col">
                                <label class="form-label">Password</label>
                                <input type="password" class="form-input" name="password" required>
                            </div>
                            ` : ''}
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary modal-cancel">Cancel</button>
                    <button class="btn btn-primary modal-save">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Bind modal events
        modal.querySelector('.modal-close').addEventListener('click', () => this.closeModal(modal));
        modal.querySelector('.modal-cancel').addEventListener('click', () => this.closeModal(modal));
        modal.querySelector('.modal-save').addEventListener('click', () => this.saveUser(modal));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal(modal);
        });
    }

    saveUser(modal) {
        const form = modal.querySelector('#userForm');
        const formData = new FormData(form);
        const userData = Object.fromEntries(formData);

        let result;
        if (this.currentEditUser) {
            result = window.authSystem.updateUser(this.currentEditUser, userData);
        } else {
            result = window.authSystem.createUser(userData);
        }

        if (result.success) {
            this.closeModal(modal);
            this.loadUsers();
            this.renderUserTable();
            this.showNotification(result.message, 'success');
        } else {
            this.showNotification(result.message, 'error');
        }

        this.currentEditUser = null;
    }

    deleteUser(username) {
        if (confirm(`Are you sure you want to delete user "${username}"?`)) {
            const result = window.authSystem.deleteUser(username);
            if (result.success) {
                this.loadUsers();
                this.renderUserTable();
                this.showNotification(result.message, 'success');
            } else {
                this.showNotification(result.message, 'error');
            }
        }
    }

    closeModal(modal) {
        modal.remove();
    }

    showNotification(message, type) {
        if (window.app) {
            window.app.showNotification(message, type);
        }
    }
}

// Data Feed Management
class DataFeedManager {
    constructor() {
        this.responses = this.loadChatbotResponses();
        this.init();
    }

    init() {
        this.renderDataFeedPage();
        this.bindEvents();
    }

    loadChatbotResponses() {
        return JSON.parse(localStorage.getItem('chatbotResponses')) || {
            'greeting': [
                'Hello! How can I help you today?',
                'Hi there! What can I assist you with?'
            ],
            'help': [
                'I\'m here to help! What do you need assistance with?',
                'How can I assist you today?'
            ],
            'default': [
                'I understand. Let me connect you with an agent.',
                'Thank you for your message. An agent will help you shortly.'
            ]
        };
    }

    renderDataFeedPage() {
        const container = document.getElementById('mainContent');
        if (!container) return;

        container.innerHTML = `
            <div class="page-container fade-in">
                <div class="page-header">
                    <h1 class="page-title">Data Feed Management</h1>
                    <p class="page-subtitle">Manage chatbot responses and knowledge base</p>
                </div>
                
                <div class="grid grid-2">
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Response Categories</h3>
                            <button class="btn btn-primary" id="addCategoryBtn">
                                <i class="fas fa-plus"></i> Add Category
                            </button>
                        </div>
                        <div id="categoriesList">
                            ${this.renderCategoriesList()}
                        </div>
                    </div>
                    
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Bulk Import</h3>
                        </div>
                        <div class="import-section">
                            <div class="form-group">
                                <label class="form-label">Import JSON File</label>
                                <input type="file" class="form-input" id="importFile" accept=".json">
                            </div>
                            <button class="btn btn-secondary" id="importBtn">
                                <i class="fas fa-upload"></i> Import Data
                            </button>
                            <button class="btn btn-secondary" id="exportBtn">
                                <i class="fas fa-download"></i> Export Data
                            </button>
                        </div>
                    </div>
                </div>
                
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Response Analytics</h3>
                    </div>
                    <div id="responseAnalytics">
                        ${this.renderAnalytics()}
                    </div>
                </div>
            </div>
        `;
    }

    renderCategoriesList() {
        return Object.keys(this.responses).map(category => `
            <div class="category-item">
                <div class="category-header">
                    <h4>${category}</h4>
                    <div class="category-actions">
                        <button class="btn btn-sm btn-secondary edit-category-btn" data-category="${category}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger delete-category-btn" data-category="${category}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="responses-list">
                    ${this.responses[category].map((response, index) => `
                        <div class="response-item">
                            <span>${response}</span>
                            <button class="btn btn-sm btn-danger delete-response-btn" data-category="${category}" data-index="${index}">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    `).join('')}
                </div>
                <button class="btn btn-sm btn-primary add-response-btn" data-category="${category}">
                    <i class="fas fa-plus"></i> Add Response
                </button>
            </div>
        `).join('');
    }

    renderAnalytics() {
        const totalCategories = Object.keys(this.responses).length;
        const totalResponses = Object.values(this.responses).reduce((sum, arr) => sum + arr.length, 0);
        
        return `
            <div class="analytics-grid">
                <div class="stat-card">
                    <div class="stat-value">${totalCategories}</div>
                    <div class="stat-label">Categories</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${totalResponses}</div>
                    <div class="stat-label">Total Responses</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${Math.round(totalResponses / totalCategories)}</div>
                    <div class="stat-label">Avg per Category</div>
                </div>
            </div>
        `;
    }

    bindEvents() {
        document.addEventListener('click', (e) => {
            if (e.target.id === 'addCategoryBtn') {
                this.showAddCategoryModal();
            }
            if (e.target.classList.contains('edit-category-btn')) {
                const category = e.target.getAttribute('data-category');
                this.showEditCategoryModal(category);
            }
            if (e.target.classList.contains('delete-category-btn')) {
                const category = e.target.getAttribute('data-category');
                this.deleteCategory(category);
            }
            if (e.target.classList.contains('add-response-btn')) {
                const category = e.target.getAttribute('data-category');
                this.showAddResponseModal(category);
            }
            if (e.target.classList.contains('delete-response-btn')) {
                const category = e.target.getAttribute('data-category');
                const index = parseInt(e.target.getAttribute('data-index'));
                this.deleteResponse(category, index);
            }
            if (e.target.id === 'exportBtn') {
                this.exportData();
            }
            if (e.target.id === 'importBtn') {
                this.importData();
            }
        });
    }

    showAddCategoryModal() {
        const modal = this.createModal('Add Category', `
            <form id="categoryForm">
                <div class="form-group">
                    <label class="form-label">Category Name</label>
                    <input type="text" class="form-input" name="categoryName" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Initial Response</label>
                    <textarea class="form-textarea" name="initialResponse" required></textarea>
                </div>
            </form>
        `);

        modal.querySelector('.modal-save').addEventListener('click', () => {
            const form = modal.querySelector('#categoryForm');
            const formData = new FormData(form);
            const categoryName = formData.get('categoryName');
            const initialResponse = formData.get('initialResponse');

            if (!this.responses[categoryName]) {
                this.responses[categoryName] = [initialResponse];
                this.saveResponses();
                this.renderDataFeedPage();
                this.closeModal(modal);
                this.showNotification('Category added successfully', 'success');
            } else {
                this.showNotification('Category already exists', 'error');
            }
        });
    }

    showAddResponseModal(category) {
        const modal = this.createModal('Add Response', `
            <form id="responseForm">
                <div class="form-group">
                    <label class="form-label">Response Text</label>
                    <textarea class="form-textarea" name="responseText" required></textarea>
                </div>
            </form>
        `);

        modal.querySelector('.modal-save').addEventListener('click', () => {
            const form = modal.querySelector('#responseForm');
            const formData = new FormData(form);
            const responseText = formData.get('responseText');

            this.responses[category].push(responseText);
            this.saveResponses();
            this.renderDataFeedPage();
            this.closeModal(modal);
            this.showNotification('Response added successfully', 'success');
        });
    }

    deleteCategory(category) {
        if (confirm(`Delete category "${category}" and all its responses?`)) {
            delete this.responses[category];
            this.saveResponses();
            this.renderDataFeedPage();
            this.showNotification('Category deleted successfully', 'success');
        }
    }

    deleteResponse(category, index) {
        this.responses[category].splice(index, 1);
        this.saveResponses();
        this.renderDataFeedPage();
        this.showNotification('Response deleted successfully', 'success');
    }

    exportData() {
        const dataStr = JSON.stringify(this.responses, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'chatbot_responses.json';
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Data exported successfully', 'success');
    }

    importData() {
        const fileInput = document.getElementById('importFile');
        const file = fileInput.files[0];
        
        if (!file) {
            this.showNotification('Please select a file to import', 'warning');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                this.responses = { ...this.responses, ...importedData };
                this.saveResponses();
                this.renderDataFeedPage();
                this.showNotification('Data imported successfully', 'success');
            } catch (error) {
                this.showNotification('Invalid JSON file', 'error');
            }
        };
        reader.readAsText(file);
    }

    saveResponses() {
        localStorage.setItem('chatbotResponses', JSON.stringify(this.responses));
        
        // Update chat system responses if available
        if (window.chatSystem) {
            window.chatSystem.chatbotResponses = this.responses;
        }
    }

    createModal(title, content) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary modal-cancel">Cancel</button>
                    <button class="btn btn-primary modal-save">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector('.modal-close').addEventListener('click', () => this.closeModal(modal));
        modal.querySelector('.modal-cancel').addEventListener('click', () => this.closeModal(modal));

        return modal;
    }

    closeModal(modal) {
        modal.remove();
    }

    showNotification(message, type) {
        if (window.app) {
            window.app.showNotification(message, type);
        }
    }
}

// Make classes available globally
window.AdminDashboard = AdminDashboard;
window.UserManagement = UserManagement;
window.DataFeedManager = DataFeedManager;