export interface UserPreferences {
    userId: string;
    frequency: 'daily' | 'weekly' | 'disabled';
    promptTime: string; // HH:MM format
    timezone: string;
    enableSummaryNotifications: boolean;
    lastUpdated: Date;
    customPrompts?: string[];
} 