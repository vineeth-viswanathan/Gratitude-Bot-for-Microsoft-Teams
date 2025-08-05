# 🧪 Local Testing Guide

## Prerequisites for Local Testing

### Required Software
- **Node.js 18+** and npm
- **Bot Framework Emulator** (for testing bot conversations)
- **Azure Cosmos DB Emulator** (optional - for local database)
- **Git** (for version control)
- **VS Code** (recommended IDE)

### Download Bot Framework Emulator
1. Go to: https://github.com/Microsoft/BotFramework-Emulator/releases
2. Download the latest version for your OS
3. Install and launch the emulator

## Local Environment Setup

### 1. Create Local Environment File
Copy the example config and create a local environment file:

```bash
cp config.example .env
```

### 2. Configure .env for Local Testing
```env
# Bot Configuration (for local testing, these can be dummy values)
MICROSOFT_APP_ID=
MICROSOFT_APP_PASSWORD=

# For local testing with emulator, leave these empty
# The emulator doesn't require real Azure Bot credentials

# Database Configuration - Option A: Use Azure Cosmos DB
COSMOS_DB_ENDPOINT=https://your-dev-cosmosdb.documents.azure.com:443/
COSMOS_DB_KEY=your-dev-cosmos-key
COSMOS_DB_DATABASE_NAME=gratitude-bot-dev
COSMOS_DB_CONTAINER_NAME=gratitude-responses

# Database Configuration - Option B: Use Cosmos DB Emulator (Local)
# COSMOS_DB_ENDPOINT=https://localhost:8081
# COSMOS_DB_KEY=C2y6yDjf5/R+ob0N8A7Cgv30VRDJIWEHLM+4QDU5DE2nQ9nDuVTqobD4b8mGGyPMbIZnqyMsEcaGQy67XIw/Jw==

# Server Configuration
PORT=3978
NODE_ENV=development
BOT_BASE_URL=http://localhost:3978

# Optional Settings
DEFAULT_PROMPT_FREQUENCY=daily
PROMPT_TIME=09:00
SUMMARY_TIME=17:00
TIMEZONE=America/New_York
ENABLE_ANONYMOUS_POSTING=true
```

### 3. Install Dependencies
```bash
npm install
```

## Testing Options

### Option 1: Bot Framework Emulator (Recommended)

**Start the Bot:**
```bash
npm run dev
```

**Connect Emulator:**
1. Open Bot Framework Emulator
2. Click "Open Bot"
3. Enter bot URL: `http://localhost:3978/api/messages`
4. Leave App ID and Password empty for local testing
5. Click "Connect"

**Test Commands:**
- Type `help` to see available commands
- Type `gratitude` to test gratitude prompt
- Type `settings` to test preferences
- Type `wall` to test gratitude wall link

### Option 2: Local Web Interface Testing

**Access Web Interfaces:**
- **Gratitude Wall**: http://localhost:3978/gratitude-wall
- **Admin Panel**: http://localhost:3978/admin
- **Health Check**: http://localhost:3978/api/health

**Test API Endpoints:**
```bash
# Test health endpoint
curl http://localhost:3978/api/health

# Test gratitude stats
curl http://localhost:3978/api/gratitude/stats

# Test admin stats
curl http://localhost:3978/api/admin/stats
```

### Option 3: Cosmos DB Emulator Setup (Optional)

**Install Cosmos DB Emulator:**
1. Download from: https://aka.ms/cosmosdb-emulator
2. Install and start the emulator
3. Update .env to use local emulator endpoints

**Emulator Configuration:**
```env
COSMOS_DB_ENDPOINT=https://localhost:8081
COSMOS_DB_KEY=C2y6yDjf5/R+ob0N8A7Cgv30VRDJIWEHLM+4QDU5DE2nQ9nDuVTqobD4b8mGGyPMbIZnqyMsEcaGQy67XIw/Jw==
```

## Development Scripts

### Available npm Scripts
```bash
# Development with auto-reload
npm run dev

# Build TypeScript
npm run build

# Start production build
npm start

# Run tests (when implemented)
npm test

# Watch for changes
npm run watch
```

### Development with Nodemon
The `npm run dev` command uses nodemon for auto-restart on file changes:
```bash
# This will restart the bot automatically when you make changes
npm run dev
```

## Testing Scenarios

### 1. Basic Bot Functionality
Test these interactions in the Bot Framework Emulator:

