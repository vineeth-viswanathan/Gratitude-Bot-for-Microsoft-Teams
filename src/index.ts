import * as dotenv from 'dotenv';
import express from 'express';
import * as path from 'path';
import { BotFrameworkAdapter, ConversationState, MemoryStorage, UserState } from 'botbuilder';
import { GratitudeBot } from './bot/GratitudeBot';
import { DatabaseService } from './services/DatabaseService';
import { SchedulerService } from './services/SchedulerService';
import apiRoutes, { setSchedulerService } from './api/routes';

// Load environment variables
dotenv.config();

// Create Express server
const app = express();
const port = process.env.PORT || 3978;

// Create adapter
const adapter = new BotFrameworkAdapter({
    appId: process.env.MICROSOFT_APP_ID,
    appPassword: process.env.MICROSOFT_APP_PASSWORD
});

// Error handler
adapter.onTurnError = async (context, error) => {
    console.error(`\n [onTurnError] unhandled error: ${error}`);
    console.error(error);
    
    // Send a trace activity, which will be displayed in Bot Framework Emulator
    await context.sendTraceActivity(
        'OnTurnError Trace',
        `${error}`,
        'https://www.botframework.com/schemas/error',
        'TurnError'
    );
    
    // Send a message to the user
    await context.sendActivity('The bot encountered an error or bug.');
    await context.sendActivity('To continue to run this bot, please fix the bot source code.');
};

// Create conversation and user state with in-memory storage
const memoryStorage = new MemoryStorage();
const conversationState = new ConversationState(memoryStorage);
const userState = new UserState(memoryStorage);

// Initialize services
const databaseService = new DatabaseService();
const schedulerService = new SchedulerService();

// Create the main dialog
const bot = new GratitudeBot(conversationState, userState, databaseService, schedulerService);

// Configure Express middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api', apiRoutes);

// Listen for incoming requests
app.post('/api/messages', async (req: any, res: any) => {
    try {
        await adapter.processActivity(req, res, async (context) => {
            await bot.run(context);
        });
    } catch (error) {
        console.error('Error processing activity:', error);
        res.status(500).send('Internal Server Error');
    }
});

// Health check endpoint
app.get('/health', (req: any, res: any) => {
    res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Serve the Gratitude Wall tab
app.get('/gratitude-wall', (req: any, res: any) => {
    res.sendFile(path.join(__dirname, '../public/gratitude-wall.html'));
});

// Admin panel endpoint
app.get('/admin', (req: any, res: any) => {
    res.sendFile(path.join(__dirname, '../public/admin.html'));
});

// Root homepage
app.get('/', (req: any, res: any) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>🌟 Gratitude Bot for Microsoft Teams</title>
            <style>
                body { 
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                    max-width: 800px; 
                    margin: 50px auto; 
                    padding: 20px; 
                    background: #f5f7fa; 
                }
                .header { 
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                    color: white; 
                    padding: 2rem; 
                    border-radius: 10px; 
                    text-align: center; 
                    margin-bottom: 2rem;
                }
                .card { 
                    background: white; 
                    border-radius: 10px; 
                    padding: 1.5rem; 
                    margin: 1rem 0; 
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1); 
                }
                .btn { 
                    display: inline-block; 
                    background: #667eea; 
                    color: white; 
                    text-decoration: none; 
                    padding: 12px 24px; 
                    border-radius: 5px; 
                    margin: 10px 10px 10px 0; 
                    font-weight: bold;
                }
                .btn:hover { background: #5a6fd8; }
                .status { color: #28a745; font-weight: bold; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🌟 Gratitude Bot for Microsoft Teams</h1>
                <p class="status">✅ Bot is running in demo mode</p>
            </div>
            
            <div class="card">
                <h2>🌐 Web Interfaces</h2>
                <p>Test the bot's web interfaces without requiring Bot Framework Emulator:</p>
                <a href="/gratitude-wall" class="btn">🎨 Gratitude Wall</a>
                <a href="/admin" class="btn">⚙️ Admin Panel</a>
            </div>
            
            <div class="card">
                <h2>🔧 API Endpoints</h2>
                <p>Test the bot's API functionality:</p>
                <a href="/api/health" class="btn">🔍 Health Check</a>
                <a href="/api/gratitude/stats" class="btn">📊 Statistics</a>
                <a href="/api/gratitude/public" class="btn">📝 Public Messages</a>
                <a href="/api/admin/stats" class="btn">📈 Admin Stats</a>
            </div>
            
            <div class="card">
                <h2>📋 Testing Instructions</h2>
                <ul>
                    <li><strong>Gratitude Wall:</strong> View shared gratitude messages in a beautiful interface</li>
                    <li><strong>Admin Panel:</strong> Monitor bot statistics, user activity, and system health</li>
                    <li><strong>API Endpoints:</strong> Test real-time data updates and functionality</li>
                    <li><strong>Demo Mode:</strong> Bot runs with mock data - perfect for testing!</li>
                </ul>
                <p><em>For Microsoft Teams integration, you'll need to configure Azure Bot Service and upload the Teams app manifest.</em></p>
            </div>
        </body>
        </html>
    `);
});

// Initialize the database and scheduler
async function initialize() {
    try {
        console.log('Initializing database connection...');
        await databaseService.initialize();
        
        console.log('Starting scheduler service...');
        await schedulerService.initialize(bot, adapter);
        
        // Set scheduler service instance for admin API actions
        setSchedulerService(schedulerService);
        
        console.log('Gratitude Bot initialized successfully');
    } catch (error) {
        console.error('Failed to initialize bot:', error);
        process.exit(1);
    }
}

// Start the server
app.listen(port, async () => {
    console.log(`Gratitude Bot listening on port ${port}`);
    await initialize();
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down gracefully...');
    await schedulerService.shutdown();
    process.exit(0);
}); 