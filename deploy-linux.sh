#!/bin/bash

# Morukatu - Turkish Couples Movie Platform
# Linux Deployment Script with Auto-Service Setup
# Port: 4423

set -e  # Exit on any error

echo "🎬 Morukatu Deployment Script Starting..."
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Project Configuration
PROJECT_NAME="morukatu"
PORT=4423
SERVICE_NAME="morukatu-service"
USER_NAME=$(whoami)
PROJECT_DIR="/home/$USER_NAME/$PROJECT_NAME"
BACKUP_DIR="/home/$USER_NAME/morukatu-backups"

echo -e "${BLUE}📋 Configuration:${NC}"
echo "Project Name: $PROJECT_NAME"
echo "Port: $PORT"
echo "Service Name: $SERVICE_NAME"
echo "Project Directory: $PROJECT_DIR"
echo "User: $USER_NAME"
echo ""

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to install package if not exists
install_if_missing() {
    if ! command_exists "$1"; then
        echo -e "${YELLOW}📦 Installing $1...${NC}"
        sudo apt-get update
        sudo apt-get install -y "$2"
    else
        echo -e "${GREEN}✅ $1 already installed${NC}"
    fi
}

# Update system packages
echo -e "${BLUE}🔄 Updating system packages...${NC}"
sudo apt-get update
sudo apt-get upgrade -y

# Install basic dependencies
echo -e "${BLUE}📦 Installing system dependencies...${NC}"
install_if_missing "curl" "curl"
install_if_missing "wget" "wget"
install_if_missing "git" "git"
install_if_missing "build-essential" "build-essential"
install_if_missing "nginx" "nginx"

# Install Node.js 20.x
if ! command_exists "node" || [[ $(node -v | cut -d'.' -f1 | cut -d'v' -f2) -lt 18 ]]; then
    echo -e "${YELLOW}📦 Installing Node.js 20.x...${NC}"
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
else
    echo -e "${GREEN}✅ Node.js already installed ($(node -v))${NC}"
fi

# Install PM2 globally
if ! command_exists "pm2"; then
    echo -e "${YELLOW}📦 Installing PM2...${NC}"
    sudo npm install -g pm2
else
    echo -e "${GREEN}✅ PM2 already installed${NC}"
fi

# Install PostgreSQL
if ! command_exists "psql"; then
    echo -e "${YELLOW}📦 Installing PostgreSQL...${NC}"
    sudo apt-get install -y postgresql postgresql-contrib
    sudo systemctl enable postgresql
    sudo systemctl start postgresql
    
    # Create database user and database
    echo -e "${YELLOW}🔧 Setting up PostgreSQL database...${NC}"
    sudo -u postgres psql -c "CREATE USER morukatu WITH PASSWORD 'morukatu2024';"
    sudo -u postgres psql -c "CREATE DATABASE morukatu OWNER morukatu;"
    sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE morukatu TO morukatu;"
    
    echo -e "${GREEN}✅ PostgreSQL setup completed${NC}"
else
    echo -e "${GREEN}✅ PostgreSQL already installed${NC}"
fi

# Install Redis
if ! command_exists "redis-server"; then
    echo -e "${YELLOW}📦 Installing Redis...${NC}"
    sudo apt-get install -y redis-server
    sudo systemctl enable redis-server
    sudo systemctl start redis-server
    
    # Configure Redis
    sudo sed -i 's/supervised no/supervised systemd/' /etc/redis/redis.conf
    sudo systemctl restart redis-server
    
    echo -e "${GREEN}✅ Redis setup completed${NC}"
else
    echo -e "${GREEN}✅ Redis already installed${NC}"
fi

# Install Docker (for VBrowser functionality)
if ! command_exists "docker"; then
    echo -e "${YELLOW}📦 Installing Docker...${NC}"
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker $USER
    sudo systemctl enable docker
    sudo systemctl start docker
    rm get-docker.sh
    
    echo -e "${GREEN}✅ Docker setup completed${NC}"
    echo -e "${YELLOW}⚠️  Please logout and login again to apply Docker group changes${NC}"
