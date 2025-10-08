// Chat System
class ChatSystem {
    constructor() {
        this.chats = new Map();
        this.currentChatId = null;
        this.chatWindow = null;
        this.isMinimized = false;
        this.messageQueue = [];
        this.typingIndicators = new Map();
        this.chatbotResponses = this.initializeChatbotResponses();
        this.init();
    }

    init() {
        this.chatWindow = document.getElementById('chatWindow');
        this.bindEvents();
        this.loadExistingChats();
    }

    bindEvents() {
        // Chat input and send
        const chatInput = document.getElementById('chatInput');
        const chatSend = document.getElementById('chatSend');
        
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });

            chatInput.addEventListener('input', () => {
                this.handleTyping();
            });
        }

        if (chatSend) {
            chatSend.addEventListener('click', () => this.sendMessage());
        }

        // Chat window controls
        const chatMinimize = document.getElementById('chatMinimize');
        const chatClose = document.getElementById('chatClose');

        if (chatMinimize) {
            chatMinimize.addEventListener('click', () => this.toggleMinimize());
        }

        if (chatClose) {
            chatClose.addEventListener('click', () => this.closeChat());
        }

        // Start chat button (for users)
        document.addEventListener('click', (e) => {
            if (e.target.id === 'startChatBtn') {
                this.startNewChat();
            }
        });
    }

    initializeChatbotResponses() {
        return {
            'hello': [
                'Hello! How can I help you today?',
                'Hi there! What can I assist you with?',
                'Greetings! How may I be of service?'
            ],
            'help': [
                'I\'m here to help! What specific issue are you facing?',
                'What kind of assistance do you need?',
                'Please describe your problem and I\'ll do my best to help.'
            ],
            'problem': [
                'I understand you\'re having an issue. Can you provide more details?',
                'Let me help you with that problem. What exactly is happening?',
                'I\'m sorry to hear you\'re experiencing difficulties. Can you elaborate?'
            ],
            'thank': [
                'You\'re welcome! Is there anything else I can help you with?',
                'Happy to help! Let me know if you need further assistance.',
                'Glad I could help! Feel free to ask if you have more questions.'
            ],
            'bye': [
                'Goodbye! Have a great day!',
                'Thank you for contacting us. Take care!',
                'Farewell! Don\'t hesitate to reach out if you need help again.'
            ],
            'default': [
                'I understand your concern. Let me connect you with one of our agents for better assistance.',
                'That\'s an interesting question. An agent will be able to provide you with detailed information.',
                'For this type of inquiry, I\'ll escalate you to our human support team.'
            ]
        };
    }

    startNewChat() {
        const subject = document.getElementById('chatSubject')?.value || 'General Inquiry';
        const message = document.getElementById('chatMessage')?.value || '';

        if (!message.trim()) {
            this.showNotification('Please enter a message to start the chat.', 'warning');
            return;
        }

        const chatId = this.generateChatId();
        const currentUser = window.authSystem?.getCurrentUser();

        const chat = {
            id: chatId,
            subject: subject,
            userId: currentUser?.username || 'anonymous',
            userFullName: currentUser?.fullName || 'Anonymous User',
            agentId: null,
            agentName: null,
            status: 'waiting',
            createdAt: new Date().toISOString(),
            messages: [],
            isEscalated: false,
            priority: 'normal'
        };

        this.chats.set(chatId, chat);
        this.currentChatId = chatId;

        // Add initial user message
        this.addMessage(chatId, {
            id: this.generateMessageId(),
            senderId: chat.userId,
            senderName: chat.userFullName,
            content: message,
            timestamp: new Date().toISOString(),
            type: 'user'
        });

        // Clear form
        if (document.getElementById('chatSubject')) {
            document.getElementById('chatSubject').value = '';
        }
        if (document.getElementById('chatMessage')) {
            document.getElementById('chatMessage').value = '';
        }

        // Show chat window
        this.showChatWindow(chatId);

        // Auto-respond with chatbot
        setTimeout(() => {
            this.sendChatbotResponse(chatId, message);
        }, 1000);

        this.showNotification('Chat started successfully!', 'success');
    }

    sendChatbotResponse(chatId, userMessage) {
        const chat = this.chats.get(chatId);
        if (!chat || chat.agentId) return; // Don't respond if agent is handling

        const response = this.generateChatbotResponse(userMessage);
        
        this.addMessage(chatId, {
            id: this.generateMessageId(),
            senderId: 'chatbot',
            senderName: 'Support Bot',
            content: response,
            timestamp: new Date().toISOString(),
            type: 'bot'
        });

        // Check if escalation is needed
        if (this.shouldEscalateToAgent(userMessage, response)) {
            setTimeout(() => {
                this.escalateToAgent(chatId);
            }, 2000);
        }
    }

    generateChatbotResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Check for keywords
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
            return this.getRandomResponse('hello');
        } else if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
            return this.getRandomResponse('help');
        } else if (lowerMessage.includes('problem') || lowerMessage.includes('issue') || lowerMessage.includes('error')) {
            return this.getRandomResponse('problem');
        } else if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
            return this.getRandomResponse('thank');
        } else if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
            return this.getRandomResponse('bye');
        } else {
            return this.getRandomResponse('default');
        }
    }

    getRandomResponse(category) {
        const responses = this.chatbotResponses[category] || this.chatbotResponses.default;
        return responses[Math.floor(Math.random() * responses.length)];
    }

    shouldEscalateToAgent(userMessage, botResponse) {
        const escalationKeywords = ['agent', 'human', 'person', 'escalate', 'manager', 'supervisor'];
        const lowerMessage = userMessage.toLowerCase();
        
        return escalationKeywords.some(keyword => lowerMessage.includes(keyword)) ||
               botResponse.includes('connect you with one of our agents');
    }

    escalateToAgent(chatId) {
        const chat = this.chats.get(chatId);
        if (!chat) return;

        chat.isEscalated = true;
        chat.status = 'waiting_agent';

        // Find available agent
        const availableAgent = this.findAvailableAgent();
        
        if (availableAgent) {
            this.assignAgentToChat(chatId, availableAgent);
        } else {
            this.addMessage(chatId, {
                id: this.generateMessageId(),
                senderId: 'system',
                senderName: 'System',
                content: 'You have been placed in queue for the next available agent. Please wait...',
                timestamp: new Date().toISOString(),
                type: 'system'
            });
        }
    }

    findAvailableAgent() {
        const agents = window.authSystem?.getAllAgents() || [];
        return agents.find(agent => agent.status === 'online');
    }

    assignAgentToChat(chatId, agent) {
        const chat = this.chats.get(chatId);
        if (!chat) return;

        chat.agentId = agent.username;
        chat.agentName = agent.fullName;
        chat.status = 'active';

        this.addMessage(chatId, {
            id: this.generateMessageId(),
            senderId: 'system',
            senderName: 'System',
            content: `${agent.fullName} has joined the chat and will assist you.`,
            timestamp: new Date().toISOString(),
            type: 'system'
        });

        // Notify agent (in real app, this would be via WebSocket)
        this.notifyAgent(agent.username, chatId);
    }

    notifyAgent(agentUsername, chatId) {
        // In a real application, this would send a notification to the agent
        console.log(`Notifying agent ${agentUsername} about new chat ${chatId}`);
    }

    sendMessage() {
        const chatInput = document.getElementById('chatInput');
        const message = chatInput.value.trim();

        if (!message || !this.currentChatId) return;

        const currentUser = window.authSystem?.getCurrentUser();
        const chat = this.chats.get(this.currentChatId);

        if (!chat) return;

        // Add user message
        this.addMessage(this.currentChatId, {
            id: this.generateMessageId(),
            senderId: currentUser?.username || 'anonymous',
            senderName: currentUser?.fullName || 'Anonymous User',
            content: message,
            timestamp: new Date().toISOString(),
            type: 'user'
        });

        chatInput.value = '';

        // Handle response based on chat status
        if (chat.agentId) {
            // Agent is handling - simulate agent response (in real app, agent would respond)
            if (currentUser?.userType !== 'agent') {
                setTimeout(() => {
                    this.simulateAgentResponse(this.currentChatId);
                }, 1000 + Math.random() * 2000);
            }
        } else {
            // Chatbot response
            setTimeout(() => {
                this.sendChatbotResponse(this.currentChatId, message);
            }, 500 + Math.random() * 1000);
        }
    }

    simulateAgentResponse(chatId) {
        const chat = this.chats.get(chatId);
        if (!chat || !chat.agentId) return;

        const responses = [
            "I understand your concern. Let me look into this for you.",
            "Thank you for providing that information. I'm checking our system now.",
            "I see the issue. Let me walk you through the solution.",
            "That's a great question. Here's what I can tell you...",
            "I've reviewed your account and I can help you with this.",
            "Let me transfer you to our technical team for specialized assistance.",
            "I've updated your account. You should see the changes shortly.",
            "Is there anything else I can help you with today?"
        ];

        const response = responses[Math.floor(Math.random() * responses.length)];

        this.addMessage(chatId, {
            id: this.generateMessageId(),
            senderId: chat.agentId,
            senderName: chat.agentName,
            content: response,
            timestamp: new Date().toISOString(),
            type: 'agent'
        });
    }

    addMessage(chatId, message) {
        const chat = this.chats.get(chatId);
        if (!chat) return;

        chat.messages.push(message);
        
        // Update UI if this is the current chat
        if (chatId === this.currentChatId) {
            this.renderMessage(message);
        }

        // Save to localStorage
        this.saveChats();
    }

    renderMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const messageEl = document.createElement('div');
        messageEl.className = `chat-message ${message.type === 'user' ? 'own' : ''}`;
        
        const time = new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });

        messageEl.innerHTML = `
            <div class="message-bubble">
                <div class="message-content">${this.escapeHtml(message.content)}</div>
                <div class="message-time">${time}</div>
            </div>
        `;

        chatMessages.appendChild(messageEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    showChatWindow(chatId) {
        if (!this.chatWindow) return;

        this.currentChatId = chatId;
        const chat = this.chats.get(chatId);

        if (!chat) return;

        // Update chat header
        document.getElementById('chatUserName').textContent = 
            chat.agentName || chat.userFullName || 'Support Chat';
        document.getElementById('chatStatus').textContent = 
            chat.status === 'active' ? 'Online' : 'Waiting...';

        // Clear and render messages
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.innerHTML = '';
        
        chat.messages.forEach(message => {
            this.renderMessage(message);
        });

        // Show chat window
        this.chatWindow.classList.remove('hidden');
        this.isMinimized = false;
        
        // Focus input
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.focus();
        }
    }

    toggleMinimize() {
        if (!this.chatWindow) return;

        this.isMinimized = !this.isMinimized;
        this.chatWindow.classList.toggle('minimized', this.isMinimized);
    }

    closeChat() {
        if (!this.chatWindow) return;

        this.chatWindow.classList.add('hidden');
        this.currentChatId = null;
        this.isMinimized = false;
    }

    handleTyping() {
        // Show typing indicator (simplified)
        if (this.currentChatId) {
            const currentUser = window.authSystem?.getCurrentUser();
            console.log(`${currentUser?.fullName || 'User'} is typing...`);
        }
    }

    // Utility methods
    generateChatId() {
        return 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    generateMessageId() {
        return 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showNotification(message, type = 'info') {
        if (window.app) {
            window.app.showNotification(message, type);
        }
    }

    // Data persistence
    saveChats() {
        const chatsArray = Array.from(this.chats.entries());
        localStorage.setItem('chats', JSON.stringify(chatsArray));
    }

    loadExistingChats() {
        const savedChats = localStorage.getItem('chats');
        if (savedChats) {
            try {
                const chatsArray = JSON.parse(savedChats);
                this.chats = new Map(chatsArray);
            } catch (error) {
                console.error('Error loading chats:', error);
            }
        }
    }

    // Admin/Agent methods
    getAllChats() {
        return Array.from(this.chats.values());
    }

    getChatsByAgent(agentId) {
        return this.getAllChats().filter(chat => chat.agentId === agentId);
    }

    getChatsByUser(userId) {
        return this.getAllChats().filter(chat => chat.userId === userId);
    }

    getChatById(chatId) {
        return this.chats.get(chatId);
    }

    updateChatStatus(chatId, status) {
        const chat = this.chats.get(chatId);
        if (chat) {
            chat.status = status;
            this.saveChats();
            return true;
        }
        return false;
    }

    // Analytics methods
    getChatStats() {
        const chats = this.getAllChats();
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        return {
            total: chats.length,
            active: chats.filter(chat => chat.status === 'active').length,
            waiting: chats.filter(chat => chat.status === 'waiting' || chat.status === 'waiting_agent').length,
            resolved: chats.filter(chat => chat.status === 'resolved').length,
            todayTotal: chats.filter(chat => new Date(chat.createdAt) >= today).length,
            avgResponseTime: this.calculateAvgResponseTime(chats),
            escalationRate: this.calculateEscalationRate(chats)
        };
    }

    calculateAvgResponseTime(chats) {
        // Simplified calculation - in real app, would track actual response times
        return Math.floor(Math.random() * 300) + 30; // 30-330 seconds
    }

    calculateEscalationRate(chats) {
        const escalated = chats.filter(chat => chat.isEscalated).length;
        return chats.length > 0 ? Math.round((escalated / chats.length) * 100) : 0;
    }

    // Export chat data
    exportChatData(format = 'json') {
        const chats = this.getAllChats();
        
        if (format === 'json') {
            return JSON.stringify(chats, null, 2);
        } else if (format === 'csv') {
            return this.convertToCSV(chats);
        }
        
        return chats;
    }

    convertToCSV(chats) {
        const headers = ['ID', 'Subject', 'User', 'Agent', 'Status', 'Created', 'Messages Count'];
        const rows = chats.map(chat => [
            chat.id,
            chat.subject,
            chat.userFullName,
            chat.agentName || 'N/A',
            chat.status,
            new Date(chat.createdAt).toLocaleString(),
            chat.messages.length
        ]);
        
        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
}

// Initialize chat system
document.addEventListener('DOMContentLoaded', () => {
    window.chatSystem = new ChatSystem();
});

// Chat-specific styles
const chatStyles = `
    .chat-message {
        animation: fadeIn 0.3s ease;
    }
    
    .message-bubble {
        position: relative;
        word-wrap: break-word;
    }
    
    .message-content {
        margin-bottom: 4px;
    }
    
    .message-time {
        font-size: 11px;
        opacity: 0.7;
    }
    
    .chat-message.own .message-time {
        text-align: right;
    }
    
    .typing-indicator {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 8px 12px;
        color: var(--text-secondary);
        font-style: italic;
    }
    
    .typing-dots {
        display: flex;
        gap: 2px;
    }
    
    .typing-dot {
        width: 4px;
        height: 4px;
        background: var(--text-secondary);
        border-radius: 50%;
        animation: typingDot 1.4s infinite;
    }
    
    .typing-dot:nth-child(2) {
        animation-delay: 0.2s;
    }
    
    .typing-dot:nth-child(3) {
        animation-delay: 0.4s;
    }
    
    @keyframes typingDot {
        0%, 60%, 100% {
            opacity: 0.3;
        }
        30% {
            opacity: 1;
        }
    }
    
    .status-controls {
        display: flex;
        flex-direction: column;
        gap: 15px;
    }
    
    .status-toggle {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .status-toggle label {
        display: flex;
        align-items: center;
        gap: 10px;
        cursor: pointer;
    }
    
    .toggle-slider {
        position: relative;
        width: 50px;
        height: 24px;
        background: var(--border-color);
        border-radius: 12px;
        transition: background 0.3s ease;
    }
    
    .toggle-slider::before {
        content: '';
        position: absolute;
        top: 2px;
        left: 2px;
        width: 20px;
        height: 20px;
        background: white;
        border-radius: 50%;
        transition: transform 0.3s ease;
    }
    
    input[type="checkbox"]:checked + .toggle-slider {
        background: var(--success-color);
    }
    
    input[type="checkbox"]:checked + .toggle-slider::before {
        transform: translateX(26px);
    }
    
    input[type="checkbox"] {
        display: none;
    }
    
    .help-item {
        padding: 20px;
        border: 1px solid var(--border-color);
        border-radius: 8px;
        text-align: center;
        cursor: pointer;
        transition: all 0.2s ease;
    }
    
    .help-item:hover {
        background: var(--hover-bg);
        transform: translateY(-2px);
    }
    
    .help-item h4 {
        color: var(--text-color);
        margin-bottom: 8px;
    }
    
    .help-item p {
        color: var(--text-secondary);
        font-size: 14px;
    }
`;

// Inject chat styles
const chatStyleSheet = document.createElement('style');
chatStyleSheet.textContent = chatStyles;
document.head.appendChild(chatStyleSheet);