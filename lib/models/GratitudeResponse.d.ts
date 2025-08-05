export declare enum ResponseVisibility {
    Private = "private",
    Public = "public",
    Anonymous = "anonymous"
}
export interface GratitudeResponse {
    id: string;
    userId: string;
    userName: string;
    text: string;
    visibility: ResponseVisibility;
    timestamp: Date;
    channelId?: string;
    tags?: string[];
    reactions?: {
        [emoji: string]: number;
    };
}
//# sourceMappingURL=GratitudeResponse.d.ts.map