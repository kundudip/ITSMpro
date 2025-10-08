// Agent Dashboard and Functions
class AgentDashboard {
    constructor() {
        this.agentStatus = 'offline';
        this.assignedChats = [];
        this.init();
    }

    init() {
        this.loadAgentData();
        this.bindEvents();
        this.updateStatusDisplay();
    }

    bindEvents() {
        // Online/Offline toggle
        const onlineToggle = document.getElementById('agentOnlineToggle');
        if (onlineToggle) {
            onlineToggle.addEventListener('change', (e) => {
                this.toggleOnlineStatus(e.target.checked);
            });
        }

        // Accept chat buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('accept-chat-btn')) {
                const chatId = e.target.getAttribute('data-chat-id');
                this.acceptChat(chatId);
            }
            if (e.target.classList.contains('view-chat-btn')) {
                const chatId = e.target.getAttribute('data-chat-id');
                this.viewChat(chatId);
            }
        });
    }

    loadAgentData() {
        const currentUser = window.authSystem?.getCurrentUser();
        if (currentUser && currentUser.userType === 'agent') {
            this.agentStatus = currentUser.status || 'offline';
            this.loadAssignedChats();
            this.updateStats();
            this.loadPendingChats();
        }
    }

    loadAssignedChats() {
        const currentUser = window.authSystem?.getCurrentUser();
        if (currentUser && window.chatSystem) {
            this.assignedChats = window.chatSystem.getChatsByAgent(currentUser.username);
        }
    }

    updateStats() {
        const activeChats = this.assignedChats.filter(chat => chat.status === 'active').length;
        const resolvedToday = this.getResolvedTodayCount();
        const avgResponse = this.calculateAvgResponseTime();
        const rating = this.calculateRating();

        document.getElementById('myActiveChats').textContent = activeChats;
        document.getElementById('myAvgResponse').textContent = `${avgResponse}s`;
        document.getElementById('myRating').textContent = `${rating}/5`;
        document.getElementById('resolvedToday').textContent = resolvedToday;
    }

    getResolvedTodayCount() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        return this.assignedChats.filter(chat => {
            const chatDate = new Date(chat.createdAt);
            return chat.status === 'resolved' && chatDate >= today;
        }).length;
    }

    calculateAvgResponseTime() {
        // Simplified calculation - in real app would track actual response times
        return Math.floor(Math.random() * 120) + 30; // 30-150 seconds
    }

    calculateRating() {
        // Simplified rating calculation
        return (4.2 + Math.random() * 0.6).toFixed(1);
    }

    toggleOnlineStatus(isOnline) {
        const currentUser = window.authSystem?.getCurrentUser();
        if (!currentUser) return;

        const newStatus = isOnline ? 'online' : 'offline';
        this.agentStatus = newStatus;

        // Update in auth system
        window.authSystem.updateAgentStatus(currentUser.username, newStatus);

        this.updateStatusDisplay();
        this.showNotification(`Status changed to ${newStatus}`, 'success');

        // If going offline, handle active chats
        if (!isOnline) {
            this.handleGoingOffline();
        }
    }

    updateStatusDisplay() {
        const statusElement = document.getElementById('currentStatus');
        const toggleElement = document.getElementById('agentOnlineToggle');

        if (statusElement) {
            statusElement.className = `status-badge status-${this.agentStatus}`;
            statusElement.textContent = this.agentStatus.charAt(0).toUpperCase() + this.agentStatus.slice(1);
        }

        if (toggleElement) {
            toggleElement.checked = this.agentStatus === 'online';
        }
    }

    handleGoingOffline() {
        const activeChats = this.assignedChats.filter(chat => chat.status === 'active');
        
        if (activeChats.length > 0) {
            const message = `You have ${activeChats.length} active chat(s). They will be reassigned to other agents.`;
            this.showNotification(message, 'warning');
            
            // In a real app, would reassign chats to other online agents
            activeChats.forEach(chat => {
                chat.status = 'waiting_agent';
                chat.agentId = null;
                chat.agentName = null;
            });
        }
    }

    loadPendingChats() {
        const pendingContainer = document.getElementById('pendingChats');
        if (!pendingContainer) return;

        const pendingChats = this.getPendingChats();

        if (pendingChats.length === 0) {
            pendingContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>No pending chats</p>
                </div>
            `;
            return;
        }

        pendingContainer.innerHTML = `
            <div class="pending-chats-list">
                ${pendingChats.map(chat => `
                    <div class="pending-chat-item">
                        <div class="chat-info">
                            <div class="chat-subject">${chat.subject}</div>
                            <div class="chat-user">${chat.userFullName}</div>
                            <div class="chat-time">${this.formatTimeAgo(new Date(chat.createdAt))}</div>
                        </div>
                        <div class="chat-actions">
                            <button class="btn btn-sm btn-primary accept-chat-btn" data-chat-id="${chat.id}">
                                Accept
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    getPendingChats() {
        if (!window.chatSystem) return [];
        
        return window.chatSystem.getAllChats()
            .filter(chat => chat.status === 'waiting_agent' || chat.status === 'waiting')
            .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
            .slice(0, 5); // Show only first 5
    }

    acceptChat(chatId) {
        const currentUser = window.authSystem?.getCurrentUser();
        if (!currentUser || this.agentStatus !== 'online') {
            this.showNotification('You must be online to accept chats', 'warning');
            return;
        }

        const chat = window.chatSystem?.getChatById(chatId);
        if (!chat) {
            this.showNotification('Chat not found', 'error');
            return;
        }

        // Assign chat to current agent
        chat.agentId = currentUser.username;
        chat.agentName = currentUser.fullName;
        chat.status = 'active';

        // Add system message
        window.chatSystem.addMessage(chatId, {
            id: window.chatSystem.generateMessageId(),
            senderId: 'system',
            senderName: 'System',
            content: `${currentUser.fullName} has joined the chat.`,
            timestamp: new Date().toISOString(),
            type: 'system'
        });

        // Update displays
        this.loadAgentData();
        this.loadPendingChats();

        // Open chat window
        this.viewChat(chatId);

        this.showNotification('Chat accepted successfully', 'success');
    }

    viewChat(chatId) {
        if (window.chatSystem) {
            window.chatSystem.showChatWindow(chatId);
        }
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

    showNotification(message, type) {
        if (window.app) {
            window.app.showNotification(message, type);
        }
    }
}

// Agent Chat Management
class AgentChatManager {
    constructor() {
        this.init();
    }

    init() {
        this.renderChatsList();
        this.bindEvents();
    }

    renderChatsList() {
        const container = document.getElementById('mainContent');
        if (!container) return;

        const currentUser = window.authSystem?.getCurrentUser();
        const myChats = window.chatSystem?.getChatsByAgent(currentUser?.username) || [];

        container.innerHTML = `
            <div class="page-container fade-in">
                <div class="page-header">
                    <h1 class="page-title">My Chats</h1>
                    <p class="page-subtitle">Manage your assigned conversations</p>
                </div>
                
                <div class="chat-filters">
                    <button class="filter-btn active" data-filter="all">All</button>
                    <button class="filter-btn" data-filter="active">Active</button>
                    <button class="filter-btn" data-filter="resolved">Resolved</button>
                    <button class="filter-btn" data-filter="escalated">Escalated</button>
                </div>
                
                <div class="chats-grid">
                    ${myChats.length === 0 ? `
                        <div class="empty-state">
                            <i class="fas fa-comments"></i>
                            <h3>No chats assigned</h3>
                            <p>You don't have any chats assigned yet. Check the queue for new chats to accept.</p>
                        </div>
                    ` : myChats.map(chat => this.renderChatCard(chat)).join('')}
                </div>
            </div>
        `;
    }

    renderChatCard(chat) {
        const lastMessage = chat.messages[chat.messages.length - 1];
        const statusClass = this.getStatusClass(chat.status);
        
        return `
            <div class="chat-card" data-status="${chat.status}">
                <div class="chat-card-header">
                    <div class="chat-user-info">
                        <div class="user-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <div class="user-details">
                            <div class="user-name">${chat.userFullName}</div>
                            <div class="chat-subject">${chat.subject}</div>
                        </div>
                    </div>
                    <div class="chat-status">
                        <span class="status-badge ${statusClass}">${chat.status}</span>
                    </div>
                </div>
                
                <div class="chat-card-body">
                    <div class="last-message">
                        ${lastMessage ? `
                            <div class="message-preview">
                                <strong>${lastMessage.senderName}:</strong>
                                ${this.truncateMessage(lastMessage.content)}
                            </div>
                            <div class="message-time">${this.formatTimeAgo(new Date(lastMessage.timestamp))}</div>
                        ` : '<div class="no-messages">No messages yet</div>'}
                    </div>
                </div>
                
                <div class="chat-card-footer">
                    <div class="chat-stats">
                        <span><i class="fas fa-comments"></i> ${chat.messages.length}</span>
                        <span><i class="fas fa-clock"></i> ${this.formatTimeAgo(new Date(chat.createdAt))}</span>
                    </div>
                    <div class="chat-actions">
                        <button class="btn btn-sm btn-primary view-chat-btn" data-chat-id="${chat.id}">
                            <i class="fas fa-eye"></i> View
                        </button>
                        ${chat.status === 'active' ? `
                            <button class="btn btn-sm btn-success resolve-chat-btn" data-chat-id="${chat.id}">
                                <i class="fas fa-check"></i> Resolve
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    getStatusClass(status) {
        const statusClasses = {
            'active': 'status-online',
            'waiting': 'status-away',
            'resolved': 'status-offline',
            'escalated': 'status-busy'
        };
        return statusClasses[status] || 'status-offline';
    }

    truncateMessage(message, maxLength = 100) {
        return message.length > maxLength ? message.substring(0, maxLength) + '...' : message;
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

    bindEvents() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('filter-btn')) {
                this.handleFilterClick(e.target);
            }
            if (e.target.classList.contains('view-chat-btn')) {
                const chatId = e.target.getAttribute('data-chat-id');
                this.viewChat(chatId);
            }
            if (e.target.classList.contains('resolve-chat-btn')) {
                const chatId = e.target.getAttribute('data-chat-id');
                this.resolveChat(chatId);
            }
        });
    }

    handleFilterClick(button) {
        // Update active filter
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        const filter = button.getAttribute('data-filter');
        this.filterChats(filter);
    }

    filterChats(filter) {
        const chatCards = document.querySelectorAll('.chat-card');
        
        chatCards.forEach(card => {
            const status = card.getAttribute('data-status');
            
            if (filter === 'all' || status === filter) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    viewChat(chatId) {
        if (window.chatSystem) {
            window.chatSystem.showChatWindow(chatId);
        }
    }

    resolveChat(chatId) {
        if (confirm('Mark this chat as resolved?')) {
            const success = window.chatSystem?.updateChatStatus(chatId, 'resolved');
            
            if (success) {
                this.renderChatsList();
                this.showNotification('Chat resolved successfully', 'success');
            } else {
                this.showNotification('Failed to resolve chat', 'error');
            }
        }
    }

    showNotification(message, type) {
        if (window.app) {
            window.app.showNotification(message, type);
        }
    }
}

// Agent Reports
class AgentReports {
    constructor() {
        this.init();
    }

    init() {
        this.renderReportsPage();
        this.bindEvents();
    }

    renderReportsPage() {
        const container = document.getElementById('mainContent');
        if (!container) return;

        const currentUser = window.authSystem?.getCurrentUser();
        const reportData = this.generateReportData(currentUser?.username);

        container.innerHTML = `
            <div class="page-container fade-in">
                <div class="page-header">
                    <h1 class="page-title">My Reports</h1>
                    <p class="page-subtitle">Performance metrics and analytics</p>
                </div>
                
                <div class="report-controls">
                    <div class="date-range">
                        <label>Date Range:</label>
                        <select id="dateRange">
                            <option value="today">Today</option>
                            <option value="week" selected>This Week</option>
                            <option value="month">This Month</option>
                            <option value="quarter">This Quarter</option>
                        </select>
                    </div>
                    <button class="btn btn-secondary" id="exportReportBtn">
                        <i class="fas fa-download"></i> Export Report
                    </button>
                </div>
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-comments"></i></div>
                        <div class="stat-value">${reportData.totalChats}</div>
                        <div class="stat-label">Total Chats</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-check-circle"></i></div>
                        <div class="stat-value">${reportData.resolvedChats}</div>
                        <div class="stat-label">Resolved Chats</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-clock"></i></div>
                        <div class="stat-value">${reportData.avgResponseTime}s</div>
                        <div class="stat-label">Avg Response Time</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-star"></i></div>
                        <div class="stat-value">${reportData.satisfaction}%</div>
                        <div class="stat-label">Satisfaction Rate</div>
                    </div>
                </div>
                
                <div class="grid grid-2">
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Performance Trends</h3>
                        </div>
                        <div class="chart-container">
                            ${this.renderPerformanceChart(reportData)}
                        </div>
                    </div>
                    
                    <div class="card">
                        <div class="card-header">
                            <h3 class="card-title">Chat Categories</h3>
                        </div>
                        <div class="chart-container">
                            ${this.renderCategoryChart(reportData)}
                        </div>
                    </div>
                </div>
                
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Recent Activity</h3>
                    </div>
                    <div class="activity-timeline">
                        ${this.renderActivityTimeline(reportData)}
                    </div>
                </div>
            </div>
        `;
    }

    generateReportData(agentId) {
        // Generate mock report data
        return {
            totalChats: Math.floor(Math.random() * 50) + 20,
            resolvedChats: Math.floor(Math.random() * 40) + 15,
            avgResponseTime: Math.floor(Math.random() * 120) + 30,
            satisfaction: Math.floor(Math.random() * 20) + 80,
            trends: this.generateTrendData(),
            categories: this.generateCategoryData(),
            activities: this.generateActivityData()
        };
    }

    generateTrendData() {
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        return days.map(day => ({
            day,
            chats: Math.floor(Math.random() * 10) + 5,
            resolved: Math.floor(Math.random() * 8) + 3
        }));
    }

    generateCategoryData() {
        return [
            { category: 'Technical Support', count: Math.floor(Math.random() * 20) + 10 },
            { category: 'Billing', count: Math.floor(Math.random() * 15) + 5 },
            { category: 'General Inquiry', count: Math.floor(Math.random() * 25) + 8 },
            { category: 'Complaint', count: Math.floor(Math.random() * 10) + 2 }
        ];
    }

    generateActivityData() {
        const activities = [
            'Resolved chat with customer about billing issue',
            'Escalated technical problem to Level 2 support',
            'Completed training module on new product features',
            'Received 5-star rating from satisfied customer',
            'Handled urgent complaint and provided resolution'
        ];
        
        return activities.map((activity, index) => ({
            activity,
            time: this.formatTimeAgo(new Date(Date.now() - (index + 1) * 3600000))
        }));
    }

    renderPerformanceChart(data) {
        // Simple text-based chart representation
        return `
            <div class="simple-chart">
                ${data.trends.map(item => `
                    <div class="chart-bar">
                        <div class="bar-label">${item.day}</div>
                        <div class="bar-container">
                            <div class="bar bar-primary" style="height: ${item.chats * 10}px;" title="Chats: ${item.chats}"></div>
                            <div class="bar bar-success" style="height: ${item.resolved * 10}px;" title="Resolved: ${item.resolved}"></div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderCategoryChart(data) {
        const total = data.categories.reduce((sum, cat) => sum + cat.count, 0);
        
        return `
            <div class="category-chart">
                ${data.categories.map(cat => {
                    const percentage = Math.round((cat.count / total) * 100);
                    return `
                        <div class="category-item">
                            <div class="category-info">
                                <span class="category-name">${cat.category}</span>
                                <span class="category-count">${cat.count}</span>
                            </div>
                            <div class="category-bar">
                                <div class="category-fill" style="width: ${percentage}%"></div>
                            </div>
                            <span class="category-percentage">${percentage}%</span>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    renderActivityTimeline(data) {
        return `
            <div class="timeline">
                ${data.activities.map(activity => `
                    <div class="timeline-item">
                        <div class="timeline-marker"></div>
                        <div class="timeline-content">
                            <div class="timeline-text">${activity.activity}</div>
                            <div class="timeline-time">${activity.time}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    formatTimeAgo(date) {
        const now = new Date();
        const diff = now - date;
        const hours = Math.floor(diff / 3600000);
        
        if (hours < 1) return 'Less than an hour ago';
        if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        
        const days = Math.floor(hours / 24);
        return `${days} day${days > 1 ? 's' : ''} ago`;
    }

    bindEvents() {
        document.addEventListener('change', (e) => {
            if (e.target.id === 'dateRange') {
                this.updateReportData(e.target.value);
            }
        });

        document.addEventListener('click', (e) => {
            if (e.target.id === 'exportReportBtn') {
                this.exportReport();
            }
        });
    }

    updateReportData(dateRange) {
        // In a real app, would fetch new data based on date range
        this.renderReportsPage();
        this.showNotification(`Report updated for ${dateRange}`, 'success');
    }

    exportReport() {
        const currentUser = window.authSystem?.getCurrentUser();
        const reportData = this.generateReportData(currentUser?.username);
        
        const csvContent = this.generateCSVReport(reportData);
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `agent_report_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Report exported successfully', 'success');
    }

    generateCSVReport(data) {
        const headers = ['Metric', 'Value'];
        const rows = [
            ['Total Chats', data.totalChats],
            ['Resolved Chats', data.resolvedChats],
            ['Average Response Time (seconds)', data.avgResponseTime],
            ['Satisfaction Rate (%)', data.satisfaction]
        ];
        
        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }

    showNotification(message, type) {
        if (window.app) {
            window.app.showNotification(message, type);
        }
    }
}

// Make classes available globally
window.AgentDashboard = AgentDashboard;
window.AgentChatManager = AgentChatManager;
window.AgentReports = AgentReports;