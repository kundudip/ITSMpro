// User Dashboard and Functions
class UserChat {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadChatHistory();
    }

    bindEvents() {
        // Start chat button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'startChatBtn') {
                this.startChat();
            }
        });

        // Quick help items
        document.addEventListener('click', (e) => {
            if (e.target.closest('.help-item')) {
                const helpItem = e.target.closest('.help-item');
                this.handleQuickHelp(helpItem);
            }
        });

        // Enter key in chat input
        document.addEventListener('keypress', (e) => {
            if (e.target.id === 'chatSubject' || e.target.id === 'chatMessage') {
                if (e.key === 'Enter' && e.ctrlKey) {
                    this.startChat();
                }
            }
        });
    }

    startChat() {
        const subject = document.getElementById('chatSubject')?.value.trim();
        const message = document.getElementById('chatMessage')?.value.trim();

        if (!subject) {
            this.showNotification('Please enter a subject for your chat', 'warning');
            document.getElementById('chatSubject')?.focus();
            return;
        }

        if (!message) {
            this.showNotification('Please enter a message to start the chat', 'warning');
            document.getElementById('chatMessage')?.focus();
            return;
        }

        // Use the chat system to start a new chat
        if (window.chatSystem) {
            window.chatSystem.startNewChat();
        } else {
            this.showNotification('Chat system not available. Please try again.', 'error');
        }
    }

    handleQuickHelp(helpItem) {
        const helpType = helpItem.querySelector('h4').textContent.toLowerCase();
        
        switch (true) {
            case helpType.includes('faq'):
                this.showFAQ();
                break;
            case helpType.includes('documentation'):
                this.showDocumentation();
                break;
            case helpType.includes('tutorial'):
                this.showTutorials();
                break;
            default:
                this.showNotification('Help section coming soon!', 'info');
        }
    }

    showFAQ() {
        const modal = this.createModal('Frequently Asked Questions', `
            <div class="faq-container">
                <div class="faq-item">
                    <div class="faq-question">
                        <i class="fas fa-question-circle"></i>
                        How do I start a chat with support?
                    </div>
                    <div class="faq-answer">
                        Simply fill in the subject and message fields above, then click "Start Chat". 
                        You'll be connected with our support team or chatbot.
                    </div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question">
                        <i class="fas fa-question-circle"></i>
                        What are your support hours?
                    </div>
                    <div class="faq-answer">
                        Our support team is available 24/7. However, response times may vary 
                        depending on the time of day and current volume.
                    </div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question">
                        <i class="fas fa-question-circle"></i>
                        How can I escalate my issue to a human agent?
                    </div>
                    <div class="faq-answer">
                        If you're chatting with our bot, simply type "agent" or "human" to 
                        request escalation to a human support representative.
                    </div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question">
                        <i class="fas fa-question-circle"></i>
                        Can I view my chat history?
                    </div>
                    <div class="faq-answer">
                        Yes! You can view your previous conversations by clicking on 
                        "Chat History" in the sidebar menu.
                    </div>
                </div>
            </div>
        `);
    }

    showDocumentation() {
        const modal = this.createModal('Documentation', `
            <div class="docs-container">
                <div class="docs-section">
                    <h4><i class="fas fa-book"></i> Getting Started</h4>
                    <ul>
                        <li><a href="#" class="doc-link">How to use the chat system</a></li>
                        <li><a href="#" class="doc-link">Understanding response times</a></li>
                        <li><a href="#" class="doc-link">Chat etiquette and best practices</a></li>
                    </ul>
                </div>
                
                <div class="docs-section">
                    <h4><i class="fas fa-cogs"></i> Features</h4>
                    <ul>
                        <li><a href="#" class="doc-link">File sharing in chat</a></li>
                        <li><a href="#" class="doc-link">Chat history and transcripts</a></li>
                        <li><a href="#" class="doc-link">Rating and feedback system</a></li>
                    </ul>
                </div>
                
                <div class="docs-section">
                    <h4><i class="fas fa-question-circle"></i> Troubleshooting</h4>
                    <ul>
                        <li><a href="#" class="doc-link">Chat not loading</a></li>
                        <li><a href="#" class="doc-link">Connection issues</a></li>
                        <li><a href="#" class="doc-link">Browser compatibility</a></li>
                    </ul>
                </div>
            </div>
        `);
    }

    showTutorials() {
        const modal = this.createModal('Video Tutorials', `
            <div class="tutorials-container">
                <div class="tutorial-item">
                    <div class="tutorial-thumbnail">
                        <i class="fas fa-play-circle"></i>
                    </div>
                    <div class="tutorial-info">
                        <h4>Getting Started with Chat Support</h4>
                        <p>Learn how to initiate a chat and get the help you need</p>
                        <span class="tutorial-duration">3:45</span>
                    </div>
                </div>
                
                <div class="tutorial-item">
                    <div class="tutorial-thumbnail">
                        <i class="fas fa-play-circle"></i>
                    </div>
                    <div class="tutorial-info">
                        <h4>Escalating to Human Agents</h4>
                        <p>When and how to request human assistance</p>
                        <span class="tutorial-duration">2:30</span>
                    </div>
                </div>
                
                <div class="tutorial-item">
                    <div class="tutorial-thumbnail">
                        <i class="fas fa-play-circle"></i>
                    </div>
                    <div class="tutorial-info">
                        <h4>Using Chat History</h4>
                        <p>Access and review your previous conversations</p>
                        <span class="tutorial-duration">1:50</span>
                    </div>
                </div>
            </div>
        `);
    }

    loadChatHistory() {
        // This would typically load from the chat system
        // For now, we'll just prepare the structure
    }

    createModal(title, content) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal modal-large">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary modal-close-btn">Close</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Bind close events
        modal.querySelector('.modal-close').addEventListener('click', () => this.closeModal(modal));
        modal.querySelector('.modal-close-btn').addEventListener('click', () => this.closeModal(modal));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal(modal);
        });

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

