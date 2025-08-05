# Using Azure Cloud Shell for Bot Development

## What is Azure Cloud Shell?
- Free cloud-based terminal in your browser
- Has Node.js, git, and many dev tools pre-installed
- No software installation required on your computer

## Step 1: Access Azure Cloud Shell
1. Go to https://shell.azure.com
2. Sign in with your Azure account
3. Choose **Bash** or **PowerShell**

## Step 2: Upload Your Bot Code
Option A - Upload files directly:
1. Click **Upload/Download** button in Cloud Shell
2. Upload your project files

Option B - Clone from GitHub:
```bash
git clone https://github.com/yourusername/gratitude-bot.git
cd gratitude-bot
```

## Step 3: Install Dependencies
```bash
npm install
```

## Step 4: Install ngrok in Cloud Shell
```bash
# Download ngrok
wget https://bin.equinox.io/c/4VmDzA7iaHb/ngrok-stable-linux-amd64.zip
unzip ngrok-stable-linux-amd64.zip
chmod +x ngrok

# Run your bot
npm run dev &

# In another terminal, expose with ngrok
./ngrok http 3978
```

## Benefits:
- ✅ No local installation required
- ✅ Always available from any browser
- ✅ Pre-configured development environment
- ✅ Free with Azure account

## Limitations:
- Session times out after 20 minutes of inactivity
- Files are deleted when session ends (use persistent storage)
- Limited to cloud shell capabilities 