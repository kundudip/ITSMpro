// Authentication System
class AuthSystem {
    constructor() {
        this.users = this.initializeUsers();
        this.bindEvents();
    }

    initializeUsers() {
        // Demo users for the application
        return {
            'admin': {
                username: 'admin',
                password: 'admin123',
                userType: 'admin',
                fullName: 'System Administrator',
                email: 'admin@company.com',
                avatar: null,
                permissions: ['all']
            },
            'agent1': {
                username: 'agent1',
                password: 'agent123',
                userType: 'agent',
                fullName: 'John Agent',
                email: 'john.agent@company.com',
                avatar: null,
                permissions: ['chat', 'reports'],
                status: 'online',
                department: 'Technical Support'
            },
            'agent2': {
                username: 'agent2',
                password: 'agent123',
                userType: 'agent',
                fullName: 'Sarah Agent',
                email: 'sarah.agent@company.com',
                avatar: null,
                permissions: ['chat', 'reports'],
                status: 'offline',
                department: 'Customer Service'
            },
            'user1': {
                username: 'user1',
                password: 'user123',
                userType: 'user',
                fullName: 'Demo User',
                email: 'demo.user@email.com',
                avatar: null,
                permissions: ['chat']
            },
            'user2': {
                username: 'user2',
                password: 'user123',
                userType: 'user',
                fullName: 'Jane Customer',
                email: 'jane.customer@email.com',
                avatar: null,
                permissions: ['chat']
            }
        };
    }

