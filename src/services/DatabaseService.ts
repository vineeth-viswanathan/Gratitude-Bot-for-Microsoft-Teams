import { CosmosClient, Database, Container } from '@azure/cosmos';
import { GratitudeResponse, ResponseVisibility } from '../models/GratitudeResponse';
import { UserPreferences } from '../models/UserPreferences';

export class DatabaseService {
    private client: CosmosClient;
    private database!: Database;
    private gratitudeContainer!: Container;
    private preferencesContainer!: Container;
    
    // Mock data for demo mode
    private mockGratitudeResponses: GratitudeResponse[] = [
        {
            id: 'demo-1',
            userId: 'user-1',
            userName: 'Alice Johnson',
            text: "I'm grateful for my supportive team members who always help each other out!",
            visibility: ResponseVisibility.Public,
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
            channelId: 'general'
        },
        {
            id: 'demo-2',
            userId: 'user-2',
            userName: 'Anonymous',
            text: "Grateful for the opportunity to learn new technologies and grow professionally.",
            visibility: ResponseVisibility.Anonymous,
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        },
        {
            id: 'demo-3',
            userId: 'user-3',
            userName: 'Bob Smith',
            text: "Thankful for a great work-life balance and understanding management.",
            visibility: ResponseVisibility.Public,
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        },
        {
            id: 'demo-4',
            userId: 'user-1',
            userName: 'Alice Johnson',
            text: "Personal note: Grateful for my family's support during busy times.",
            visibility: ResponseVisibility.Private,
            timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        }
    ];
    
    constructor() {
        const endpoint = process.env.COSMOS_DB_ENDPOINT;
        const key = process.env.COSMOS_DB_KEY;
        
        if (endpoint && key) {
            this.client = new CosmosClient({ endpoint, key });
        } else {
            console.log('⚠️  Database not configured - running in demo mode');
            // Create a mock client for local testing
            this.client = null as any;
        }
    }

    public async initialize(): Promise<void> {
        if (!this.client) {
            console.log('📝 Database in demo mode - data will not persist');
            return;
        }
        
        try {
            const databaseName = process.env.COSMOS_DB_DATABASE_NAME || 'gratitude-bot-db';
            
            // Create database if it doesn't exist
            const { database } = await this.client.databases.createIfNotExists({
                id: databaseName
            });
            this.database = database;

            // Create containers if they don't exist
            const { container: gratitudeContainer } = await this.database.containers.createIfNotExists({
                id: 'gratitude-responses',
                partitionKey: '/userId'
            });
            this.gratitudeContainer = gratitudeContainer;

            const { container: preferencesContainer } = await this.database.containers.createIfNotExists({
                id: 'user-preferences',
                partitionKey: '/userId'
            });
            this.preferencesContainer = preferencesContainer;

            console.log('Database initialized successfully');
        } catch (error) {
            console.error('Error initializing database:', error);
            throw error;
        }
    }

    public async saveGratitudeResponse(response: GratitudeResponse): Promise<void> {
        if (!this.client) {
            console.log(`📝 [DEMO] Gratitude response saved for user: ${response.userId} - "${response.text}"`);
            // Add to mock data array for demo mode
            this.mockGratitudeResponses.unshift(response);
            return;
        }
        
        try {
            await this.gratitudeContainer.items.create(response);
            console.log(`Gratitude response saved for user: ${response.userId}`);
        } catch (error) {
            console.error('Error saving gratitude response:', error);
            throw error;
        }
    }

    public async getGratitudeResponsesByUser(userId: string, limit: number = 50): Promise<GratitudeResponse[]> {
        if (!this.client) {
            console.log(`📝 [DEMO] Fetching ${limit} gratitude responses for user: ${userId}`);
            return this.mockGratitudeResponses
                .filter(r => r.userId === userId)
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                .slice(0, limit);
        }
        
        try {
            const query = {
                query: 'SELECT * FROM c WHERE c.userId = @userId ORDER BY c.timestamp DESC',
                parameters: [{ name: '@userId', value: userId }]
            };

            const { resources } = await this.gratitudeContainer.items
                .query(query, { maxItemCount: limit })
                .fetchAll();

            return resources.map(this.mapToGratitudeResponse);
        } catch (error) {
            console.error('Error fetching user gratitude responses:', error);
            throw error;
        }
    }

    public async getPublicGratitudeResponses(limit: number = 100): Promise<GratitudeResponse[]> {
        if (!this.client) {
            console.log(`📝 [DEMO] Fetching ${limit} public gratitude responses`);
            return this.mockGratitudeResponses
                .filter(r => r.visibility === ResponseVisibility.Public || r.visibility === ResponseVisibility.Anonymous)
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                .slice(0, limit);
        }
        
        try {
            const query = {
                query: `SELECT * FROM c 
                       WHERE c.visibility IN (@public, @anonymous) 
                       ORDER BY c.timestamp DESC`,
                parameters: [
                    { name: '@public', value: ResponseVisibility.Public },
                    { name: '@anonymous', value: ResponseVisibility.Anonymous }
                ]
            };

            const { resources } = await this.gratitudeContainer.items
                .query(query, { maxItemCount: limit })
                .fetchAll();

            return resources.map(this.mapToGratitudeResponse);
        } catch (error) {
            console.error('Error fetching public gratitude responses:', error);
            throw error;
        }
    }

