#!/bin/bash

echo "🔨 Building project..."
npm run build

echo "🚀 Uploading dist folder to server..."
scp -r dist doctor:/home/ubuntu

echo "📦 Deploying on server..."

ssh doctor << 'EOF'

sudo systemctl start nginx

sudo rm -rf /var/www/html/*
sudo cp -r /home/ubuntu/dist/* /var/www/html/
sudo chown -R www-data:www-data /var/www/html

sudo systemctl restart nginx

rm -rf /home/ubuntu/dist

EOF

echo "✅ Deployment Complete!"