```
User: help
Bot: [Shows help message with commands]

User: gratitude
Bot: [Shows adaptive card for gratitude input]

User: settings
Bot: [Shows settings configuration card]

User: Just wanted to say I'm grateful for my team today
Bot: [Recognizes as potential gratitude and asks for confirmation]
```

### 2. Adaptive Card Testing
1. Send `gratitude` command
2. Fill out the adaptive card
3. Test different privacy options (private, public, anonymous)
4. Verify responses are saved to database

### 3. Database Operations
```bash
# Check if database connection works
curl http://localhost:3978/api/health

# Test saving preferences (simulate)
curl -X POST http://localhost:3978/api/user/test-user/preferences \
  -H "Content-Type: application/json" \
  -d '{"frequency":"daily","promptTime":"09:00"}'
```

### 4. Scheduler Testing
```javascript
// In the bot emulator or console, you can trigger:
// - Manual prompt sending
// - Test weekly summary generation
// - Verify cron job setup
```

## Mock Data for Testing

### Create Test Data
Add this script to package.json for generating test data:

```json
{
  "scripts": {
    "seed-data": "node scripts/seed-test-data.js"
  }
}
```

### Sample Test Data Script
```javascript
// scripts/seed-test-data.js
const { DatabaseService } = require('../lib/services/DatabaseService');

async function seedTestData() {
    const db = new DatabaseService();
    await db.initialize();
    
    // Add test gratitude responses
    const testResponses = [
        {
            id: 'test-1',
            userId: 'user-1',
            userName: 'Alice Johnson',
            text: 'I\'m grateful for my supportive team members',
            visibility: 'public',
            timestamp: new Date()
        },
        {
            id: 'test-2',
            userId: 'user-2',
            userName: 'Anonymous',
            text: 'Grateful for the opportunity to learn new skills',
            visibility: 'anonymous',
            timestamp: new Date()
        }
    ];
    
    for (const response of testResponses) {
        await db.saveGratitudeResponse(response);
    }
    
    console.log('Test data seeded successfully!');
}

seedTestData().catch(console.error);
```

## Debugging Tips

### Enable Debug Logging
```bash
# Enable all debug logs
DEBUG=* npm run dev

# Enable specific module logs
DEBUG=botbuilder* npm run dev
```

### Common Issues and Solutions

**Issue: "Cannot find module" errors**
```bash
# Solution: Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**Issue: Database connection fails**
```bash
# Check if Cosmos DB is accessible
curl -k https://localhost:8081/_explorer/index.html

# Or check Azure Cosmos DB connectivity
curl -X GET "https://your-cosmos-account.documents.azure.com/dbs" \
  -H "Authorization: type%3Dmaster%26ver%3D1.0%26sig%3Dyour-auth-signature"
```

**Issue: Bot not responding in emulator**
- Verify bot is running on port 3978
- Check console for error messages
- Ensure emulator is connecting to correct endpoint
- Try restarting both bot and emulator

**Issue: TypeScript compilation errors**
```bash
# Check TypeScript configuration
npx tsc --noEmit

# Fix and rebuild
npm run build
```

### Log Monitoring
```bash
# Watch logs in real-time during development
tail -f logs/app.log

# Or use console output
npm run dev | grep -E "(error|warning|info)"
```

## Testing Checklist

### ✅ Basic Functionality
- [ ] Bot starts without errors
- [ ] Health endpoint responds
- [ ] Database connection established
- [ ] Bot responds to "help" command

### ✅ Core Features
- [ ] Gratitude prompt card displays
- [ ] User can submit gratitude responses
- [ ] Privacy options work (private/public/anonymous)
- [ ] Settings card functions properly

### ✅ Web Interfaces
- [ ] Gratitude Wall loads and displays data
- [ ] Admin panel loads
- [ ] API endpoints return data
- [ ] Statistics are calculated correctly

### ✅ Error Handling
- [ ] Invalid inputs handled gracefully
- [ ] Database errors don't crash the app
- [ ] Network failures are logged properly

## Next Steps

Once local testing is complete:
1. **Push to GitHub** for CI/CD deployment
2. **Deploy to Azure** using the deployment guide
3. **Test in Teams** with Bot Framework registration
4. **Monitor** using Azure Application Insights

## Quick Test Commands

```bash
# Start development server
npm run dev

# In another terminal, test endpoints
curl http://localhost:3978/api/health
curl http://localhost:3978/api/gratitude/stats

# Open web interfaces
open http://localhost:3978/gratitude-wall
open http://localhost:3978/admin
``` 