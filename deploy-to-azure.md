# Deploy Gratitude Bot to Azure App Service

## Prerequisites
- Azure subscription (free tier works)
- GitHub account (for code deployment)

## Step 1: Push Code to GitHub
1. Create a new repository on GitHub
2. Push your current code:
```bash
git init
git add .
git commit -m "Initial Gratitude Bot commit"
git remote add origin https://github.com/yourusername/gratitude-bot.git
git push -u origin main
```

## Step 2: Create Azure App Service
1. Go to https://portal.azure.com
2. **Create Resource** → **App Service**
3. Configure:
   - **Name**: gratitude-bot-yourname
   - **Runtime**: Node.js 18 LTS
   - **Region**: Choose closest to you
   - **Pricing**: F1 (Free)

## Step 3: Configure Environment Variables in Azure
In your App Service → **Configuration** → **Application settings**:
```
MICROSOFT_APP_ID = your-azure-bot-app-id
MICROSOFT_APP_PASSWORD = your-azure-bot-secret
PORT = 80
NODE_ENV = production
BOT_BASE_URL = https://gratitude-bot-yourname.azurewebsites.net
COSMOS_DB_ENDPOINT = (leave empty for demo mode)
COSMOS_DB_KEY = (leave empty for demo mode)
```

## Step 4: Deploy from GitHub
1. In App Service → **Deployment Center**
2. Choose **GitHub**
3. Select your repository
4. Configure build (use Node.js)
5. Deploy!

## Step 5: Update Azure Bot Configuration
1. Go to your Azure Bot Service
2. **Configuration** → **Messaging endpoint**:
   ```
   https://gratitude-bot-yourname.azurewebsites.net/api/messages
   ```

Your bot will be accessible at:
- https://gratitude-bot-yourname.azurewebsites.net 