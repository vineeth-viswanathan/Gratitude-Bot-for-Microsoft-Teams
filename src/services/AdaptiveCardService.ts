import { GratitudeResponse } from '../models/GratitudeResponse';
import { UserPreferences } from '../models/UserPreferences';

export class AdaptiveCardService {
    
    public createGratitudePromptCard(): any {
        return {
            type: "AdaptiveCard",
            version: "1.3",
            body: [
                {
                    type: "TextBlock",
                    text: "🌟 Gratitude Moment",
                    weight: "Bolder",
                    size: "Large",
                    color: "Accent"
                },
                {
                    type: "TextBlock",
                    text: "Take a moment to reflect and share something you're grateful for today. Your gratitude can inspire others and spread positivity!",
                    wrap: true,
                    spacing: "Medium"
                },
                {
                    type: "Input.Text",
                    id: "gratitudeText",
                    placeholder: "I'm grateful for...",
                    isMultiline: true,
                    maxLength: 500
                },
                {
                    type: "TextBlock",
                    text: "How would you like to share this?",
                    weight: "Bolder",
                    spacing: "Medium"
                },
                {
                    type: "Input.ChoiceSet",
                    id: "visibility",
                    style: "compact",
                    value: "private",
                    choices: [
                        {
                            title: "🔒 Keep it private (only I can see)",
                            value: "private"
                        },
                        {
                            title: "🌐 Share publicly (everyone can see with my name)",
                            value: "public"
                        },
                        {
                            title: "👤 Share anonymously (everyone can see without my name)",
                            value: "anonymous"
                        }
                    ]
                }
            ],
            actions: [
                {
                    type: "Action.Submit",
                    title: "Share Gratitude",
                    style: "positive",
                    data: {
                        action: "submitGratitude"
                    }
                }
            ]
        };
    }

    public createGratitudeConfirmationCard(gratitudeText: string): any {
        return {
            type: "AdaptiveCard",
            version: "1.3",
            body: [
                {
                    type: "TextBlock",
                    text: "💝 Confirm Your Gratitude",
                    weight: "Bolder",
                    size: "Large",
                    color: "Accent"
                },
                {
                    type: "TextBlock",
                    text: "Your message:",
                    weight: "Bolder"
                },
                {
                    type: "TextBlock",
                    text: gratitudeText,
                    wrap: true,
                    style: "emphasis"
                },
                {
                    type: "TextBlock",
                    text: "How would you like to share this?",
                    weight: "Bolder",
                    spacing: "Medium"
                },
                {
                    type: "Input.ChoiceSet",
                    id: "visibility",
                    style: "compact",
                    value: "private",
                    choices: [
                        {
                            title: "🔒 Keep it private",
                            value: "private"
                        },
                        {
                            title: "🌐 Share publicly",
                            value: "public"
                        },
                        {
                            title: "👤 Share anonymously",
                            value: "anonymous"
                        }
                    ]
                }
            ],
            actions: [
                {
                    type: "Action.Submit",
                    title: "Confirm & Save",
                    style: "positive",
                    data: {
                        action: "submitGratitude",
                        gratitudeText: gratitudeText
                    }
                },
                {
                    type: "Action.Submit",
                    title: "Cancel",
                    style: "destructive",
                    data: {
                        action: "cancel"
                    }
                }
            ]
        };
    }

