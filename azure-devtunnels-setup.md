# Using Azure DevTunnels

## What is Azure DevTunnels?
- Microsoft's built-in tunneling service
- No additional software installation required
- Integrated with Azure services
- Available through Azure CLI (web-based)

## Setup through Azure Cloud Shell:
1. Go to https://shell.azure.com
2. Run these commands:

```bash
# Install DevTunnels (if not already available)
az extension add --name dev-spaces

# Create a tunnel
az devtunnels create --name gratitude-bot-tunnel

# Start forwarding (after starting your bot)
az devtunnels port create --port 3978 --protocol http

# Get public URL
az devtunnels show
```

## Benefits:
- ✅ Native Microsoft solution
- ✅ Integrated with Azure services
- ✅ No third-party dependencies
- ✅ Enterprise security compliance

## Note:
DevTunnels may not be available in all Azure regions yet. Check availability in your region. 