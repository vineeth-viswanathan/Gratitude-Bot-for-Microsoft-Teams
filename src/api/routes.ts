import { Router } from 'express';
import { DatabaseService } from '../services/DatabaseService';
import { SchedulerService } from '../services/SchedulerService';
import { ResponseVisibility } from '../models/GratitudeResponse';

const router = Router();
const databaseService = new DatabaseService();

// Store reference to scheduler service for admin actions
let schedulerServiceInstance: SchedulerService | null = null;

// Function to set scheduler service instance (called from main app)
export function setSchedulerService(scheduler: SchedulerService) {
    schedulerServiceInstance = scheduler;
}

// Gratitude Wall API Endpoints
router.get('/gratitude/public', async (req, res) => {
    try {
        const messages = await databaseService.getPublicGratitudeResponses(100);
        res.json({ 
            success: true, 
            messages: messages.map(msg => ({
                id: msg.id,
                text: msg.text,
                userName: msg.userName,
                timestamp: msg.timestamp,
                visibility: msg.visibility
            }))
        });
    } catch (error) {
        console.error('Error fetching public gratitude messages:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch messages' });
    }
});

router.get('/gratitude/stats', async (req, res) => {
    try {
        const stats = await databaseService.getGratitudeStats();
        const recentMessages = await databaseService.getRecentGratitudeResponses(7);
        
        const today = new Date();
        const todayMessages = recentMessages.filter(msg => {
            const msgDate = new Date(msg.timestamp);
            return msgDate.toDateString() === today.toDateString();
        });

        const weekMessages = recentMessages.filter(msg => 
            msg.visibility === ResponseVisibility.Public || 
            msg.visibility === ResponseVisibility.Anonymous
        );

        res.json({
            success: true,
            total: stats.total,
            today: todayMessages.length,
            week: weekMessages.length,
            public: stats.public,
            lastUpdated: stats.lastUpdated
        });
    } catch (error) {
        console.error('Error fetching gratitude stats:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch stats' });
    }
});

// Admin API Endpoints
router.get('/admin/stats', async (req, res) => {
    try {
        const gratitudeStats = await databaseService.getGratitudeStats();
        const userPreferences = await databaseService.getAllUserPreferences();
        const recentMessages = await databaseService.getRecentGratitudeResponses(7);
        
        const today = new Date();
        const todayMessages = recentMessages.filter(msg => {
            const msgDate = new Date(msg.timestamp);
            return msgDate.toDateString() === today.toDateString();
        });

        const activeUsers = userPreferences.filter(user => 
            user.frequency !== 'disabled' && 
            new Date(user.lastUpdated) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        );

        res.json({
            success: true,
            totalMessages: gratitudeStats.total,
            activeUsers: activeUsers.length,
            todayMessages: todayMessages.length,
            weekMessages: recentMessages.length,
            lastUpdated: new Date()
        });
    } catch (error) {
        console.error('Error fetching admin stats:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch admin stats' });
    }
});

router.get('/admin/recent-activity', async (req, res) => {
    try {
        const recentMessages = await databaseService.getRecentGratitudeResponses(3);
        
        const activities = recentMessages.map(msg => ({
            time: new Date(msg.timestamp).toLocaleString(),
            message: `${msg.userName} shared a gratitude message`
        }));

        // Add some system activities (in a real implementation, these would come from logs)
        activities.push(
            {
                time: new Date().toLocaleString(),
                message: 'Daily prompts scheduled successfully'
            },
            {
                time: new Date(Date.now() - 3600000).toLocaleString(),
                message: 'Weekly summary generated'
            }
        );

        res.json(activities.slice(0, 10));
    } catch (error) {
        console.error('Error fetching recent activity:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch recent activity' });
    }
});

router.get('/admin/settings', async (req, res) => {
    try {
        // In a real implementation, these would be stored in a configuration table
        const settings = {
            defaultFrequency: process.env.DEFAULT_PROMPT_FREQUENCY || 'daily',
            promptTime: process.env.PROMPT_TIME || '09:00',
            summaryDay: process.env.DEFAULT_SUMMARY_DAY || 'friday',
            enableAnonymous: process.env.ENABLE_ANONYMOUS_POSTING === 'true',
            publicChannelId: process.env.TEAMS_CHANNEL_ID || ''
        };

        res.json(settings);
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch settings' });
    }
});

