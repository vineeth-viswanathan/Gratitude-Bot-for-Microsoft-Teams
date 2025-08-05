"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var dotenv = __importStar(require("dotenv"));
var express_1 = __importDefault(require("express"));
var path = __importStar(require("path"));
// Load environment variables
dotenv.config();
// Create Express server
var app = (0, express_1.default)();
var port = process.env.PORT || 3978;
// Configure Express middleware
app.use(express_1.default.json());
app.use(express_1.default.static(path.join(__dirname, '../public')));
// Mock data for testing
var mockGratitudeResponses = [
    {
        id: 'test-1',
        userId: 'user-alice',
        userName: 'Alice Johnson',
        text: 'I\'m grateful for my supportive team members who always help each other out.',
        visibility: 'public',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        channelId: 'test-channel'
    },
    {
        id: 'test-2',
        userId: 'user-bob',
        userName: 'Anonymous',
        text: 'Grateful for the opportunity to learn new technologies and grow my skills.',
        visibility: 'anonymous',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        channelId: 'test-channel'
    },
    {
        id: 'test-3',
        userId: 'user-charlie',
        userName: 'Charlie Smith',
        text: 'I appreciate having flexible work arrangements that help maintain work-life balance.',
        visibility: 'public',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
        channelId: 'test-channel'
    }
];
var mockUserPreferences = [
    {
        userId: 'user-alice',
        frequency: 'daily',
        promptTime: '09:00',
        timezone: 'America/New_York',
        enableSummaryNotifications: true,
        lastUpdated: new Date()
    },
    {
        userId: 'user-bob',
        frequency: 'weekly',
        promptTime: '10:30',
        timezone: 'America/Los_Angeles',
        enableSummaryNotifications: false,
        lastUpdated: new Date()
    }
];
// API Routes for testing
app.get('/api/gratitude/public', function (req, res) {
    var publicMessages = mockGratitudeResponses.filter(function (msg) {
        return msg.visibility === 'public' || msg.visibility === 'anonymous';
    });
    res.json({
        success: true,
        messages: publicMessages
    });
});
app.get('/api/gratitude/stats', function (req, res) {
    var today = new Date();
    var todayMessages = mockGratitudeResponses.filter(function (msg) {
        var msgDate = new Date(msg.timestamp);
        return msgDate.toDateString() === today.toDateString();
    });
    var publicMessages = mockGratitudeResponses.filter(function (msg) {
        return msg.visibility === 'public' || msg.visibility === 'anonymous';
    });
    res.json({
        success: true,
        total: mockGratitudeResponses.length,
        today: todayMessages.length,
        week: publicMessages.length,
        public: publicMessages.length,
        lastUpdated: new Date()
    });
});
app.get('/api/admin/stats', function (req, res) {
    var today = new Date();
    var todayMessages = mockGratitudeResponses.filter(function (msg) {
        var msgDate = new Date(msg.timestamp);
        return msgDate.toDateString() === today.toDateString();
    });
    var activeUsers = mockUserPreferences.filter(function (user) {
        return user.frequency !== 'disabled';
    });
    res.json({
        success: true,
        totalMessages: mockGratitudeResponses.length,
        activeUsers: activeUsers.length,
        todayMessages: todayMessages.length,
        weekMessages: mockGratitudeResponses.length,
        lastUpdated: new Date()
    });
});
app.get('/api/admin/recent-activity', function (req, res) {
    var activities = mockGratitudeResponses.slice(0, 5).map(function (msg) { return ({
        time: new Date(msg.timestamp).toLocaleString(),
        message: "".concat(msg.userName, " shared a gratitude message")
    }); });
    activities.push({
        time: new Date().toLocaleString(),
        message: 'Test server started successfully'
    });
    res.json(activities);
});
app.get('/api/admin/settings', function (req, res) {
    var settings = {
        defaultFrequency: 'daily',
        promptTime: '09:00',
        summaryDay: 'friday',
        enableAnonymous: true,
        publicChannelId: 'test-channel'
    };
    res.json(settings);
});
app.post('/api/admin/settings', function (req, res) {
    console.log('Settings updated:', req.body);
    res.json({ success: true, message: 'Settings updated successfully' });
});
app.get('/api/admin/users', function (req, res) {
    var users = mockUserPreferences.map(function (user) { return ({
        id: user.userId,
        name: "User ".concat(user.userId.replace('user-', '').toUpperCase()),
        frequency: user.frequency,
        lastActive: user.lastUpdated,
        messageCount: mockGratitudeResponses.filter(function (msg) { return msg.userId === user.userId; }).length
    }); });
    res.json(users);
});
app.get('/api/admin/logs', function (req, res) {
    var mockLogs = [
        {
            timestamp: new Date().toISOString(),
            level: 'info',
            message: 'Test server started successfully'
        },
        {
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            level: 'info',
            message: 'Mock data loaded for testing'
        },
        {
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            level: 'info',
            message: 'API endpoints initialized'
        }
    ];
    res.json(mockLogs);
});
// Bot Framework message endpoint (mock)
app.post('/api/messages', function (req, res) {
    console.log('Bot message received:', req.body);
    res.status(200).json({ status: 'Message received (mock)' });
});
// Health check endpoint
app.get('/api/health', function (req, res) {
    res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        mode: 'test-server'
    });
});
// Serve the Gratitude Wall tab
app.get('/gratitude-wall', function (req, res) {
    res.sendFile(path.join(__dirname, '../public/gratitude-wall.html'));
});
// Admin panel endpoint
app.get('/admin', function (req, res) {
    res.sendFile(path.join(__dirname, '../public/admin.html'));
});
// Add a root route for testing
app.get('/', function (req, res) {
    res.send("\n        <h1>\uD83C\uDF1F Gratitude Bot Test Server</h1>\n        <p>The test server is running successfully!</p>\n        <ul>\n            <li><a href=\"/gratitude-wall\">Gratitude Wall</a></li>\n            <li><a href=\"/admin\">Admin Panel</a></li>\n            <li><a href=\"/api/health\">Health Check</a></li>\n            <li><a href=\"/api/gratitude/public\">Public API</a></li>\n        </ul>\n        <p><em>This is a simplified test server for development purposes.</em></p>\n    ");
});
// Start the server
app.listen(port, function () {
    console.log("\uD83D\uDE80 Gratitude Bot Test Server listening on port ".concat(port));
    console.log("\uD83D\uDCCA Gratitude Wall: http://localhost:".concat(port, "/gratitude-wall"));
    console.log("\u2699\uFE0F  Admin Panel: http://localhost:".concat(port, "/admin"));
    console.log("\uD83D\uDD0D API Health: http://localhost:".concat(port, "/api/health"));
    console.log("\uD83C\uDFE0 Home: http://localhost:".concat(port, "/"));
});
// Graceful shutdown
process.on('SIGINT', function () {
    console.log('Shutting down gracefully...');
    process.exit(0);
});