// User Chat History
class UserChatHistory {
    constructor() {
        this.init();
    }

    init() {
        this.renderHistoryPage();
        this.bindEvents();
    }

    renderHistoryPage() {
        const container = document.getElementById('mainContent');
        if (!container) return;

        const currentUser = window.authSystem?.getCurrentUser();
        const userChats = window.chatSystem?.getChatsByUser(currentUser?.username) || [];

        container.innerHTML = `
            <div class="page-container fade-in">
                <div class="page-header">
                    <h1 class="page-title">Chat History</h1>
                    <p class="page-subtitle">Review your previous conversations</p>
                </div>
                
                <div class="history-filters">
                    <div class="filter-group">
                        <label>Filter by Status:</label>
                        <select id="statusFilter">
                            <option value="all">All Chats</option>
                            <option value="active">Active</option>
                            <option value="resolved">Resolved</option>
                            <option value="waiting">Waiting</option>
                        </select>
                    </div>
                    <div class="filter-group">
                        <label>Date Range:</label>
                        <select id="dateFilter">
                            <option value="all">All Time</option>
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                        </select>
                    </div>
                    <button class="btn btn-secondary" id="exportHistoryBtn">
                        <i class="fas fa-download"></i> Export
                    </button>
                </div>
                
                <div class="history-list">
                    ${userChats.length === 0 ? `
                        <div class="empty-state">
                            <i class="fas fa-history"></i>
                            <h3>No chat history</h3>
                            <p>You haven't started any chats yet. <a href="#" data-page="user-chat">Start your first chat</a></p>
                        </div>
                    ` : userChats.map(chat => this.renderHistoryItem(chat)).join('')}
                </div>
            </div>
        `;
    }

