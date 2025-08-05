"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GratitudeBot = void 0;
const botbuilder_1 = require("botbuilder");
const AdaptiveCardService_1 = require("../services/AdaptiveCardService");
const GratitudeResponse_1 = require("../models/GratitudeResponse");
class GratitudeBot extends botbuilder_1.ActivityHandler {
    constructor(conversationState, userState, databaseService, schedulerService) {
        super();
        this.conversationState = conversationState;
        this.userState = userState;
        this.databaseService = databaseService;
        this.schedulerService = schedulerService;
        this.adaptiveCardService = new AdaptiveCardService_1.AdaptiveCardService();
        // Handle member addition to send welcome message
        this.onMembersAdded(async (context, next) => {
            const membersAdded = context.activity.membersAdded;
            if (membersAdded) {
                for (let cnt = 0; cnt < membersAdded.length; ++cnt) {
                    if (membersAdded[cnt].id !== context.activity.recipient.id) {
                        await this.sendWelcomeMessage(context);
                    }
                }
            }
            await next();
        });
        // Handle regular messages
        this.onMessage(async (context, next) => {
            await this.handleMessage(context);
            await next();
        });
        // Handle adaptive card submissions
        this.onUnrecognizedActivityType(async (context, next) => {
            if (context.activity.type === botbuilder_1.ActivityTypes.Invoke) {
                await this.handleAdaptiveCardSubmission(context);
            }
            await next();
        });
        // Save state after each turn
        this.onDialog(async (context, next) => {
            await this.conversationState.saveChanges(context, false);
            await this.userState.saveChanges(context, false);
            await next();
        });
    }
    async sendWelcomeMessage(context) {
        const welcomeText = `
        🌟 **Welcome to Gratitude Bot!** 🌟
        
        I'm here to help you and your team practice daily gratitude. Here's what I can do:
        
        📅 Send you daily or weekly gratitude prompts
        💌 Collect your gratitude responses
        🔒 Keep your responses private, public, or anonymous (your choice!)
        📊 Create weekly gratitude summaries for your team
        🎨 Display shared gratitudes on the Gratitude Wall
        
        **Commands you can use:**
        - Type "gratitude" to share something you're grateful for right now
        - Type "settings" to configure your preferences
        - Type "help" to see all available commands
        - Type "wall" to view the Gratitude Wall
        
        Let's start spreading positivity! ✨
        `;
        await context.sendActivity(botbuilder_1.MessageFactory.text(welcomeText));
        // Send initial gratitude prompt
        await this.sendGratitudePrompt(context);
    }
    async handleMessage(context) {
        const text = context.activity.text?.toLowerCase().trim();
        switch (text) {
            case 'help':
                await this.sendHelpMessage(context);
                break;
            case 'gratitude':
            case 'grateful':
                await this.sendGratitudePrompt(context);
                break;
            case 'settings':
            case 'preferences':
                await this.sendSettingsCard(context);
                break;
            case 'wall':
                await this.sendGratitudeWallLink(context);
                break;
            case 'summary':
                await this.sendWeeklySummary(context);
                break;
            default:
                // Check if it's a direct gratitude response
                if (text && text.length > 10) {
                    await this.handleDirectGratitudeResponse(context, text);
                }
                else {
                    await this.sendDefaultResponse(context);
                }
        }
    }
    async handleAdaptiveCardSubmission(context) {
        const value = context.activity.value;
        if (value?.action === 'submitGratitude') {
            await this.processGratitudeSubmission(context, value);
        }
        else if (value?.action === 'updateSettings') {
            await this.processSettingsUpdate(context, value);
        }
    }
    async sendGratitudePrompt(context) {
        const card = this.adaptiveCardService.createGratitudePromptCard();
        const cardAttachment = botbuilder_1.CardFactory.adaptiveCard(card);
        await context.sendActivity(botbuilder_1.MessageFactory.attachment(cardAttachment));
    }
    async sendHelpMessage(context) {
        const helpText = `
        🤖 **Gratitude Bot Help** 🤖
        
        **Available Commands:**
        - \`gratitude\` - Share something you're grateful for
        - \`settings\` - Configure your notification preferences
        - \`wall\` - View the Gratitude Wall tab
        - \`summary\` - View recent gratitude summaries
        - \`help\` - Show this help message
        
        **How it works:**
        1. I'll send you prompts based on your schedule (daily/weekly)
        2. You can respond with what you're grateful for
        3. Choose if you want to share publicly, keep private, or post anonymously
        4. View everyone's shared gratitudes on the Gratitude Wall
        5. Enjoy weekly summaries of team gratitude!
        
        **Privacy Options:**
        - 🔒 **Private**: Only you can see your response
        - 🌐 **Public**: Everyone can see your response with your name
        - 👤 **Anonymous**: Everyone can see your response without your name
        `;
        await context.sendActivity(botbuilder_1.MessageFactory.text(helpText));
    }
    async sendSettingsCard(context) {
        const userId = context.activity.from.id;
        const userPrefs = await this.databaseService.getUserPreferences(userId);
        if (userPrefs) {
            const card = this.adaptiveCardService.createSettingsCard(userPrefs);
            const cardAttachment = botbuilder_1.CardFactory.adaptiveCard(card);
            await context.sendActivity(botbuilder_1.MessageFactory.attachment(cardAttachment));
        }
        else {
            await context.sendActivity(botbuilder_1.MessageFactory.text('❌ Sorry, there was an error loading your settings. Please try again.'));
        }
    }
    async sendGratitudeWallLink(context) {
        const text = `
        🎨 **Gratitude Wall** 🎨
        
        Visit our Gratitude Wall to see all the wonderful things your team is grateful for!
        
        [Open Gratitude Wall](${process.env.BOT_BASE_URL || 'http://localhost:3978'}/gratitude-wall)
        
        The wall displays all public and anonymous gratitude messages, updated in real-time.
        `;
        await context.sendActivity(botbuilder_1.MessageFactory.text(text));
    }
    async handleDirectGratitudeResponse(context, gratitudeText) {
        // When someone types a longer message, assume it might be a gratitude response
        const confirmCard = this.adaptiveCardService.createGratitudeConfirmationCard(gratitudeText);
        const cardAttachment = botbuilder_1.CardFactory.adaptiveCard(confirmCard);
        await context.sendActivity(botbuilder_1.MessageFactory.text("I noticed you shared something meaningful! Would you like to record this as a gratitude entry?"));
        await context.sendActivity(botbuilder_1.MessageFactory.attachment(cardAttachment));
    }
    async processGratitudeSubmission(context, submission) {
        const userId = context.activity.from.id;
        const userName = context.activity.from.name;
        const gratitudeText = submission.gratitudeText;
        const visibility = submission.visibility;
        // Create gratitude response object
        const gratitudeResponse = {
            id: this.generateId(),
            userId,
            userName: visibility === GratitudeResponse_1.ResponseVisibility.Anonymous ? 'Anonymous' : userName,
            text: gratitudeText,
            visibility,
            timestamp: new Date(),
            channelId: context.activity.channelData?.channel?.id
        };
        try {
            // Save to database
            await this.databaseService.saveGratitudeResponse(gratitudeResponse);
            // Send confirmation message
            const confirmationText = this.getConfirmationMessage(visibility);
            await context.sendActivity(botbuilder_1.MessageFactory.text(confirmationText));
            // Post to public channel if visibility is public or anonymous
            if (visibility === GratitudeResponse_1.ResponseVisibility.Public || visibility === GratitudeResponse_1.ResponseVisibility.Anonymous) {
                await this.postToPublicChannel(context, gratitudeResponse);
            }
        }
        catch (error) {
            console.error('Error saving gratitude response:', error);
            await context.sendActivity(botbuilder_1.MessageFactory.text('❌ Sorry, there was an error saving your gratitude. Please try again.'));
        }
    }
    async processSettingsUpdate(context, settings) {
        const userId = context.activity.from.id;
        const userPrefs = {
            userId,
            frequency: settings.frequency || 'daily',
            promptTime: settings.promptTime || '09:00',
            timezone: settings.timezone || 'America/New_York',
            enableSummaryNotifications: settings.enableSummary === 'true',
            lastUpdated: new Date()
        };
        try {
            await this.databaseService.saveUserPreferences(userPrefs);
            await context.sendActivity(botbuilder_1.MessageFactory.text('✅ Your preferences have been updated successfully!'));
        }
        catch (error) {
            console.error('Error updating user preferences:', error);
            await context.sendActivity(botbuilder_1.MessageFactory.text('❌ Sorry, there was an error updating your preferences. Please try again.'));
        }
    }
    async postToPublicChannel(context, gratitudeResponse) {
        const channelId = process.env.TEAMS_CHANNEL_ID;
        if (!channelId) {
            console.warn('No public channel configured for gratitude posts');
            return;
        }
        const postText = `
        🌟 **New Gratitude Entry** 🌟
        
        **From:** ${gratitudeResponse.userName}
        **Message:** ${gratitudeResponse.text}
        
        _Shared on ${gratitudeResponse.timestamp.toDateString()}_
        `;
        // Note: This would require additional setup for posting to specific channels
        // The implementation would depend on your Teams app configuration
        console.log('Would post to public channel:', postText);
    }
    async sendWeeklySummary(context) {
        try {
            const responses = await this.databaseService.getRecentGratitudeResponses(7);
            const publicResponses = responses.filter(r => r.visibility === GratitudeResponse_1.ResponseVisibility.Public ||
                r.visibility === GratitudeResponse_1.ResponseVisibility.Anonymous);
            if (publicResponses.length === 0) {
                await context.sendActivity(botbuilder_1.MessageFactory.text('📊 No public gratitude messages to show for this week.'));
                return;
            }
            const summaryCard = this.adaptiveCardService.createWeeklySummaryCard(publicResponses);
            const cardAttachment = botbuilder_1.CardFactory.adaptiveCard(summaryCard);
            await context.sendActivity(botbuilder_1.MessageFactory.text('📊 **Weekly Gratitude Summary**'));
            await context.sendActivity(botbuilder_1.MessageFactory.attachment(cardAttachment));
        }
        catch (error) {
            console.error('Error generating weekly summary:', error);
            await context.sendActivity(botbuilder_1.MessageFactory.text('❌ Sorry, there was an error generating the weekly summary.'));
        }
    }
    async sendDefaultResponse(context) {
        const responses = [
            "I'm here to help you practice gratitude! Type 'gratitude' to share something you're grateful for.",
            "Need help? Type 'help' to see what I can do for you.",
            "Ready to share some gratitude? Just type 'gratitude' to get started!",
            "Type 'wall' to see the amazing gratitudes your team has shared!"
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        await context.sendActivity(botbuilder_1.MessageFactory.text(randomResponse));
    }
    getConfirmationMessage(visibility) {
        switch (visibility) {
            case GratitudeResponse_1.ResponseVisibility.Private:
                return '✅ Your gratitude has been saved privately. Only you can see it. Thank you for practicing gratitude! 🙏';
            case GratitudeResponse_1.ResponseVisibility.Public:
                return '✅ Your gratitude has been saved and shared publicly! Thank you for spreading positivity! 🌟';
            case GratitudeResponse_1.ResponseVisibility.Anonymous:
                return '✅ Your gratitude has been saved and shared anonymously! Thank you for your contribution! 👤';
            default:
                return '✅ Your gratitude has been saved! Thank you! 🙏';
        }
    }
    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    // Public method for scheduler to send prompts
    async sendScheduledPrompt(context) {
        await this.sendGratitudePrompt(context);
    }
}
exports.GratitudeBot = GratitudeBot;
//# sourceMappingURL=GratitudeBot.js.map