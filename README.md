# 🌟 Gratitude Bot for Microsoft Teams

A Microsoft Teams bot that promotes team positivity by sending scheduled gratitude prompts and collecting responses. Built with Node.js, TypeScript, and the Microsoft Bot Framework.

## Features

### 🤖 Core Bot Functionality
- **Scheduled Prompts**: Daily or weekly gratitude prompts sent to users
- **Adaptive Cards**: Interactive cards for collecting gratitude responses
- **Privacy Options**: Public, private, or anonymous sharing
- **Natural Language**: Responds to commands like "gratitude", "settings", "help"

### 💾 Data Management
- **Azure Cosmos DB Integration**: Secure storage of responses and preferences
- **User Preferences**: Customizable notification frequency and timing
- **Analytics**: Track gratitude trends and team engagement

### 📊 Gratitude Wall
- **Public Display**: Beautiful web interface showing shared gratitudes
- **Real-time Updates**: Live feed of team gratitude messages
- **Filtering**: View by time period (today, week, month)
- **Responsive Design**: Works on desktop and mobile

### 🛠️ Admin Controls
- **Configuration**: Set default prompt frequency and timing
- **User Management**: View active users and their preferences
- **Statistics**: Monitor bot usage and engagement
- **Test Functions**: Send test prompts and summaries

### 📈 Weekly Summaries
- **Automated Reports**: Weekly compilation of team gratitudes
- **Public Channel Posts**: Share highlights with the entire team
- **Customizable Schedule**: Configure when summaries are sent

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Azure subscription with:
  - Azure Bot Service
  - Azure Cosmos DB
  - Azure App Service (for hosting)
- Microsoft Teams admin access
- Teams app development permissions

### 1. Clone and Install

```bash
git clone <repository-url>
cd gratitude-bot-teams
npm install
```

### 2. Environment Configuration

Copy `config.example` to `.env` and configure:

```env
# Bot Configuration
MICROSOFT_APP_ID=your-app-id
MICROSOFT_APP_PASSWORD=your-app-password

# Azure Cosmos DB
COSMOS_DB_ENDPOINT=https://your-cosmosdb.documents.azure.com:443/
COSMOS_DB_KEY=your-cosmos-db-key
COSMOS_DB_DATABASE_NAME=gratitude-bot-db

# Teams Configuration
TEAMS_CHANNEL_ID=your-public-channel-id
TEAMS_TENANT_ID=your-tenant-id

# Server Configuration
PORT=3978
BOT_BASE_URL=https://your-domain.com

# Scheduling
PROMPT_TIME=09:00
SUMMARY_TIME=17:00
TIMEZONE=America/New_York
```

### 3. Azure Resources Setup

#### Create Azure Bot Service
1. Go to Azure Portal → Create Resource → Bot Service
2. Choose "Multi Tenant" for app type
3. Note the App ID and generate a client secret
4. Set messaging endpoint to `https://your-domain.com/api/messages`

#### Create Cosmos DB
1. Create a new Cosmos DB account (SQL API)
2. Note the endpoint URL and primary key
3. The bot will automatically create databases and containers

#### Deploy to Azure App Service
1. Create an App Service with Node.js runtime
2. Configure environment variables in App Service settings
3. Deploy your code using Git, GitHub Actions, or Azure DevOps

### 4. Teams App Registration

#### Create App Manifest
Use the provided `manifest/` folder or create manually:

```json
{
  "$schema": "https://developer.microsoft.com/en-us/json-schemas/teams/v1.16/MicrosoftTeams.schema.json",
  "manifestVersion": "1.16",
  "version": "1.0.0",
  "id": "your-app-id",
  "packageName": "com.yourcompany.gratitudebot",
  "developer": {
    "name": "Your Company",
    "websiteUrl": "https://your-website.com",
    "privacyUrl": "https://your-website.com/privacy",
    "termsOfUseUrl": "https://your-website.com/terms"
  },
  "icons": {
    "color": "color.png",
    "outline": "outline.png"
  },
  "name": {
    "short": "Gratitude Bot",
    "full": "Gratitude Bot - Spread Positivity"
  },
  "description": {
    "short": "A bot that helps teams practice gratitude",
    "full": "Gratitude Bot sends scheduled prompts and collects team gratitude responses to build a positive workplace culture."
  },
  "accentColor": "#667eea",
  "bots": [
    {
      "botId": "your-app-id",
      "scopes": ["personal", "team", "groupchat"],
      "commandLists": [
        {
          "scopes": ["personal", "team", "groupchat"],
          "commands": [
            {
              "title": "Gratitude",
              "description": "Share something you're grateful for"
            },
            {
              "title": "Settings",
              "description": "Configure your preferences"
            },
            {
              "title": "Help",
              "description": "Get help using the bot"
            }
          ]
        }
      ]
    }
  ],
  "staticTabs": [
    {
      "entityId": "gratitudeWall",
      "name": "Gratitude Wall",
      "contentUrl": "https://your-domain.com/gratitude-wall",
      "scopes": ["team"]
    }
  ],
  "permissions": ["identity", "messageTeamMembers"],
  "validDomains": ["your-domain.com"]
}
```

