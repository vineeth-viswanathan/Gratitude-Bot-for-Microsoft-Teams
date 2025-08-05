import { GratitudeResponse } from '../models/GratitudeResponse';
import { UserPreferences } from '../models/UserPreferences';
export declare class AdaptiveCardService {
    createGratitudePromptCard(): any;
    createGratitudeConfirmationCard(gratitudeText: string): any;
    createSettingsCard(userPrefs: UserPreferences): any;
    createWeeklySummaryCard(responses: GratitudeResponse[]): any;
    createPublicPostCard(response: GratitudeResponse): any;
    private calculateStats;
}
//# sourceMappingURL=AdaptiveCardService.d.ts.map