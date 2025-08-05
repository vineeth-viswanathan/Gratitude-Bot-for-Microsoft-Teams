# Deployment Configuration

## Environment Variables for Azure App Service

Configure these in your Azure App Service → Configuration → Application Settings:

### Bot Configuration
```
MICROSOFT_APP_ID=<Your Bot App ID from Step 1>
MICROSOFT_APP_PASSWORD=<Your Bot Client Secret from Step 1>
```

### Database Configuration
```
COSMOS_DB_ENDPOINT=<Your Cosmos DB URI from Step 2>
COSMOS_DB_KEY=<Your Cosmos DB Primary Key from Step 2>
COSMOS_DB_DATABASE_NAME=gratitude-bot-db
COSMOS_DB_CONTAINER_NAME=gratitude-responses
```

### Server Configuration
```
PORT=80
NODE_ENV=production
BOT_BASE_URL=https://gratitude-bot-app-[your-suffix].azurewebsites.net
```

### Teams Configuration (Configure Later)
```
TEAMS_CHANNEL_ID=<Your public channel ID>
TEAMS_TENANT_ID=<Your Teams tenant ID>
```

### Optional Settings
```
DEFAULT_PROMPT_FREQUENCY=daily
DEFAULT_SUMMARY_DAY=friday
ENABLE_ANONYMOUS_POSTING=true
PROMPT_TIME=09:00
SUMMARY_TIME=17:00
TIMEZONE=America/New_York
```

## Quick Setup Commands

### Set Environment Variables via Azure CLI
```bash
# Login to Azure
az login

# Set resource group and app name
RESOURCE_GROUP="rg-gratitude-bot"
APP_NAME="gratitude-bot-app-[your-suffix]"

# Set bot configuration
az webapp config appsettings set -g $RESOURCE_GROUP -n $APP_NAME --settings \
  MICROSOFT_APP_ID="your-app-id" \
  MICROSOFT_APP_PASSWORD="your-app-secret" \
  COSMOS_DB_ENDPOINT="your-cosmos-endpoint" \
  COSMOS_DB_KEY="your-cosmos-key" \
  COSMOS_DB_DATABASE_NAME="gratitude-bot-db" \
  PORT="80" \
  NODE_ENV="production"
``` 