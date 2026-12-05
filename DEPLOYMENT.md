# AWS EC2 + PM2 + Nginx + GitHub Actions CI/CD Deployment Guide

This guide walks through deploying **Doctor Web (Dupleix Diagnostics)** from scratch on an **AWS EC2 (Ubuntu 24.04 LTS)** instance with **PM2**, **Nginx**, **Let's Encrypt SSL**, and **automated GitHub Actions CI/CD** on every push to `main`.

---

## 1. Create an AWS EC2 Instance

1. Sign in to the **AWS Management Console** → open **EC2** → click **Launch instance**.
2. **Name**: `doctor-web-prod`
3. **AMI**: **Ubuntu Server 24.04 LTS (HVM)**, 64-bit (x86).
4. **Instance type**: `t3.small` (2 vCPU, 2 GB RAM) recommended for Node.js + MongoDB/Nginx (`t2.micro` works if MongoDB is hosted on MongoDB Atlas).
5. **Key pair**: Click **Create new key pair** → RSA → `.pem` format → download and save safely (e.g. `doctor-web-key.pem`).
6. **Network settings (Security Group)** — Allow:
   - **SSH (22)** from `My IP` (note: for GitHub Actions CI/CD, either allow SSH from `0.0.0.0/0` temporarily or use AWS Systems Manager / self-hosted runner).
   - **HTTP (80)** from `Anywhere (0.0.0.0/0)`
   - **HTTPS (443)** from `Anywhere (0.0.0.0/0)`
7. **Storage**: `20 GB gp3` (recommended for OS, logs, and `/uploads` files).
8. Click **Launch instance** and note your **Public IPv4 address**.

---

## 2. Connect to EC2 & Install Dependencies

From your local terminal:

```bash
chmod 400 doctor-web-key.pem
ssh -i doctor-web-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

Update packages and install **Node.js 22 LTS**, **PM2**, **Nginx**, and **Git**:

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx git

sudo npm install -g pm2
```

Verify versions:

```bash
node -v
npm -v
pm2 -v
nginx -v
```

---

## 3. Clone Project & Configure Environment

Create `/var/www/doctor-web` owned by `ubuntu` so PM2 and CI/CD can write without `sudo`:

```bash
sudo mkdir -p /var/www/doctor-web
sudo chown -R ubuntu:ubuntu /var/www/doctor-web
git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git /var/www/doctor-web
```

### Backend Environment (`backend/.env`)

```bash
cd /var/www/doctor-web/backend
cp .env.example .env
nano .env
```

Fill in your production values:
- `PORT=5000`
- `NODE_ENV=production`
- `CORS_ORIGIN=https://yourdomain.com` (or `http://YOUR_EC2_PUBLIC_IP` before adding a domain)
- `MONGODB_URI=...` (MongoDB Atlas URI or local MongoDB)
- `JWT_SECRET=...` (long random string)
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_NUMBER`, `TWILIO_STATUS_CALLBACK_URL`

Install backend dependencies and start with PM2:

```bash
npm ci --omit=dev
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

Run the `sudo env PATH=...` command printed by `pm2 startup` so PM2 auto-starts on server reboot.

### Initial Frontend Build

```bash
cd /var/www/doctor-web/frontend
echo "VITE_API_URL=https://yourdomain.com" > .env
npm ci
npm run build
```

*(If testing without a domain yet, use `VITE_API_URL=http://YOUR_EC2_PUBLIC_IP`.)*

---

## 4. Configure Nginx Reverse Proxy

Create `/etc/nginx/sites-available/doctor-web`:

```bash
sudo nano /etc/nginx/sites-available/doctor-web
```

Paste:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    client_max_body_size 20M;

    # Serve React/Vite build
    root /var/www/doctor-web/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests to Express backend
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Proxy uploaded images/reports from Express /uploads
    location /uploads/ {
        proxy_pass http://127.0.0.1:5000/uploads/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site and restart Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/doctor-web /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

---

## 5. Enable HTTPS with Let's Encrypt (Domain Required)

Once your domain's DNS **A record** points to `YOUR_EC2_PUBLIC_IP`:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Certbot automatically configures SSL and auto-renewal.

---

## 6. Automated CI/CD with GitHub Actions

This repository includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which automatically:
1. Runs backend tests (`node --test tests/api.test.js`).
2. Builds `frontend/dist` on GitHub runners (so EC2 RAM isn't overloaded by Vite builds).
3. Uploads `frontend/dist` to EC2 via `rsync`.
4. SSHs into EC2, pulls `origin/main`, installs backend production dependencies, and reloads PM2 (`pm2 reload ecosystem.config.cjs --update-env`).

### Add GitHub Repository Secrets

Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:

| Secret Name | Value |
|---|---|
| `EC2_HOST` | Your EC2 public IP or domain (e.g. `13.234.xx.xx`) |
| `EC2_USER` | `ubuntu` |
| `EC2_SSH_KEY` | Full contents of your `doctor-web-key.pem` private key |
| `VITE_API_URL` | Your public site URL (e.g. `https://yourdomain.com`) |

Now, every `git push origin main` will automatically test, build, and deploy your live website without manual SSH!
