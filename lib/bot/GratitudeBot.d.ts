import { ActivityHandler, ConversationState, UserState, TurnContext } from 'botbuilder';
import { DatabaseService } from '../services/DatabaseService';
import { SchedulerService } from '../services/SchedulerService';
export declare class GratitudeBot extends ActivityHandler {
    private conversationState;
    private userState;
    private databaseService;
    private schedulerService;
    private adaptiveCardService;
    constructor(conversationState: ConversationState, userState: UserState, databaseService: DatabaseService, schedulerService: SchedulerService);
    private sendWelcomeMessage;
    private handleMessage;
    private handleAdaptiveCardSubmission;
    private sendGratitudePrompt;
    private sendHelpMessage;
    private sendSettingsCard;
    private sendGratitudeWallLink;
    private handleDirectGratitudeResponse;
    private processGratitudeSubmission;
    private processSettingsUpdate;
    private postToPublicChannel;
    private sendWeeklySummary;
    private sendDefaultResponse;
    private getConfirmationMessage;
    private generateId;
    sendScheduledPrompt(context: TurnContext): Promise<void>;
}
//# sourceMappingURL=GratitudeBot.d.ts.map