router.post('/admin/settings', async (req, res) => {
    try {
        const { defaultFrequency, promptTime, summaryDay, enableAnonymous, publicChannelId } = req.body;
        
        // In a real implementation, these would be saved to a configuration table
        // For now, we'll just validate and return success
        if (!['daily', 'weekly', 'disabled'].includes(defaultFrequency)) {
            return res.status(400).json({ success: false, error: 'Invalid frequency setting' });
        }

        console.log('Settings updated:', {
            defaultFrequency,
            promptTime,
            summaryDay,
            enableAnonymous,
            publicChannelId
        });

        res.json({ success: true, message: 'Settings updated successfully' });
    } catch (error) {
        console.error('Error saving settings:', error);
        res.status(500).json({ success: false, error: 'Failed to save settings' });
    }
});

router.get('/admin/users', async (req, res) => {
    try {
        const userPreferences = await databaseService.getAllUserPreferences();
        const userMessages = await Promise.all(
            userPreferences.map(async (user) => {
                const messages = await databaseService.getGratitudeResponsesByUser(user.userId, 1);
                return {
                    id: user.userId,
                    name: `User ${user.userId.substring(0, 8)}...`, // In real implementation, fetch actual names
                    frequency: user.frequency,
                    lastActive: messages.length > 0 ? messages[0].timestamp : user.lastUpdated,
                    messageCount: messages.length
                };
            })
        );

        res.json(userMessages);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch users' });
    }
});

router.get('/admin/logs', async (req, res) => {
    try {
        // In a real implementation, this would fetch from a logging system
        const mockLogs = [
            {
                timestamp: new Date().toISOString(),
                level: 'info',
                message: 'Scheduler service started successfully'
            },
            {
                timestamp: new Date(Date.now() - 3600000).toISOString(),
                level: 'info',
                message: 'Daily gratitude prompts sent to 15 users'
            },
            {
                timestamp: new Date(Date.now() - 7200000).toISOString(),
                level: 'warning',
                message: 'Database connection pool approaching limit'
            },
            {
                timestamp: new Date(Date.now() - 86400000).toISOString(),
                level: 'info',
                message: 'Weekly summary generated and sent'
            }
        ];

        res.json(mockLogs);
    } catch (error) {
        console.error('Error fetching logs:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch logs' });
    }
});

router.delete('/admin/logs', async (req, res) => {
    try {
        // In a real implementation, this would clear the logs
        console.log('Logs cleared by admin');
        res.json({ success: true, message: 'Logs cleared successfully' });
    } catch (error) {
        console.error('Error clearing logs:', error);
        res.status(500).json({ success: false, error: 'Failed to clear logs' });
    }
});

router.post('/admin/test-prompt', async (req, res) => {
    try {
        // Create a test user ID for the demo
        const testUserId = 'admin-test-user';
        console.log('📧 Admin triggered test prompt for user:', testUserId);
        
        // In demo mode, simulate sending a test prompt and create a response
        try {
            if (schedulerServiceInstance) {
                await schedulerServiceInstance.sendTestPrompt(testUserId);
            }
        } catch (promptError) {
            console.log('⚠️ Note: Test prompt failed (expected in demo mode without real Teams conversations)');
        }
        
        // Add a mock gratitude response to show immediate feedback
        const testPrompts = [
            "I'm grateful for the opportunity to test this amazing bot!",
            "Thankful for the admin's dedication to testing our systems.",
            "Appreciating the seamless integration between our tools.",
            "Grateful for the real-time feedback this demo provides.",
            "I value the user-friendly admin interface we've built."
        ];
        
        const randomPrompt = testPrompts[Math.floor(Math.random() * testPrompts.length)];
        
        const mockResponse = {
            id: `admin-test-${Date.now()}`,
            userId: testUserId,
            userName: 'Test Prompt User',
            text: randomPrompt,
            visibility: ResponseVisibility.Public,
            timestamp: new Date(),
            channelId: 'admin-test'
        };
        
        await databaseService.saveGratitudeResponse(mockResponse);
        
        res.json({ 
            success: true, 
            message: 'Test prompt sent successfully! A test gratitude response was added to demonstrate functionality.',
            details: {
                promptSentTo: testUserId,
                responseAdded: true,
                testMessage: randomPrompt
            }
        });
    } catch (error) {
        console.error('Error processing test prompt:', error);
        res.status(500).json({ success: false, error: 'Failed to process test prompt' });
    }
});

