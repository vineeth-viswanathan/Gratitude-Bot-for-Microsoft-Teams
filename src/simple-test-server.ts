import * as dotenv from 'dotenv';
import express from 'express';
import * as path from 'path';

// Load environment variables
dotenv.config();

// Create Express server
const app = express();
const port = process.env.PORT || 3978;

// Configure Express middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Mock data for testing
const mockGratitudeResponses = [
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

const mockUserPreferences = [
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
app.get('/api/gratitude/public', (req: any, res: any) => {
    const publicMessages = mockGratitudeResponses.filter(msg => 
        msg.visibility === 'public' || msg.visibility === 'anonymous'
    );
    res.json({ 
        success: true, 
        messages: publicMessages
    });
});

app.get('/api/gratitude/stats', (req: any, res: any) => {
    const today = new Date();
    const todayMessages = mockGratitudeResponses.filter(msg => {
        const msgDate = new Date(msg.timestamp);
        return msgDate.toDateString() === today.toDateString();
    });

    const publicMessages = mockGratitudeResponses.filter(msg => 
        msg.visibility === 'public' || msg.visibility === 'anonymous'
    );

    res.json({
        success: true,
        total: mockGratitudeResponses.length,
        today: todayMessages.length,
        week: publicMessages.length,
        public: publicMessages.length,
        lastUpdated: new Date()
    });
});

app.get('/api/admin/stats', (req: any, res: any) => {
    const today = new Date();
    const todayMessages = mockGratitudeResponses.filter(msg => {
        const msgDate = new Date(msg.timestamp);
        return msgDate.toDateString() === today.toDateString();
    });

    const activeUsers = mockUserPreferences.filter(user => 
        user.frequency !== 'disabled'
    );

    res.json({
        success: true,
        totalMessages: mockGratitudeResponses.length,
        activeUsers: activeUsers.length,
        todayMessages: todayMessages.length,
        weekMessages: mockGratitudeResponses.length,
        lastUpdated: new Date()
    });
});

app.get('/api/admin/recent-activity', (req: any, res: any) => {
    const activities = mockGratitudeResponses.slice(0, 5).map(msg => ({
        time: new Date(msg.timestamp).toLocaleString(),
        message: `${msg.userName} shared a gratitude message`
    }));

    activities.push({
        time: new Date().toLocaleString(),
        message: 'Test server started successfully'
    });

    res.json(activities);
});

app.get('/api/admin/settings', (req: any, res: any) => {
    const settings = {
        defaultFrequency: 'daily',
        promptTime: '09:00',
        summaryDay: 'friday',
        enableAnonymous: true,
        publicChannelId: 'test-channel'
    };

    res.json(settings);
});

app.post('/api/admin/settings', (req: any, res: any) => {
    console.log('Settings updated:', req.body);
    res.json({ success: true, message: 'Settings updated successfully' });
});

app.get('/api/admin/users', (req: any, res: any) => {
    const users = mockUserPreferences.map(user => ({
        id: user.userId,
        name: `User ${user.userId.replace('user-', '').toUpperCase()}`,
        frequency: user.frequency,
        lastActive: user.lastUpdated,
        messageCount: mockGratitudeResponses.filter(msg => msg.userId === user.userId).length
    }));

    res.json(users);
});

app.get('/api/admin/logs', (req: any, res: any) => {
    const mockLogs = [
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
app.post('/api/messages', (req: any, res: any) => {
    console.log('Bot message received:', req.body);
    res.status(200).json({ status: 'Message received (mock)' });
});

// Health check endpoint
app.get('/api/health', (req: any, res: any) => {
    res.status(200).json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        mode: 'test-server'
    });
});

// Serve the Gratitude Wall tab
app.get('/gratitude-wall', (req: any, res: any) => {
    res.sendFile(path.join(__dirname, '../public/gratitude-wall.html'));
});

// Admin panel endpoint
app.get('/admin', (req: any, res: any) => {
    res.sendFile(path.join(__dirname, '../public/admin.html'));
});

// Add a root route for testing
app.get('/', (req: any, res: any) => {
    res.send(`
        <h1>🌟 Gratitude Bot Test Server</h1>
        <p>The test server is running successfully!</p>
        <ul>
            <li><a href="/gratitude-wall">Gratitude Wall</a></li>
            <li><a href="/admin">Admin Panel</a></li>
            <li><a href="/api/health">Health Check</a></li>
            <li><a href="/api/gratitude/public">Public API</a></li>
        </ul>
        <p><em>This is a simplified test server for development purposes.</em></p>
    `);
});

// Start the server
app.listen(port, () => {
    console.log(`🚀 Gratitude Bot Test Server listening on port ${port}`);
    console.log(`📊 Gratitude Wall: http://localhost:${port}/gratitude-wall`);
    console.log(`⚙️  Admin Panel: http://localhost:${port}/admin`);
    console.log(`🔍 API Health: http://localhost:${port}/api/health`);
    console.log(`🏠 Home: http://localhost:${port}/`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('Shutting down gracefully...');
    process.exit(0);
}); 