else
    echo -e "${GREEN}✅ Docker already installed${NC}"
fi

# Create project directory
echo -e "${BLUE}📁 Setting up project directory...${NC}"
sudo mkdir -p "$PROJECT_DIR"
sudo chown -R $USER_NAME:$USER_NAME "$PROJECT_DIR"

# Create backup directory
sudo mkdir -p "$BACKUP_DIR"
sudo chown -R $USER_NAME:$USER_NAME "$BACKUP_DIR"

# Copy project files
echo -e "${BLUE}📋 Copying project files...${NC}"
if [ -d "$(pwd)" ] && [ -f "package.json" ]; then
    # We're in the project directory
    cp -r . "$PROJECT_DIR/"
else
    echo -e "${RED}❌ Please run this script from the project root directory${NC}"
    exit 1
fi

cd "$PROJECT_DIR"

# Create environment file
echo -e "${BLUE}🔧 Creating environment configuration...${NC}"
cat > .env << EOF
# Morukatu Environment Configuration
NODE_ENV=production
PORT=$PORT
HOST=0.0.0.0

# Database Configuration
DATABASE_URL=postgresql://morukatu:morukatu2024@localhost:5432/morukatu
REDIS_URL=redis://localhost:6379

# Firebase Configuration (Optional - Add your Firebase config)
# FIREBASE_ADMIN_SDK_CONFIG=your_firebase_config_here
# FIREBASE_DATABASE_URL=your_firebase_db_url_here

# YouTube API (Optional - Add your YouTube API key)
# YOUTUBE_API_KEY=your_youtube_api_key_here

# VBrowser Configuration
VBROWSER_SESSION_SECONDS=10800
VBROWSER_SESSION_SECONDS_LARGE=86400
DOCKER_VM_HOST=localhost

# Room Configuration
ROOM_CAPACITY=0
ROOM_CAPACITY_SUB=0
FREE_ROOM_LIMIT=1
SUBSCRIBER_ROOM_LIMIT=20

# Server Configuration
BUILD_DIRECTORY=build
VMWORKER_PORT=3100
VM_ASSIGNMENT_TIMEOUT=75

# Security
STATS_KEY=morukatu_stats_2024
VBROWSER_ADMIN_KEY=morukatu_admin_2024

EOF

echo -e "${GREEN}✅ Environment file created${NC}"

# Install project dependencies
echo -e "${BLUE}📦 Installing project dependencies...${NC}"
npm install

# Build the project
echo -e "${BLUE}🔨 Building project...${NC}"
npm run build

# Create systemd service file
echo -e "${BLUE}⚙️  Creating systemd service...${NC}"
sudo tee /etc/systemd/system/$SERVICE_NAME.service > /dev/null << EOF
[Unit]
Description=Morukatu - Turkish Couples Movie Platform
Documentation=https://github.com/your-repo/morukatu
After=network.target postgresql.service redis-server.service

[Service]
Environment=NODE_ENV=production
Type=forking
User=$USER_NAME
Group=$USER_NAME
WorkingDirectory=$PROJECT_DIR
ExecStart=/usr/bin/pm2 start ecosystem.config.js --env production
ExecReload=/usr/bin/pm2 restart ecosystem.config.js --env production
ExecStop=/usr/bin/pm2 stop ecosystem.config.js
PIDFile=/home/$USER_NAME/.pm2/pm2.pid
Restart=always
RestartSec=10

# Security settings
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$PROJECT_DIR
ReadWritePaths=/home/$USER_NAME/.pm2
ReadWritePaths=/tmp

[Install]
WantedBy=multi-user.target
EOF