    public createSettingsCard(userPrefs: UserPreferences): any {
        return {
            type: "AdaptiveCard",
            version: "1.3",
            body: [
                {
                    type: "TextBlock",
                    text: "⚙️ Gratitude Bot Settings",
                    weight: "Bolder",
                    size: "Large",
                    color: "Accent"
                },
                {
                    type: "TextBlock",
                    text: "Customize your gratitude experience",
                    wrap: true,
                    spacing: "Small"
                },
                {
                    type: "TextBlock",
                    text: "Notification Frequency",
                    weight: "Bolder",
                    spacing: "Medium"
                },
                {
                    type: "Input.ChoiceSet",
                    id: "frequency",
                    style: "compact",
                    value: userPrefs.frequency,
                    choices: [
                        {
                            title: "Daily",
                            value: "daily"
                        },
                        {
                            title: "Weekly",
                            value: "weekly"
                        },
                        {
                            title: "Disabled",
                            value: "disabled"
                        }
                    ]
                },
                {
                    type: "TextBlock",
                    text: "Prompt Time",
                    weight: "Bolder",
                    spacing: "Medium"
                },
                {
                    type: "Input.Time",
                    id: "promptTime",
                    value: userPrefs.promptTime
                },
                {
                    type: "TextBlock",
                    text: "Timezone",
                    weight: "Bolder",
                    spacing: "Medium"
                },
                {
                    type: "Input.ChoiceSet",
                    id: "timezone",
                    style: "compact",
                    value: userPrefs.timezone,
                    choices: [
                        {
                            title: "Eastern Time (ET)",
                            value: "America/New_York"
                        },
                        {
                            title: "Central Time (CT)",
                            value: "America/Chicago"
                        },
                        {
                            title: "Mountain Time (MT)",
                            value: "America/Denver"
                        },
                        {
                            title: "Pacific Time (PT)",
                            value: "America/Los_Angeles"
                        },
                        {
                            title: "UTC",
                            value: "UTC"
                        }
                    ]
                },
                {
                    type: "TextBlock",
                    text: "Weekly Summary Notifications",
                    weight: "Bolder",
                    spacing: "Medium"
                },
                {
                    type: "Input.Toggle",
                    id: "enableSummary",
                    title: "Receive weekly gratitude summaries",
                    value: userPrefs.enableSummaryNotifications.toString()
                }
            ],
            actions: [
                {
                    type: "Action.Submit",
                    title: "Save Settings",
                    style: "positive",
                    data: {
                        action: "updateSettings"
                    }
                }
            ]
        };
    }

    public createWeeklySummaryCard(responses: GratitudeResponse[]): any {
        const gratitudeItems = responses.slice(0, 10).map(response => ({
            type: "TextBlock",
            text: `"${response.text}" - ${response.userName}`,
            wrap: true,
            spacing: "Small",
            style: "emphasis"
        }));

        const stats = this.calculateStats(responses);

        return {
            type: "AdaptiveCard",
            version: "1.3",
            body: [
                {
                    type: "TextBlock",
                    text: "📊 Weekly Gratitude Summary",
                    weight: "Bolder",
                    size: "Large",
                    color: "Accent"
                },
                {
                    type: "FactSet",
                    facts: [
                        {
                            title: "Total Messages:",
                            value: stats.total.toString()
                        },
                        {
                            title: "Unique Contributors:",
                            value: stats.uniqueUsers.toString()
                        },
                        {
                            title: "This Week:",
                            value: `${stats.thisWeek} messages`
                        }
                    ]
                },
                {
                    type: "TextBlock",
                    text: "Recent Gratitude Messages:",
                    weight: "Bolder",
                    spacing: "Medium"
                },
                ...gratitudeItems,
                ...(responses.length > 10 ? [{
                    type: "TextBlock",
                    text: `...and ${responses.length - 10} more!`,
                    style: "emphasis",
                    spacing: "Small"
                }] : [])
            ],
            actions: [
                {
                    type: "Action.OpenUrl",
                    title: "View Gratitude Wall",
                    url: `${process.env.BOT_BASE_URL || 'http://localhost:3978'}/gratitude-wall`
                }
            ]
        };
    }

    public createPublicPostCard(response: GratitudeResponse): any {
        return {
            type: "AdaptiveCard",
            version: "1.3",
            body: [
                {
                    type: "TextBlock",
                    text: "🌟 New Gratitude Entry",
                    weight: "Bolder",
                    size: "Medium",
                    color: "Accent"
                },
                {
                    type: "TextBlock",
                    text: response.text,
                    wrap: true,
                    size: "Medium",
                    style: "emphasis"
                },
                {
                    type: "ColumnSet",
                    columns: [
                        {
                            type: "Column",
                            width: "auto",
                            items: [
                                {
                                    type: "TextBlock",
                                    text: `- ${response.userName}`,
                                    weight: "Bolder",
                                    size: "Small"
                                }
                            ]
                        },
                        {
                            type: "Column",
                            width: "stretch",
                            items: [
                                {
                                    type: "TextBlock",
                                    text: new Date(response.timestamp).toLocaleDateString(),
                                    size: "Small",
                                    color: "Default",
                                    horizontalAlignment: "Right"
                                }
                            ]
                        }
                    ]
                }
            ]
        };
    }

    private calculateStats(responses: GratitudeResponse[]): any {
        const uniqueUsers = new Set(responses.map(r => r.userId)).size;
        const now = new Date();
        const weekAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
        const thisWeek = responses.filter(r => new Date(r.timestamp) >= weekAgo).length;

        return {
            total: responses.length,
            uniqueUsers,
            thisWeek
        };
    }
} 