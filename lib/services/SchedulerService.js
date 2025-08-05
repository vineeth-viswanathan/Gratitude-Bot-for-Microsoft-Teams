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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchedulerService = void 0;
const cron = __importStar(require("node-cron"));
const DatabaseService_1 = require("./DatabaseService");
class SchedulerService {
    constructor() {
        this.tasks = [];
        this.databaseService = new DatabaseService_1.DatabaseService();
    }
    async initialize(bot, adapter) {
        this.bot = bot;
        this.adapter = adapter;
        // Schedule daily prompts at 9 AM
        const dailyTask = cron.schedule('0 9 * * *', async () => {
            await this.sendDailyPrompts();
        }, {
            scheduled: false,
            timezone: 'America/New_York'
        });
        // Schedule weekly summary on Fridays at 5 PM
        const weeklyTask = cron.schedule('0 17 * * 5', async () => {
            await this.sendWeeklySummary();
        }, {
            scheduled: false,
            timezone: 'America/New_York'
        });
        this.tasks.push(dailyTask, weeklyTask);
        // Start all scheduled tasks
        this.tasks.forEach(task => task.start());
        console.log('Scheduler service initialized with daily and weekly tasks');
    }
    async sendDailyPrompts() {
        try {
            console.log('Sending daily gratitude prompts...');
            const userPreferences = await this.databaseService.getAllUserPreferences();
            const dailyUsers = userPreferences.filter(pref => pref.frequency === 'daily');
            for (const userPref of dailyUsers) {
                try {
                    await this.sendPromptToUser(userPref);
                }
                catch (error) {
                    console.error(`Error sending prompt to user ${userPref.userId}:`, error);
                }
            }
            console.log(`Daily prompts sent to ${dailyUsers.length} users`);
        }
        catch (error) {
            console.error('Error in sendDailyPrompts:', error);
        }
    }
    async sendWeeklyPrompts() {
        try {
            console.log('Sending weekly gratitude prompts...');
            const userPreferences = await this.databaseService.getAllUserPreferences();
            const weeklyUsers = userPreferences.filter(pref => pref.frequency === 'weekly');
            for (const userPref of weeklyUsers) {
                try {
                    await this.sendPromptToUser(userPref);
                }
                catch (error) {
                    console.error(`Error sending weekly prompt to user ${userPref.userId}:`, error);
                }
            }
            console.log(`Weekly prompts sent to ${weeklyUsers.length} users`);
        }
        catch (error) {
            console.error('Error in sendWeeklyPrompts:', error);
        }
    }
    async sendWeeklySummary() {
        try {
            console.log('Sending weekly gratitude summary...');
            const responses = await this.databaseService.getRecentGratitudeResponses(7);
            const publicResponses = responses.filter(r => r.visibility === 'public' || r.visibility === 'anonymous');
            if (publicResponses.length === 0) {
                console.log('No public gratitude messages to summarize this week');
                return;
            }
            const userPreferences = await this.databaseService.getAllUserPreferences();
            const summaryUsers = userPreferences.filter(pref => pref.enableSummaryNotifications);
            for (const userPref of summaryUsers) {
                try {
                    await this.sendSummaryToUser(userPref, publicResponses);
                }
                catch (error) {
                    console.error(`Error sending summary to user ${userPref.userId}:`, error);
                }
            }
            console.log(`Weekly summary sent to ${summaryUsers.length} users`);
        }
        catch (error) {
            console.error('Error in sendWeeklySummary:', error);
        }
    }
    async sendPromptToUser(userPref) {
        // Create a conversation reference to send proactive message
        const conversationReference = {
            channelId: 'msteams',
            user: { id: userPref.userId },
            conversation: { id: userPref.userId },
            serviceUrl: process.env.SERVICE_URL || 'https://smba.trafficmanager.net/teams/'
        };
        await this.adapter.continueConversation(conversationReference, async (turnContext) => {
            const prompts = this.getRandomPrompt();
            await turnContext.sendActivity(prompts.text);
            await this.bot.sendScheduledPrompt(turnContext);
        });
    }
    async sendSummaryToUser(userPref, responses) {
        const conversationReference = {
            channelId: 'msteams',
            user: { id: userPref.userId },
            conversation: { id: userPref.userId },
            serviceUrl: process.env.SERVICE_URL || 'https://smba.trafficmanager.net/teams/'
        };
        await this.adapter.continueConversation(conversationReference, async (turnContext) => {
            await turnContext.sendActivity('📊 Here\'s your weekly gratitude summary!');
            // The bot will handle creating and sending the summary card
            await this.bot.sendWeeklySummary(turnContext);
        });
    }
    getRandomPrompt() {
        const prompts = [
            {
                text: "🌅 Good morning! What's one thing you're grateful for as you start your day?",
                time: 'morning'
            },
            {
                text: "☀️ Take a moment to reflect - what brought you joy recently?",
                time: 'afternoon'
            },
            {
                text: "🌙 As you wind down, what's something that made today special?",
                time: 'evening'
            },
            {
                text: "💝 What's one small thing that made you smile today?",
                time: 'afternoon'
            },
            {
                text: "🙏 Who is someone you're grateful to have in your life?",
                time: 'morning'
            },
            {
                text: "✨ What's something about your work or team that you appreciate?",
                time: 'afternoon'
            },
            {
                text: "🌱 What's a lesson or growth you're grateful for recently?",
                time: 'evening'
            },
            {
                text: "🎈 What's something fun or exciting you're looking forward to?",
                time: 'morning'
            }
        ];
        return prompts[Math.floor(Math.random() * prompts.length)];
    }
    async scheduleCustomPrompt(userId, cronExpression, promptText) {
        const task = cron.schedule(cronExpression, async () => {
            const conversationReference = {
                channelId: 'msteams',
                user: { id: userId },
                conversation: { id: userId },
                serviceUrl: process.env.SERVICE_URL || 'https://smba.trafficmanager.net/teams/'
            };
            await this.adapter.continueConversation(conversationReference, async (turnContext) => {
                await turnContext.sendActivity(promptText);
                await this.bot.sendScheduledPrompt(turnContext);
            });
        });
        this.tasks.push(task);
        task.start();
    }
    async updateUserSchedule(userPref) {
        // This would involve more complex logic to update individual user schedules
        // For now, we use global schedules and filter by user preferences
        console.log(`Updated schedule for user ${userPref.userId}: ${userPref.frequency} at ${userPref.promptTime}`);
    }
    async shutdown() {
        console.log('Shutting down scheduler service...');
        this.tasks.forEach(task => {
            task.stop();
            task.destroy();
        });
        this.tasks = [];
        console.log('Scheduler service stopped');
    }
    getActiveTaskCount() {
        return this.tasks.length;
    }
    async sendTestPrompt(userId) {
        const conversationReference = {
            channelId: 'msteams',
            user: { id: userId },
            conversation: { id: userId },
            serviceUrl: process.env.SERVICE_URL || 'https://smba.trafficmanager.net/teams/'
        };
        await this.adapter.continueConversation(conversationReference, async (turnContext) => {
            const prompt = this.getRandomPrompt();
            await turnContext.sendActivity(`🧪 Test prompt: ${prompt.text}`);
            await this.bot.sendScheduledPrompt(turnContext);
        });
    }
}
exports.SchedulerService = SchedulerService;
//# sourceMappingURL=SchedulerService.js.map