    public async getRecentGratitudeResponses(days: number = 7): Promise<GratitudeResponse[]> {
        if (!this.client) {
            console.log(`📝 [DEMO] Fetching gratitude responses from last ${days} days`);
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);
            return this.mockGratitudeResponses
                .filter(r => new Date(r.timestamp) >= startDate)
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        }
        
        try {
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);

            const query = {
                query: `SELECT * FROM c 
                       WHERE c.timestamp >= @startDate 
                       ORDER BY c.timestamp DESC`,
                parameters: [
                    { name: '@startDate', value: startDate.toISOString() }
                ]
            };

            const { resources } = await this.gratitudeContainer.items
                .query(query)
                .fetchAll();

            return resources.map(this.mapToGratitudeResponse);
        } catch (error) {
            console.error('Error fetching recent gratitude responses:', error);
            throw error;
        }
    }

    public async saveUserPreferences(preferences: UserPreferences): Promise<void> {
        if (!this.client) {
            console.log(`📝 [DEMO] User preferences saved for: ${preferences.userId} (frequency: ${preferences.frequency})`);
            return;
        }
        
        try {
            await this.preferencesContainer.items.upsert(preferences);
            console.log(`User preferences saved for: ${preferences.userId}`);
        } catch (error) {
            console.error('Error saving user preferences:', error);
            throw error;
        }
    }

    public async getUserPreferences(userId: string): Promise<UserPreferences | null> {
        if (!this.client) {
            console.log(`📝 [DEMO] Loading default preferences for user: ${userId}`);
            return {
                userId,
                frequency: 'daily',
                promptTime: '09:00',
                timezone: 'America/New_York',
                enableSummaryNotifications: true,
                lastUpdated: new Date()
            };
        }
        
        try {
            const { resource } = await this.preferencesContainer.item(userId, userId).read();
            
            if (resource) {
                return {
                    ...resource,
                    lastUpdated: new Date(resource.lastUpdated)
                };
            }
            
            // Return default preferences if none exist
            return {
                userId,
                frequency: 'daily',
                promptTime: '09:00',
                timezone: 'America/New_York',
                enableSummaryNotifications: true,
                lastUpdated: new Date()
            };
        } catch (error: any) {
            if (error.code === 404) {
                // User preferences not found, return defaults
                return {
                    userId,
                    frequency: 'daily',
                    promptTime: '09:00',
                    timezone: 'America/New_York',
                    enableSummaryNotifications: true,
                    lastUpdated: new Date()
                };
            }
            console.error('Error fetching user preferences:', error);
            throw error;
        }
    }

    public async getAllUserPreferences(): Promise<UserPreferences[]> {
        try {
            const query = 'SELECT * FROM c';
            const { resources } = await this.preferencesContainer.items.query(query).fetchAll();
            
            return resources.map(resource => ({
                ...resource,
                lastUpdated: new Date(resource.lastUpdated)
            }));
        } catch (error) {
            console.error('Error fetching all user preferences:', error);
            throw error;
        }
    }

    public async deleteGratitudeResponse(id: string, userId: string): Promise<void> {
        try {
            await this.gratitudeContainer.item(id, userId).delete();
            console.log(`Gratitude response deleted: ${id}`);
        } catch (error) {
            console.error('Error deleting gratitude response:', error);
            throw error;
        }
    }

    public async getGratitudeStats(): Promise<any> {
        if (!this.client) {
            console.log('📝 [DEMO] Fetching gratitude statistics');
            const today = new Date().toDateString();
            const todayResponses = this.mockGratitudeResponses.filter(r => 
                new Date(r.timestamp).toDateString() === today
            );
            const publicResponses = this.mockGratitudeResponses.filter(r => 
                r.visibility === ResponseVisibility.Public || r.visibility === ResponseVisibility.Anonymous
            );
            
            return {
                total: this.mockGratitudeResponses.length,
                public: publicResponses.length,
                today: todayResponses.length,
                lastUpdated: new Date()
            };
        }
        
        try {
            const totalQuery = 'SELECT VALUE COUNT(1) FROM c';
            const publicQuery = `SELECT VALUE COUNT(1) FROM c WHERE c.visibility IN ("${ResponseVisibility.Public}", "${ResponseVisibility.Anonymous}")`;
            const todayQuery = `SELECT VALUE COUNT(1) FROM c WHERE c.timestamp >= "${new Date().toDateString()}"`;

            const [totalResult, publicResult, todayResult] = await Promise.all([
                this.gratitudeContainer.items.query(totalQuery).fetchAll(),
                this.gratitudeContainer.items.query(publicQuery).fetchAll(),
                this.gratitudeContainer.items.query(todayQuery).fetchAll()
            ]);

            return {
                total: totalResult.resources[0] || 0,
                public: publicResult.resources[0] || 0,
                today: todayResult.resources[0] || 0,
                lastUpdated: new Date()
            };
        } catch (error) {
            console.error('Error fetching gratitude stats:', error);
            throw error;
        }
    }

    private mapToGratitudeResponse(resource: any): GratitudeResponse {
        return {
            ...resource,
            timestamp: new Date(resource.timestamp)
        };
    }
} 