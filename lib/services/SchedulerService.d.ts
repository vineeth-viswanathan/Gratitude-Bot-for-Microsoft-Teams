import { BotFrameworkAdapter } from 'botbuilder';
import { GratitudeBot } from '../bot/GratitudeBot';
import { UserPreferences } from '../models/UserPreferences';
export declare class SchedulerService {
    private tasks;
    private databaseService;
    private bot;
    private adapter;
    constructor();
    initialize(bot: GratitudeBot, adapter: BotFrameworkAdapter): Promise<void>;
    sendDailyPrompts(): Promise<void>;
    sendWeeklyPrompts(): Promise<void>;
    sendWeeklySummary(): Promise<void>;
    private sendPromptToUser;
    private sendSummaryToUser;
    private getRandomPrompt;
    scheduleCustomPrompt(userId: string, cronExpression: string, promptText: string): Promise<void>;
    updateUserSchedule(userPref: UserPreferences): Promise<void>;
    shutdown(): Promise<void>;
    getActiveTaskCount(): number;
    sendTestPrompt(userId: string): Promise<void>;
}
//# sourceMappingURL=SchedulerService.d.ts.map