# Create PM2 ecosystem config
echo -e "${BLUE}⚙️  Creating PM2 ecosystem config...${NC}"
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [
    {
      name: 'morukatu-server',
      script: './server/server.ts',
      interpreter: 'node',
      interpreter_args: '--loader tsx',
      instances: 1,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
        PORT: $PORT,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: $PORT,
      },
      log_file: '$PROJECT_DIR/logs/combined.log',
      out_file: '$PROJECT_DIR/logs/out.log',
      error_file: '$PROJECT_DIR/logs/error.log',
      time: true,
      max_memory_restart: '1G',
      restart_delay: 3000,
      watch: false,
      ignore_watch: ['node_modules', 'logs', '.git'],
    }
  ]
};
EOF

# Create logs directory
mkdir -p logs

# Install tsx for TypeScript execution
npm install -g tsx

# Configure Nginx reverse proxy
echo -e "${BLUE}🌐 Configuring Nginx...${NC}"
sudo tee /etc/nginx/sites-available/$PROJECT_NAME > /dev/null << EOF
server {
    listen 80;
    server_name _; # Replace with your domain

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Referrer-Policy strict-origin-when-cross-origin;

    # Gzip compression
    gzip on;
    gzip_types text/plain application/json application/javascript text/css application/xml;

    # Main application
    location / {
        proxy_pass http://localhost:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 86400;
    }

    # Socket.IO websocket support
    location /socket.io/ {
        proxy_pass http://localhost:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # Static files caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)\$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        proxy_pass http://localhost:$PORT;
    }

    # Logs
    access_log /var/log/nginx/${PROJECT_NAME}_access.log;
    error_log /var/log/nginx/${PROJECT_NAME}_error.log;
}
EOF

# Enable Nginx site
sudo ln -sf /etc/nginx/sites-available/$PROJECT_NAME /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl restart nginx

# Configure firewall
echo -e "${BLUE}🔥 Configuring firewall...${NC}"
if command_exists "ufw"; then
    sudo ufw allow 22/tcp   # SSH
    sudo ufw allow 80/tcp   # HTTP
    sudo ufw allow 443/tcp  # HTTPS
    sudo ufw --force enable
fi

# Set up PM2 startup
echo -e "${BLUE}🚀 Setting up PM2 startup...${NC}"
pm2 startup systemd -u $USER_NAME --hp /home/$USER_NAME
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER_NAME --hp /home/$USER_NAME

# Enable and start systemd service
echo -e "${BLUE}⚙️  Enabling systemd service...${NC}"
sudo systemctl daemon-reload
sudo systemctl enable $SERVICE_NAME

# Create management scripts
echo -e "${BLUE}📝 Creating management scripts...${NC}"

# Start script
cat > start-morukatu.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting Morukatu..."
sudo systemctl start morukatu-service
sleep 3
pm2 status
echo "✅ Morukatu started on port 4423"
echo "🌐 Access: http://your-server-ip"
EOF

# Stop script
cat > stop-morukatu.sh << 'EOF'
#!/bin/bash
echo "🛑 Stopping Morukatu..."
sudo systemctl stop morukatu-service
pm2 status
echo "✅ Morukatu stopped"
EOF

# Restart script
cat > restart-morukatu.sh << 'EOF'
#!/bin/bash
echo "🔄 Restarting Morukatu..."
sudo systemctl restart morukatu-service
sleep 3
pm2 status
echo "✅ Morukatu restarted"
EOF

# Status script
cat > status-morukatu.sh << 'EOF'
#!/bin/bash
echo "📊 Morukatu Status:"
echo "==================="
sudo systemctl status morukatu-service --no-pager -l
echo ""
echo "PM2 Processes:"
pm2 status
echo ""
echo "Port Status:"
sudo netstat -tlnp | grep :4423 || echo "Port 4423 not in use"
echo ""
echo "Logs (last 20 lines):"
pm2 logs morukatu-server --lines 20
EOF

# Backup script
cat > backup-morukatu.sh << 'EOF'
#!/bin/bash
BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="/home/$(whoami)/morukatu-backups/morukatu_backup_$BACKUP_DATE.tar.gz"