    bindEvents() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Auto-fill demo credentials when user type is selected
        const userTypeSelect = document.getElementById('userType');
        if (userTypeSelect) {
            userTypeSelect.addEventListener('change', (e) => this.autoFillCredentials(e));
        }
    }

    autoFillCredentials(e) {
        const userType = e.target.value;
        const usernameField = document.getElementById('username');
        const passwordField = document.getElementById('password');

        const credentials = {
            'admin': { username: 'admin', password: 'admin123' },
            'agent': { username: 'agent1', password: 'agent123' },
            'user': { username: 'user1', password: 'user123' }
        };

        if (credentials[userType]) {
            usernameField.value = credentials[userType].username;
            passwordField.value = credentials[userType].password;
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const credentials = {
            username: formData.get('username'),
            password: formData.get('password'),
            userType: formData.get('userType')
        };

        // Show loading state
        const loginBtn = e.target.querySelector('button[type="submit"]');
        const originalText = loginBtn.innerHTML;
        loginBtn.innerHTML = '<div class="spinner"></div> Logging in...';
        loginBtn.disabled = true;

        try {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const result = this.validateCredentials(credentials);
            
            if (result.success) {
                // Store user session
                localStorage.setItem('currentUser', JSON.stringify(result.user));
                
                // Show success message
                this.showMessage('Login successful! Redirecting...', 'success');
                
                // Redirect to main app
                setTimeout(() => {
                    if (window.app) {
                        window.app.currentUser = result.user;
                        window.app.showMainApp();
                    }
                }, 1000);
            } else {
                this.showMessage(result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Login failed. Please try again.', 'error');
        } finally {
            // Restore button state
            loginBtn.innerHTML = originalText;
            loginBtn.disabled = false;
        }
    }

    validateCredentials(credentials) {
        const { username, password, userType } = credentials;

        // Check if user exists
        const user = this.users[username];
        if (!user) {
            return {
                success: false,
                message: 'Invalid username or password'
            };
        }

        // Check password
        if (user.password !== password) {
            return {
                success: false,
                message: 'Invalid username or password'
            };
        }

        // Check user type
        if (user.userType !== userType) {
            return {
                success: false,
                message: 'Invalid user type selected'
            };
        }

        // Login successful
        return {
            success: true,
            user: {
                username: user.username,
                userType: user.userType,
                fullName: user.fullName,
                email: user.email,
                permissions: user.permissions,
                avatar: user.avatar,
                status: user.status || 'online',
                department: user.department || null
            }
        };
    }

    showMessage(message, type) {
        // Remove existing messages
        const existingMessage = document.querySelector('.login-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `login-message login-message-${type}`;
        messageEl.innerHTML = `
            <div class="message-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        // Insert after login form
        const loginForm = document.getElementById('loginForm');
        loginForm.parentNode.insertBefore(messageEl, loginForm.nextSibling);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.parentNode.removeChild(messageEl);
            }
        }, 5000);
    }

    logout() {
        localStorage.removeItem('currentUser');
        if (window.app) {
            window.app.logout();
        }
    }

    getCurrentUser() {
        const savedUser = localStorage.getItem('currentUser');
        return savedUser ? JSON.parse(savedUser) : null;
    }

    hasPermission(permission) {
        const user = this.getCurrentUser();
        if (!user) return false;
        
        return user.permissions.includes('all') || user.permissions.includes(permission);
    }

    // User management methods (for admin)
    getAllUsers() {
        return Object.values(this.users).map(user => ({
            username: user.username,
            userType: user.userType,
            fullName: user.fullName,
            email: user.email,
            status: user.status || 'offline',
            department: user.department || 'N/A'
        }));
    }

    createUser(userData) {
        const { username, password, userType, fullName, email, department } = userData;
        
        // Check if username already exists
        if (this.users[username]) {
            return {
                success: false,
                message: 'Username already exists'
            };
        }

        // Create new user
        this.users[username] = {
            username,
            password,
            userType,
            fullName,
            email,
            avatar: null,
            permissions: userType === 'admin' ? ['all'] : ['chat'],
            status: 'offline',
            department: department || null
        };

        return {
            success: true,
            message: 'User created successfully'
        };
    }

    updateUser(username, userData) {
        if (!this.users[username]) {
            return {
                success: false,
                message: 'User not found'
            };
        }

        // Update user data
        Object.assign(this.users[username], userData);

        return {
            success: true,
            message: 'User updated successfully'
        };
    }

    deleteUser(username) {
        if (!this.users[username]) {
            return {
                success: false,
                message: 'User not found'
            };
        }

        delete this.users[username];

        return {
            success: true,
            message: 'User deleted successfully'
        };
    }

    changePassword(username, oldPassword, newPassword) {
        const user = this.users[username];
        if (!user) {
            return {
                success: false,
                message: 'User not found'
            };
        }

        if (user.password !== oldPassword) {
            return {
                success: false,
                message: 'Current password is incorrect'
            };
        }

        user.password = newPassword;

        return {
            success: true,
            message: 'Password changed successfully'
        };
    }

    // Session management
    isSessionValid() {
        const user = this.getCurrentUser();
        return user !== null;
    }

    refreshSession() {
        const user = this.getCurrentUser();
        if (user) {
            // Update last activity timestamp
            user.lastActivity = new Date().toISOString();
            localStorage.setItem('currentUser', JSON.stringify(user));
        }
    }

    // Agent status management
    updateAgentStatus(username, status) {
        const user = this.users[username];
        if (user && user.userType === 'agent') {
            user.status = status;
            
            // Update current user if it's the same user
            const currentUser = this.getCurrentUser();
            if (currentUser && currentUser.username === username) {
                currentUser.status = status;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
            }
            
            return {
                success: true,
                message: `Status updated to ${status}`
            };
        }
        
        return {
            success: false,
            message: 'Agent not found'
        };
    }

    getAgentStatus(username) {
        const user = this.users[username];
        return user && user.userType === 'agent' ? user.status : 'offline';
    }

    getAllAgents() {
        return Object.values(this.users)
            .filter(user => user.userType === 'agent')
            .map(agent => ({
                username: agent.username,
                fullName: agent.fullName,
                email: agent.email,
                status: agent.status || 'offline',
                department: agent.department || 'N/A'
            }));
    }
}

// Initialize authentication system
document.addEventListener('DOMContentLoaded', () => {
    window.authSystem = new AuthSystem();
});

// Add login message styles
const loginMessageStyles = `
    .login-message {
        margin-top: 20px;
        padding: 12px 16px;
        border-radius: 8px;
        font-size: 14px;
        animation: fadeIn 0.3s ease;
    }
    
    .login-message-success {
        background: rgba(34, 197, 94, 0.1);
        color: #059669;
        border: 1px solid rgba(34, 197, 94, 0.2);
    }
    
    .login-message-error {
        background: rgba(239, 68, 68, 0.1);
        color: #dc2626;
        border: 1px solid rgba(239, 68, 68, 0.2);
    }
    
    .message-content {
        display: flex;
        align-items: center;
        gap: 8px;
    }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = loginMessageStyles;
document.head.appendChild(styleSheet);