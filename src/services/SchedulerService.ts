import * as cron from 'node-cron';
import { BotFrameworkAdapter } from 'botbuilder';
import { GratitudeBot } from '../bot/GratitudeBot';
import { DatabaseService } from './DatabaseService';
import { UserPreferences } from '../models/UserPreferences';

export class SchedulerService {
    private tasks: cron.ScheduledTask[] = [];
    private databaseService: DatabaseService;
    private bot!: GratitudeBot;
    private adapter!: BotFrameworkAdapter;

    constructor() {
        this.databaseService = new DatabaseService();
    }

    public async initialize(bot: GratitudeBot, adapter: BotFrameworkAdapter): Promise<void> {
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

    public async sendDailyPrompts(): Promise<void> {
        try {
            console.log('Sending daily gratitude prompts...');
            
            const userPreferences = await this.databaseService.getAllUserPreferences();
            const dailyUsers = userPreferences.filter(pref => pref.frequency === 'daily');

            for (const userPref of dailyUsers) {
                try {
                    await this.sendPromptToUser(userPref);
                } catch (error) {
                    console.error(`Error sending prompt to user ${userPref.userId}:`, error);
                }
            }

            console.log(`Daily prompts sent to ${dailyUsers.length} users`);
        } catch (error) {
            console.error('Error in sendDailyPrompts:', error);
        }
    }

    public async sendWeeklyPrompts(): Promise<void> {
        try {
            console.log('Sending weekly gratitude prompts...');
            
            const userPreferences = await this.databaseService.getAllUserPreferences();
            const weeklyUsers = userPreferences.filter(pref => pref.frequency === 'weekly');

            for (const userPref of weeklyUsers) {
                try {
                    await this.sendPromptToUser(userPref);
                } catch (error) {
                    console.error(`Error sending weekly prompt to user ${userPref.userId}:`, error);
                }
            }

            console.log(`Weekly prompts sent to ${weeklyUsers.length} users`);
        } catch (error) {
            console.error('Error in sendWeeklyPrompts:', error);
        }
    }

    public async sendWeeklySummary(): Promise<void> {
        try {
            console.log('Sending weekly gratitude summary...');
            
            const responses = await this.databaseService.getRecentGratitudeResponses(7);
            const publicResponses = responses.filter(r => 
                r.visibility === 'public' || r.visibility === 'anonymous'
            );

            if (publicResponses.length === 0) {
                console.log('No public gratitude messages to summarize this week');
                return;
            }

            const userPreferences = await this.databaseService.getAllUserPreferences();
            const summaryUsers = userPreferences.filter(pref => pref.enableSummaryNotifications);

            for (const userPref of summaryUsers) {
                try {
                    await this.sendSummaryToUser(userPref, publicResponses);
                } catch (error) {
                    console.error(`Error sending summary to user ${userPref.userId}:`, error);
                }
            }

            console.log(`Weekly summary sent to ${summaryUsers.length} users`);
        } catch (error) {
            console.error('Error in sendWeeklySummary:', error);
        }
    }

    private async sendPromptToUser(userPref: UserPreferences): Promise<void> {
        // Create a conversation reference to send proactive message
        const conversationReference = {
            channelId: 'msteams',
            user: { id: userPref.userId, name: 'User' },
            conversation: { 
                id: userPref.userId, 
                name: '', 
                isGroup: false, 
                conversationType: 'personal' 
            },
            serviceUrl: process.env.SERVICE_URL || 'https://smba.trafficmanager.net/teams/'
        };

        await this.adapter.continueConversation(conversationReference, async (turnContext) => {
            const prompts = this.getRandomPrompt();
            await turnContext.sendActivity(prompts.text);
            await this.bot.sendScheduledPrompt(turnContext);
        });
    }

    private async sendSummaryToUser(userPref: UserPreferences, responses: any[]): Promise<void> {
        const conversationReference = {
            channelId: 'msteams',
            user: { id: userPref.userId, name: 'User' },
            conversation: { 
                id: userPref.userId, 
                name: '', 
                isGroup: false, 
                conversationType: 'personal' 
            },
            serviceUrl: process.env.SERVICE_URL || 'https://smba.trafficmanager.net/teams/'
        };

        await this.adapter.continueConversation(conversationReference, async (turnContext) => {
            await turnContext.sendActivity('📊 Here\'s your weekly gratitude summary!');
            // The bot will handle creating and sending the summary card
            await this.bot.sendWeeklySummary(turnContext);
        });
    }

    private getRandomPrompt(): { text: string; time: 'morning' | 'afternoon' | 'evening' } {
        const prompts = [
            {
                text: "🌅 Good morning! What's one thing you're grateful for as you start your day?",
                time: 'morning' as const
            },
            {
                text: "☀️ Take a moment to reflect - what brought you joy recently?",
                time: 'afternoon' as const
            },
            {
                text: "🌙 As you wind down, what's something that made today special?",
                time: 'evening' as const
            },
            {
                text: "💝 What's one small thing that made you smile today?",
                time: 'afternoon' as const
            },
            {
                text: "🙏 Who is someone you're grateful to have in your life?",
                time: 'morning' as const
            },
            {
                text: "✨ What's something about your work or team that you appreciate?",
                time: 'afternoon' as const
            },
            {
                text: "🌱 What's a lesson or growth you're grateful for recently?",
                time: 'evening' as const
            },
            {
                text: "🎈 What's something fun or exciting you're looking forward to?",
                time: 'morning' as const
            }
        ];

        return prompts[Math.floor(Math.random() * prompts.length)];
    }

    public async scheduleCustomPrompt(userId: string, cronExpression: string, promptText: string): Promise<void> {
        const task = cron.schedule(cronExpression, async () => {
            const conversationReference = {
                channelId: 'msteams',
                user: { id: userId, name: 'User' },
                conversation: { 
                    id: userId, 
                    name: '', 
                    isGroup: false, 
                    conversationType: 'personal' 
                },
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

    public async updateUserSchedule(userPref: UserPreferences): Promise<void> {
        // This would involve more complex logic to update individual user schedules
        // For now, we use global schedules and filter by user preferences
        console.log(`Updated schedule for user ${userPref.userId}: ${userPref.frequency} at ${userPref.promptTime}`);
    }

    public async shutdown(): Promise<void> {
        console.log('Shutting down scheduler service...');
        this.tasks.forEach(task => {
            task.stop();
        });
        this.tasks = [];
        console.log('Scheduler service stopped');
    }

    public getActiveTaskCount(): number {
        return this.tasks.length;
    }

    public async sendTestPrompt(userId: string): Promise<void> {
        const conversationReference = {
            channelId: 'msteams',
            user: { id: userId, name: 'User' },
            conversation: { 
                id: userId, 
                name: '', 
                isGroup: false, 
                conversationType: 'personal' 
            },
            serviceUrl: process.env.SERVICE_URL || 'https://smba.trafficmanager.net/teams/'
        };

        await this.adapter.continueConversation(conversationReference, async (turnContext) => {
            const prompt = this.getRandomPrompt();
            await turnContext.sendActivity(`🧪 Test prompt: ${prompt.text}`);
            await this.bot.sendScheduledPrompt(turnContext);
        });
    }
} 