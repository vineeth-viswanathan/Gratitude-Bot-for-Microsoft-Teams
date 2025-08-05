# Using GitHub Codespaces for Bot Development

## What is GitHub Codespaces?
- Full VS Code environment in your browser
- Free tier: 60 hours/month for personal use
- Pre-installed development tools
- No local software required

## Step 1: Push Code to GitHub
1. Create new repository on GitHub
2. Upload your bot files or push from local git

## Step 2: Create Codespace
1. In your GitHub repository
2. Click **Code** → **Codespaces** → **Create codespace**
3. Wait for environment to load (2-3 minutes)

## Step 3: Install Dependencies
```bash
npm install
```

## Step 4: Use Port Forwarding (No ngrok needed!)
1. Run your bot: `npm run dev`
2. Codespaces automatically detects port 3978
3. Click **Open in Browser** or get public URL
4. Use this URL as your bot endpoint!

## Step 5: Configure Azure Bot
1. Copy the Codespaces public URL
2. In Azure Bot Service → Configuration
3. Set messaging endpoint: `https://your-codespace-url/api/messages`

## Benefits:
- ✅ No software installation
- ✅ Full development environment
- ✅ Automatic port forwarding
- ✅ Persistent storage
- ✅ Git integration
- ✅ Free tier available

## Perfect for:
- Development and testing
- Demonstrations
- Learning and experimentation 