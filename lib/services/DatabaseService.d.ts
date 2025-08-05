import { GratitudeResponse } from '../models/GratitudeResponse';
import { UserPreferences } from '../models/UserPreferences';
export declare class DatabaseService {
    private client;
    private database;
    private gratitudeContainer;
    private preferencesContainer;
    constructor();
    initialize(): Promise<void>;
    saveGratitudeResponse(response: GratitudeResponse): Promise<void>;
    getGratitudeResponsesByUser(userId: string, limit?: number): Promise<GratitudeResponse[]>;
    getPublicGratitudeResponses(limit?: number): Promise<GratitudeResponse[]>;
    getRecentGratitudeResponses(days?: number): Promise<GratitudeResponse[]>;
    saveUserPreferences(preferences: UserPreferences): Promise<void>;
    getUserPreferences(userId: string): Promise<UserPreferences | null>;
    getAllUserPreferences(): Promise<UserPreferences[]>;
    deleteGratitudeResponse(id: string, userId: string): Promise<void>;
    getGratitudeStats(): Promise<any>;
    private mapToGratitudeResponse;
}
//# sourceMappingURL=DatabaseService.d.ts.map