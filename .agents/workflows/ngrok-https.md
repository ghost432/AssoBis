---
description: How to enable HTTPS on localhost using ngrok for Stripe testing
---

# Enabling HTTPS on Localhost with ngrok

Follow these steps to generate a secure HTTPS tunnel so you can test Stripe production mode or webhooks on your local machine.

## 1. Install ngrok

Open your terminal and run:
```bash
sudo snap install ngrok
```
*Note: If you don't use snap, download it from [ngrok.com](https://dashboard.ngrok.com/get-started/setup/linux).*

## 2. Connect your account

Sign up for a free account at [ngrok.com](https://ngrok.com/) and get your **AuthToken**.
Then run:
```bash
ngrok config add-authtoken <VOTRE_TOKEN>
```

## 3. Start the tunnels

You need to expose both the frontend (3000) and the backend (5000). 
Open two separate terminal tabs:

**Tab 1 (Frontend):**
```bash
ngrok http 3000
```

**Tab 2 (Backend):**
```bash
ngrok http 5000
```

## 4. Update your .env labels

Once ngrok is running, it will provide you with URLs like `https://xxxx-xxxx.ngrok-free.app`.
Update your `/home/thierry-ninja/Desktop/AssoBis/.env` with these new URLs:

```dotenv
# Backend (for the frontend to call)
NEXT_PUBLIC_API_URL=https://votre-url-backend.ngrok-free.app

# Frontend (for Stripe redirects)
NEXT_PUBLIC_APP_URL=https://votre-url-frontend.ngrok-free.app
```

## 5. Restart your apps

Restart both `npm run dev` (frontend and backend) to apply the new environment variables.

Now you can access your site via the `ngrok` HTTPS URL and test Stripe live mode!