#### Install in Teams
1. Zip the manifest folder
2. Go to Teams Admin Center → Manage Apps → Upload Custom App
3. Or use Teams App Studio for development

### 5. Development

```bash
# Build the project
npm run build

# Start in development mode
npm run dev

# Start in production mode
npm start

# Run tests
npm test
```

## Usage Guide

### For Users

#### Getting Started
1. Install the Gratitude Bot from your Teams app store
2. Type "help" to see available commands
3. Use "settings" to configure your preferences

#### Commands
- `gratitude` - Share something you're grateful for
- `settings` - Configure notification preferences  
- `wall` - View the Gratitude Wall
- `summary` - View recent gratitude summaries
- `help` - Show help information

#### Privacy Options
- **🔒 Private**: Only you can see your response
- **🌐 Public**: Everyone can see with your name
- **👤 Anonymous**: Everyone can see without your name

### For Administrators

#### Admin Panel
Access the admin interface at `https://your-domain.com/admin`

#### Configuration Options
- **Prompt Frequency**: Default notification schedule
- **Timing**: When prompts are sent
- **Public Channel**: Where public gratitudes are posted
- **Anonymous Posts**: Enable/disable anonymous sharing

#### Monitoring
- View usage statistics
- Monitor user engagement
- Check system logs
- Send test prompts

## API Documentation

### Public Endpoints

#### Get Public Gratitudes
```
GET /api/gratitude/public
```

#### Get Statistics
```
GET /api/gratitude/stats
```

### Admin Endpoints

#### Get Admin Stats
```
GET /api/admin/stats
```

#### Update Settings
```
POST /api/admin/settings
Content-Type: application/json

{
  "defaultFrequency": "daily",
  "promptTime": "09:00",
  "summaryDay": "friday",
  "enableAnonymous": true,
  "publicChannelId": "channel-id"
}
```

### User Endpoints

#### Get User Preferences
```
GET /api/user/{userId}/preferences
```

#### Update User Preferences
```
PUT /api/user/{userId}/preferences
Content-Type: application/json

{
  "frequency": "daily",
  "promptTime": "09:00",
  "timezone": "America/New_York",
  "enableSummaryNotifications": true
}
```

## Deployment

### Azure App Service Deployment

1. **Continuous Deployment**: Set up GitHub Actions or Azure DevOps
2. **Environment Variables**: Configure in App Service settings
3. **Custom Domains**: Set up SSL certificates
4. **Scaling**: Configure based on team size

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3978
CMD ["npm", "start"]
```

### Monitoring

- **Application Insights**: Monitor performance and errors
- **Health Checks**: Built-in endpoint at `/api/health`
- **Logging**: Structured logging with Winston (recommended)

## Security Considerations

- **Environment Variables**: Never commit secrets to version control
- **HTTPS**: Always use SSL in production
- **Authentication**: Validate Teams authentication tokens
- **Data Privacy**: Respect user privacy choices
- **Rate Limiting**: Implement rate limiting for API endpoints

## Troubleshooting

### Common Issues

#### Bot Not Responding
- Check App ID and password configuration
- Verify messaging endpoint URL
- Check Azure Bot Service logs

#### Database Connection Errors
- Verify Cosmos DB endpoint and key
- Check firewall settings
- Ensure database and containers exist

#### Scheduled Messages Not Sending
- Check scheduler service logs
- Verify cron expressions
- Ensure proper conversation references

### Logs and Debugging

```bash
# View application logs
npm run logs

# Debug mode
DEBUG=* npm run dev

# Check health endpoint
curl https://your-domain.com/api/health
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- Check the troubleshooting section
- Review Azure Bot Framework documentation
- Submit issues on GitHub
- Contact your IT administrator

---

🌟 **Happy gratitude sharing!** 🌟 