echo "💾 Creating backup..."
tar -czf "$BACKUP_FILE" \
    --exclude=node_modules \
    --exclude=logs \
    --exclude=.git \
    -C /home/$(whoami) morukatu

# Database backup
sudo -u postgres pg_dump morukatu > "/home/$(whoami)/morukatu-backups/morukatu_db_$BACKUP_DATE.sql"

echo "✅ Backup created: $BACKUP_FILE"
echo "✅ Database backup: /home/$(whoami)/morukatu-backups/morukatu_db_$BACKUP_DATE.sql"

# Keep only last 7 backups
find /home/$(whoami)/morukatu-backups -name "morukatu_backup_*.tar.gz" -mtime +7 -delete
find /home/$(whoami)/morukatu-backups -name "morukatu_db_*.sql" -mtime +7 -delete
EOF

# Make scripts executable
chmod +x *.sh

# Start the service
echo -e "${BLUE}🚀 Starting Morukatu service...${NC}"
sudo systemctl start $SERVICE_NAME

# Wait a moment and check status
sleep 5

echo ""
echo -e "${GREEN}🎉 DEPLOYMENT COMPLETED SUCCESSFULLY! 🎉${NC}"
echo "=============================================="
echo -e "${BLUE}📋 Deployment Summary:${NC}"
echo "• Project Name: $PROJECT_NAME"
echo "• Port: $PORT"
echo "• Service: $SERVICE_NAME"
echo "• Directory: $PROJECT_DIR"
echo "• User: $USER_NAME"
echo ""
echo -e "${BLUE}🌐 Access Information:${NC}"
echo "• Local: http://localhost:$PORT"
echo "• Network: http://$(hostname -I | awk '{print $1}'):80"
echo "• Direct: http://$(hostname -I | awk '{print $1}'):$PORT"
echo ""
echo -e "${BLUE}📊 Service Status:${NC}"
sudo systemctl status $SERVICE_NAME --no-pager -l || true
echo ""
echo -e "${BLUE}🔧 Management Commands:${NC}"
echo "• Start:   ./start-morukatu.sh"
echo "• Stop:    ./stop-morukatu.sh"
echo "• Restart: ./restart-morukatu.sh"
echo "• Status:  ./status-morukatu.sh"
echo "• Backup:  ./backup-morukatu.sh"
echo ""
echo -e "${BLUE}📝 Manual Commands:${NC}"
echo "• Service: sudo systemctl [start|stop|restart|status] $SERVICE_NAME"
echo "• PM2:     pm2 [start|stop|restart|status] ecosystem.config.js"
echo "• Logs:    pm2 logs morukatu-server"
echo "• Monitor: pm2 monit"
echo ""
echo -e "${BLUE}📁 Important Paths:${NC}"
echo "• Project: $PROJECT_DIR"
echo "• Logs: $PROJECT_DIR/logs/"
echo "• Backups: $BACKUP_DIR"
echo "• Service: /etc/systemd/system/$SERVICE_NAME.service"
echo "• Nginx: /etc/nginx/sites-available/$PROJECT_NAME"
echo ""
echo -e "${YELLOW}⚠️  Next Steps:${NC}"
echo "1. Update your domain in Nginx config: /etc/nginx/sites-available/$PROJECT_NAME"
echo "2. Add your Firebase credentials to .env file"
echo "3. Add your YouTube API key to .env file (optional)"
echo "4. Configure SSL certificate for HTTPS (recommended)"
echo ""
echo -e "${GREEN}🎬 Morukatu is now running! Enjoy watching movies together! 💜🧡${NC}"
echo ""

# Final status check
echo -e "${BLUE}🔍 Final System Check:${NC}"
echo "Port $PORT status:"
sudo netstat -tlnp | grep :$PORT || echo "❌ Service may not be running on port $PORT"

echo ""
echo "PM2 Status:"
pm2 status || echo "❌ PM2 processes not running"

echo ""
echo -e "${GREEN}Deployment script completed! 🎉${NC}"