    renderHistoryItem(chat) {
        const lastMessage = chat.messages[chat.messages.length - 1];
        const statusClass = this.getStatusClass(chat.status);
        
        return `
            <div class="history-item" data-status="${chat.status}" data-date="${chat.createdAt}">
                <div class="history-header">
                    <div class="history-info">
                        <h4 class="chat-subject">${chat.subject}</h4>
                        <div class="chat-meta">
                            <span class="chat-date">
                                <i class="fas fa-calendar"></i>
                                ${new Date(chat.createdAt).toLocaleDateString()}
                            </span>
                            <span class="chat-agent">
                                <i class="fas fa-user"></i>
                                ${chat.agentName || 'Chatbot'}
                            </span>
                            <span class="message-count">
                                <i class="fas fa-comments"></i>
                                ${chat.messages.length} messages
                            </span>
                        </div>
                    </div>
                    <div class="history-status">
                        <span class="status-badge ${statusClass}">${chat.status}</span>
                    </div>
                </div>
                
                <div class="history-preview">
                    ${lastMessage ? `
                        <div class="last-message">
                            <strong>${lastMessage.senderName}:</strong>
                            ${this.truncateMessage(lastMessage.content)}
                        </div>
                        <div class="message-time">${this.formatDateTime(lastMessage.timestamp)}</div>
                    ` : '<div class="no-messages">No messages</div>'}
                </div>
                
                <div class="history-actions">
                    <button class="btn btn-sm btn-primary view-history-btn" data-chat-id="${chat.id}">
                        <i class="fas fa-eye"></i> View Chat
                    </button>
                    <button class="btn btn-sm btn-secondary download-transcript-btn" data-chat-id="${chat.id}">
                        <i class="fas fa-download"></i> Download
                    </button>
                    ${chat.status === 'resolved' ? `
                        <button class="btn btn-sm btn-warning rate-chat-btn" data-chat-id="${chat.id}">
                            <i class="fas fa-star"></i> Rate
                        </button>
                    ` : ''}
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

    truncateMessage(message, maxLength = 150) {
        return message.length > maxLength ? message.substring(0, maxLength) + '...' : message;
    }

    formatDateTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleString();
    }

    bindEvents() {
        document.addEventListener('change', (e) => {
            if (e.target.id === 'statusFilter' || e.target.id === 'dateFilter') {
                this.applyFilters();
            }
        });

        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('view-history-btn')) {
                const chatId = e.target.getAttribute('data-chat-id');
                this.viewChatHistory(chatId);
            }
            if (e.target.classList.contains('download-transcript-btn')) {
                const chatId = e.target.getAttribute('data-chat-id');
                this.downloadTranscript(chatId);
            }
            if (e.target.classList.contains('rate-chat-btn')) {
                const chatId = e.target.getAttribute('data-chat-id');
                this.showRatingModal(chatId);
            }
            if (e.target.id === 'exportHistoryBtn') {
                this.exportHistory();
            }
        });
    }

    applyFilters() {
        const statusFilter = document.getElementById('statusFilter').value;
        const dateFilter = document.getElementById('dateFilter').value;
        const historyItems = document.querySelectorAll('.history-item');

        historyItems.forEach(item => {
            let showItem = true;

            // Status filter
            if (statusFilter !== 'all') {
                const itemStatus = item.getAttribute('data-status');
                if (itemStatus !== statusFilter) {
                    showItem = false;
                }
            }

            // Date filter
            if (dateFilter !== 'all' && showItem) {
                const itemDate = new Date(item.getAttribute('data-date'));
                const now = new Date();
                
                switch (dateFilter) {
                    case 'today':
                        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                        showItem = itemDate >= today;
                        break;
                    case 'week':
                        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                        showItem = itemDate >= weekAgo;
                        break;
                    case 'month':
                        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                        showItem = itemDate >= monthAgo;
                        break;
                }
            }

            item.style.display = showItem ? 'block' : 'none';
        });
    }

    viewChatHistory(chatId) {
        const chat = window.chatSystem?.getChatById(chatId);
        if (!chat) {
            this.showNotification('Chat not found', 'error');
            return;
        }

        const modal = this.createModal(`Chat: ${chat.subject}`, `
            <div class="chat-history-viewer">
                <div class="chat-info">
                    <div class="info-item">
                        <strong>Started:</strong> ${new Date(chat.createdAt).toLocaleString()}
                    </div>
                    <div class="info-item">
                        <strong>Agent:</strong> ${chat.agentName || 'Chatbot'}
                    </div>
                    <div class="info-item">
                        <strong>Status:</strong> <span class="status-badge ${this.getStatusClass(chat.status)}">${chat.status}</span>
                    </div>
                </div>
                
                <div class="messages-history">
                    ${chat.messages.map(message => `
                        <div class="message-item ${message.type === 'user' ? 'user-message' : ''}">
                            <div class="message-header">
                                <strong>${message.senderName}</strong>
                                <span class="message-timestamp">${new Date(message.timestamp).toLocaleString()}</span>
                            </div>
                            <div class="message-content">${message.content}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `);
    }

    downloadTranscript(chatId) {
        const chat = window.chatSystem?.getChatById(chatId);
        if (!chat) {
            this.showNotification('Chat not found', 'error');
            return;
        }

        const transcript = this.generateTranscript(chat);
        const blob = new Blob([transcript], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `chat_transcript_${chat.id}.txt`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Transcript downloaded successfully', 'success');
    }

    generateTranscript(chat) {
        let transcript = `Chat Transcript\n`;
        transcript += `Subject: ${chat.subject}\n`;
        transcript += `Started: ${new Date(chat.createdAt).toLocaleString()}\n`;
        transcript += `Agent: ${chat.agentName || 'Chatbot'}\n`;
        transcript += `Status: ${chat.status}\n`;
        transcript += `\n${'='.repeat(50)}\n\n`;

        chat.messages.forEach(message => {
            transcript += `[${new Date(message.timestamp).toLocaleString()}] ${message.senderName}:\n`;
            transcript += `${message.content}\n\n`;
        });

        return transcript;
    }

    showRatingModal(chatId) {
        const modal = this.createModal('Rate This Chat', `
            <div class="rating-container">
                <p>How would you rate your experience with this chat?</p>
                
                <div class="star-rating">
                    ${[1, 2, 3, 4, 5].map(star => `
                        <span class="star" data-rating="${star}">
                            <i class="fas fa-star"></i>
                        </span>
                    `).join('')}
                </div>
                
                <div class="rating-feedback">
                    <label class="form-label">Additional Feedback (Optional)</label>
                    <textarea class="form-textarea" id="ratingFeedback" placeholder="Tell us about your experience..."></textarea>
                </div>
                
                <input type="hidden" id="selectedRating" value="">
            </div>
        `);

        // Bind star rating events
        modal.querySelectorAll('.star').forEach(star => {
            star.addEventListener('click', (e) => {
                const rating = e.currentTarget.getAttribute('data-rating');
                document.getElementById('selectedRating').value = rating;
                
                // Update star display
                modal.querySelectorAll('.star').forEach((s, index) => {
                    if (index < rating) {
                        s.classList.add('selected');
                    } else {
                        s.classList.remove('selected');
                    }
                });
            });
        });

        // Override save button behavior
        const saveBtn = modal.querySelector('.modal-save');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.submitRating(chatId, modal);
            });
        }
    }

    submitRating(chatId, modal) {
        const rating = document.getElementById('selectedRating').value;
        const feedback = document.getElementById('ratingFeedback').value;

        if (!rating) {
            this.showNotification('Please select a rating', 'warning');
            return;
        }

        // In a real app, would submit to server
        console.log(`Rating submitted for chat ${chatId}: ${rating} stars, feedback: ${feedback}`);
        
        this.closeModal(modal);
        this.showNotification('Thank you for your feedback!', 'success');
    }

    exportHistory() {
        const currentUser = window.authSystem?.getCurrentUser();
        const userChats = window.chatSystem?.getChatsByUser(currentUser?.username) || [];
        
        const csvContent = this.generateHistoryCSV(userChats);
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `chat_history_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Chat history exported successfully', 'success');
    }

    generateHistoryCSV(chats) {
        const headers = ['Subject', 'Agent', 'Status', 'Created', 'Messages', 'Last Activity'];
        const rows = chats.map(chat => {
            const lastMessage = chat.messages[chat.messages.length - 1];
            return [
                chat.subject,
                chat.agentName || 'Chatbot',
                chat.status,
                new Date(chat.createdAt).toLocaleString(),
                chat.messages.length,
                lastMessage ? new Date(lastMessage.timestamp).toLocaleString() : 'N/A'
            ];
        });
        
        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }

    createModal(title, content) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal modal-large">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary modal-cancel">Close</button>
                    <button class="btn btn-primary modal-save">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector('.modal-close').addEventListener('click', () => this.closeModal(modal));
        modal.querySelector('.modal-cancel').addEventListener('click', () => this.closeModal(modal));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal(modal);
        });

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
window.UserChat = UserChat;
window.UserChatHistory = UserChatHistory;