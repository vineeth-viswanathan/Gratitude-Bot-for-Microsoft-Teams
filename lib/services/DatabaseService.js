"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseService = void 0;
const cosmos_1 = require("@azure/cosmos");
const GratitudeResponse_1 = require("../models/GratitudeResponse");
class DatabaseService {
    constructor() {
        this.client = new cosmos_1.CosmosClient({
            endpoint: process.env.COSMOS_DB_ENDPOINT,
            key: process.env.COSMOS_DB_KEY
        });
    }
    async initialize() {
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
        }
        catch (error) {
            console.error('Error initializing database:', error);
            throw error;
        }
    }
    async saveGratitudeResponse(response) {
        try {
            await this.gratitudeContainer.items.create(response);
            console.log(`Gratitude response saved for user: ${response.userId}`);
        }
        catch (error) {
            console.error('Error saving gratitude response:', error);
            throw error;
        }
    }
    async getGratitudeResponsesByUser(userId, limit = 50) {
        try {
            const query = {
                query: 'SELECT * FROM c WHERE c.userId = @userId ORDER BY c.timestamp DESC',
                parameters: [{ name: '@userId', value: userId }]
            };
            const { resources } = await this.gratitudeContainer.items
                .query(query, { maxItemCount: limit })
                .fetchAll();
            return resources.map(this.mapToGratitudeResponse);
        }
        catch (error) {
            console.error('Error fetching user gratitude responses:', error);
            throw error;
        }
    }
    async getPublicGratitudeResponses(limit = 100) {
        try {
            const query = {
                query: `SELECT * FROM c 
                       WHERE c.visibility IN (@public, @anonymous) 
                       ORDER BY c.timestamp DESC`,
                parameters: [
                    { name: '@public', value: GratitudeResponse_1.ResponseVisibility.Public },
                    { name: '@anonymous', value: GratitudeResponse_1.ResponseVisibility.Anonymous }
                ]
            };
            const { resources } = await this.gratitudeContainer.items
                .query(query, { maxItemCount: limit })
                .fetchAll();
            return resources.map(this.mapToGratitudeResponse);
        }
        catch (error) {
            console.error('Error fetching public gratitude responses:', error);
            throw error;
        }
    }
    async getRecentGratitudeResponses(days = 7) {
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
        }
        catch (error) {
            console.error('Error fetching recent gratitude responses:', error);
            throw error;
        }
    }
    async saveUserPreferences(preferences) {
        try {
            await this.preferencesContainer.items.upsert(preferences);
            console.log(`User preferences saved for: ${preferences.userId}`);
        }
        catch (error) {
            console.error('Error saving user preferences:', error);
            throw error;
        }
    }
    async getUserPreferences(userId) {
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
        }
        catch (error) {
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
    async getAllUserPreferences() {
        try {
            const query = 'SELECT * FROM c';
            const { resources } = await this.preferencesContainer.items.query(query).fetchAll();
            return resources.map(resource => ({
                ...resource,
                lastUpdated: new Date(resource.lastUpdated)
            }));
        }
        catch (error) {
            console.error('Error fetching all user preferences:', error);
            throw error;
        }
    }
    async deleteGratitudeResponse(id, userId) {
        try {
            await this.gratitudeContainer.item(id, userId).delete();
            console.log(`Gratitude response deleted: ${id}`);
        }
        catch (error) {
            console.error('Error deleting gratitude response:', error);
            throw error;
        }
    }
    async getGratitudeStats() {
        try {
            const totalQuery = 'SELECT VALUE COUNT(1) FROM c';
            const publicQuery = `SELECT VALUE COUNT(1) FROM c WHERE c.visibility IN ("${GratitudeResponse_1.ResponseVisibility.Public}", "${GratitudeResponse_1.ResponseVisibility.Anonymous}")`;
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
        }
        catch (error) {
            console.error('Error fetching gratitude stats:', error);
            throw error;
        }
    }
    mapToGratitudeResponse(resource) {
        return {
            ...resource,
            timestamp: new Date(resource.timestamp)
        };
    }
}
exports.DatabaseService = DatabaseService;
//# sourceMappingURL=DatabaseService.js.map