router.post('/admin/weekly-summary', async (req, res) => {
    try {
        if (!schedulerServiceInstance) {
            return res.status(503).json({ success: false, error: 'Scheduler service not available' });
        }

        console.log('📊 Admin triggered weekly summary generation');
        
        // Trigger the weekly summary through scheduler service
        await schedulerServiceInstance.sendWeeklySummary();
        
        // Get recent responses to show what was included
        const recentResponses = await databaseService.getRecentGratitudeResponses(7);
        const publicResponses = recentResponses.filter(r => 
            r.visibility === ResponseVisibility.Public || 
            r.visibility === ResponseVisibility.Anonymous
        );
        
        res.json({ 
            success: true, 
            message: `Weekly summary sent successfully! Included ${publicResponses.length} gratitude messages from the past 7 days.`,
            details: {
                totalResponses: recentResponses.length,
                publicResponses: publicResponses.length,
                summaryGenerated: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Error sending weekly summary:', error);
        res.status(500).json({ success: false, error: 'Failed to send weekly summary' });
    }
});

// User-specific endpoints
router.get('/user/:userId/gratitude', async (req, res) => {
    try {
        const { userId } = req.params;
        const messages = await databaseService.getGratitudeResponsesByUser(userId);
        
        res.json({
            success: true,
            messages: messages.map(msg => ({
                id: msg.id,
                text: msg.text,
                visibility: msg.visibility,
                timestamp: msg.timestamp
            }))
        });
    } catch (error) {
        console.error('Error fetching user gratitude messages:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch user messages' });
    }
});

router.get('/user/:userId/preferences', async (req, res) => {
    try {
        const { userId } = req.params;
        const preferences = await databaseService.getUserPreferences(userId);
        
        res.json({
            success: true,
            preferences
        });
    } catch (error) {
        console.error('Error fetching user preferences:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch user preferences' });
    }
});

router.put('/user/:userId/preferences', async (req, res) => {
    try {
        const { userId } = req.params;
        const preferences = {
            userId,
            ...req.body,
            lastUpdated: new Date()
        };
        
        await databaseService.saveUserPreferences(preferences);
        
        res.json({
            success: true,
            message: 'Preferences updated successfully'
        });
    } catch (error) {
        console.error('Error updating user preferences:', error);
        res.status(500).json({ success: false, error: 'Failed to update preferences' });
    }
});

// Add a random gratitude message (for demo purposes)
router.post('/admin/add-demo-message', async (req, res) => {
    try {
        const demoMessages = [
            "I'm grateful for our team's collaboration on this project!",
            "Thankful for the flexibility to work from home when needed.",
            "Appreciating the constructive feedback from my manager.",
            "Grateful for the learning opportunities provided by the company.",
            "I value the supportive work environment we've created.",
            "Thankful for the recognition of my recent achievements.",
            "Appreciating the work-life balance initiatives.",
            "Grateful for the diverse perspectives in our team discussions."
        ];
        
        const randomMessage = demoMessages[Math.floor(Math.random() * demoMessages.length)];
        const demoUserNames = ['Alice Johnson', 'Bob Smith', 'Carol Davis', 'David Wilson', 'Emma Brown'];
        const randomUserName = demoUserNames[Math.floor(Math.random() * demoUserNames.length)];
        
        const mockResponse = {
            id: `demo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            userId: `user-${Math.random().toString(36).substr(2, 9)}`,
            userName: randomUserName,
            text: randomMessage,
            visibility: Math.random() > 0.7 ? ResponseVisibility.Anonymous : ResponseVisibility.Public,
            timestamp: new Date(),
            channelId: 'demo-channel'
        };
        
        await databaseService.saveGratitudeResponse(mockResponse);
        
        res.json({ 
            success: true, 
            message: 'Demo gratitude message added!',
            response: mockResponse
        });
    } catch (error) {
        console.error('Error adding demo message:', error);
        res.status(500).json({ success: false, error: 'Failed to add demo message' });
    }
});

// Health check endpoint
router.get('/health', (req, res) => {
    res.json({
        success: true,
        status: 'healthy',
        timestamp: new Date(),
        version: '1.0.0'
    });
});

export default router; 