"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv = __importStar(require("dotenv"));
const express_1 = __importDefault(require("express"));
const path = __importStar(require("path"));
const botbuilder_1 = require("botbuilder");
const GratitudeBot_1 = require("./bot/GratitudeBot");
const DatabaseService_1 = require("./services/DatabaseService");
const SchedulerService_1 = require("./services/SchedulerService");
const routes_1 = __importDefault(require("./api/routes"));
// Load environment variables
dotenv.config();
// Create Express server
const app = (0, express_1.default)();
const port = process.env.PORT || 3978;
// Create adapter
const adapter = new botbuilder_1.BotFrameworkAdapter({
    appId: process.env.MICROSOFT_APP_ID,
    appPassword: process.env.MICROSOFT_APP_PASSWORD
});
// Error handler
adapter.onTurnError = async (context, error) => {
    console.error(`\n [onTurnError] unhandled error: ${error}`);
    console.error(error);
    // Send a trace activity, which will be displayed in Bot Framework Emulator
    await context.sendTraceActivity('OnTurnError Trace', `${error}`, 'https://www.botframework.com/schemas/error', 'TurnError');
    // Send a message to the user
    await context.sendActivity('The bot encountered an error or bug.');
    await context.sendActivity('To continue to run this bot, please fix the bot source code.');
};
// Create conversation and user state with in-memory storage
const memoryStorage = new botbuilder_1.MemoryStorage();
const conversationState = new botbuilder_1.ConversationState(memoryStorage);
const userState = new botbuilder_1.UserState(memoryStorage);
// Initialize services
const databaseService = new DatabaseService_1.DatabaseService();
const schedulerService = new SchedulerService_1.SchedulerService();
// Create the main dialog
const bot = new GratitudeBot_1.GratitudeBot(conversationState, userState, databaseService, schedulerService);
// Configure Express middleware
app.use(express_1.default.json());
app.use(express_1.default.static(path.join(__dirname, '../public')));
// API Routes
app.use('/api', routes_1.default);
// Listen for incoming requests
app.post('/api/messages', async (req, res) => {
    try {
        await adapter.processActivity(req, res, async (context) => {
            await bot.run(context);
        });
    }
    catch (error) {
        console.error('Error processing activity:', error);
        res.status(500).send('Internal Server Error');
    }
});
// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});
// Serve the Gratitude Wall tab
app.get('/gratitude-wall', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/gratitude-wall.html'));
});
// Admin panel endpoint
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/admin.html'));
});
// Initialize the database and scheduler
async function initialize() {
    try {
        console.log('Initializing database connection...');
        await databaseService.initialize();
        console.log('Starting scheduler service...');
        await schedulerService.initialize(bot, adapter);
        console.log('Gratitude Bot initialized successfully');
    }
    catch (error) {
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
//# sourceMappingURL=index.js.map