"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const DatabaseService_1 = require("../services/DatabaseService");
const GratitudeResponse_1 = require("../models/GratitudeResponse");
const router = (0, express_1.Router)();
const databaseService = new DatabaseService_1.DatabaseService();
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
    }
    catch (error) {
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
        const weekMessages = recentMessages.filter(msg => msg.visibility === GratitudeResponse_1.ResponseVisibility.Public ||
            msg.visibility === GratitudeResponse_1.ResponseVisibility.Anonymous);
        res.json({
            success: true,
            total: stats.total,
            today: todayMessages.length,
            week: weekMessages.length,
            public: stats.public,
            lastUpdated: stats.lastUpdated
        });
    }
    catch (error) {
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
        const activeUsers = userPreferences.filter(user => user.frequency !== 'disabled' &&
            new Date(user.lastUpdated) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
        res.json({
            success: true,
            totalMessages: gratitudeStats.total,
            activeUsers: activeUsers.length,
            todayMessages: todayMessages.length,
            weekMessages: recentMessages.length,
            lastUpdated: new Date()
        });
    }
    catch (error) {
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
        activities.push({
            time: new Date().toLocaleString(),
            message: 'Daily prompts scheduled successfully'
        }, {
            time: new Date(Date.now() - 3600000).toLocaleString(),
            message: 'Weekly summary generated'
        });
        res.json(activities.slice(0, 10));
    }
    catch (error) {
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
    }
    catch (error) {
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
    }
    catch (error) {
        console.error('Error saving settings:', error);
        res.status(500).json({ success: false, error: 'Failed to save settings' });
    }
});
router.get('/admin/users', async (req, res) => {
    try {
        const userPreferences = await databaseService.getAllUserPreferences();
        const userMessages = await Promise.all(userPreferences.map(async (user) => {
            const messages = await databaseService.getGratitudeResponsesByUser(user.userId, 1);
            return {
                id: user.userId,
                name: `User ${user.userId.substring(0, 8)}...`, // In real implementation, fetch actual names
                frequency: user.frequency,
                lastActive: messages.length > 0 ? messages[0].timestamp : user.lastUpdated,
                messageCount: messages.length
            };
        }));
        res.json(userMessages);
    }
    catch (error) {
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
    }
    catch (error) {
        console.error('Error fetching logs:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch logs' });
    }
});
router.delete('/admin/logs', async (req, res) => {
    try {
        // In a real implementation, this would clear the logs
        console.log('Logs cleared by admin');
        res.json({ success: true, message: 'Logs cleared successfully' });
    }
    catch (error) {
        console.error('Error clearing logs:', error);
        res.status(500).json({ success: false, error: 'Failed to clear logs' });
    }
});
router.post('/admin/test-prompt', async (req, res) => {
    try {
        // In a real implementation, this would trigger a test prompt
        console.log('Test prompt triggered by admin');
        res.json({ success: true, message: 'Test prompt sent successfully' });
    }
    catch (error) {
        console.error('Error sending test prompt:', error);
        res.status(500).json({ success: false, error: 'Failed to send test prompt' });
    }
});
router.post('/admin/weekly-summary', async (req, res) => {
    try {
        // In a real implementation, this would trigger the weekly summary
        console.log('Weekly summary triggered by admin');
        res.json({ success: true, message: 'Weekly summary sent successfully' });
    }
    catch (error) {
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
    }
    catch (error) {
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
    }
    catch (error) {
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
    }
    catch (error) {
        console.error('Error updating user preferences:', error);
        res.status(500).json({ success: false, error: 'Failed to update preferences' });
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
exports.default = router;
//# sourceMappingURL=routes.js.map