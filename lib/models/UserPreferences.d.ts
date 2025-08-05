export interface UserPreferences {
    userId: string;
    frequency: 'daily' | 'weekly' | 'disabled';
    promptTime: string;
    timezone: string;
    enableSummaryNotifications: boolean;
    lastUpdated: Date;
    customPrompts?: string[];
}
//# sourceMappingURL=UserPreferences.d.ts.map