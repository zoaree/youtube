@echo off
title Morukatu - Turkish Couples Movie Platform - Windows Deployment
color 0B

echo.
echo    ################################################
echo    #                                              #
echo    #         🎬 MORUKATU DEPLOYMENT 🎬           #
echo    #        Turkish Couples Movie Platform        #
echo    #              Port: 4423                      #
echo    #                                              #
echo    ################################################
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    echo 📥 Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js found: 
node --version

REM Check if npm is available
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not available. Please reinstall Node.js.
    pause
    exit /b 1
)

echo ✅ npm found: 
npm --version

REM Install PM2 globally if not exists
pm2 --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 📦 Installing PM2 globally...
    npm install -g pm2
    if %errorlevel% neq 0 (
        echo ❌ Failed to install PM2. Please run as administrator.
        pause
        exit /b 1
    )
) else (
    echo ✅ PM2 already installed
)

REM Create environment file
echo.
echo 🔧 Creating environment configuration...
(
echo # Morukatu Environment Configuration
echo NODE_ENV=production
echo PORT=4423
echo HOST=0.0.0.0
echo.
echo # Database Configuration ^(Optional^)
echo # DATABASE_URL=postgresql://username:password@localhost:5432/morukatu
echo # REDIS_URL=redis://localhost:6379
echo.
echo # Firebase Configuration ^(Optional^)
echo # FIREBASE_ADMIN_SDK_CONFIG=your_firebase_config_here
echo # FIREBASE_DATABASE_URL=your_firebase_db_url_here
echo.
echo # YouTube API ^(Optional^)
echo # YOUTUBE_API_KEY=your_youtube_api_key_here
echo.
echo # VBrowser Configuration
echo VBROWSER_SESSION_SECONDS=10800
echo VBROWSER_SESSION_SECONDS_LARGE=86400
echo DOCKER_VM_HOST=localhost
echo.
echo # Room Configuration
echo ROOM_CAPACITY=0
echo ROOM_CAPACITY_SUB=0
echo FREE_ROOM_LIMIT=1
echo SUBSCRIBER_ROOM_LIMIT=20
echo.
echo # Server Configuration
echo BUILD_DIRECTORY=build
echo VMWORKER_PORT=3100
echo VM_ASSIGNMENT_TIMEOUT=75
echo.
echo # Security
echo STATS_KEY=morukatu_stats_2024
echo VBROWSER_ADMIN_KEY=morukatu_admin_2024
) > .env

echo ✅ Environment file created

REM Install dependencies
echo.
echo 📦 Installing dependencies...
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies.
    pause
    exit /b 1
)

REM Install tsx globally for TypeScript execution
echo.
echo 📦 Installing TypeScript execution support...
npm install -g tsx
if %errorlevel% neq 0 (
    echo ⚠️  Warning: Could not install tsx globally. You may need to run as administrator.
)

REM Build the project
echo.
echo 🔨 Building project...
npm run build
if %errorlevel% neq 0 (
    echo ❌ Build failed. Please check the error messages above.
    pause
    exit /b 1
)

REM Create PM2 ecosystem config
echo.
echo ⚙️  Creating PM2 ecosystem configuration...
(
echo module.exports = {
echo   apps: [
echo     {
echo       name: 'morukatu-server',
echo       script: './server/server.ts',
echo       interpreter: 'node',
echo       interpreter_args: '--loader tsx',
echo       instances: 1,
echo       exec_mode: 'cluster',
echo       env: {
echo         NODE_ENV: 'development',
echo         PORT: 4423,
echo       },
echo       env_production: {
echo         NODE_ENV: 'production',
echo         PORT: 4423,
echo       },
echo       log_file: './logs/combined.log',
echo       out_file: './logs/out.log',
echo       error_file: './logs/error.log',
echo       time: true,
echo       max_memory_restart: '1G',
echo       restart_delay: 3000,
echo       watch: false,
echo       ignore_watch: ['node_modules', 'logs', '.git'],
echo     }
echo   ]
echo };
) > ecosystem.config.js

REM Create logs directory
if not exist "logs" mkdir logs

REM Create management batch files
echo.
echo 📝 Creating management scripts...

REM Start script
(
echo @echo off
echo title Morukatu - Start
echo echo 🚀 Starting Morukatu...
echo pm2 start ecosystem.config.js --env production
echo timeout /t 3 >nul
echo pm2 status
echo echo.
echo echo ✅ Morukatu started on port 4423
echo echo 🌐 Access: http://localhost:4423
echo pause
) > start-morukatu.bat

REM Stop script
(
echo @echo off
echo title Morukatu - Stop
echo echo 🛑 Stopping Morukatu...
echo pm2 stop ecosystem.config.js
echo pm2 status
echo echo ✅ Morukatu stopped
echo pause
) > stop-morukatu.bat

REM Restart script
(
echo @echo off
echo title Morukatu - Restart
echo echo 🔄 Restarting Morukatu...
echo pm2 restart ecosystem.config.js --env production
echo timeout /t 3 >nul
echo pm2 status
echo echo ✅ Morukatu restarted
echo pause
) > restart-morukatu.bat

REM Status script
(
echo @echo off
echo title Morukatu - Status
echo echo 📊 Morukatu Status:
echo echo ===================
echo pm2 status
echo echo.
echo echo 📝 Logs ^(last 20 lines^):
echo pm2 logs morukatu-server --lines 20
echo pause
) > status-morukatu.bat

REM Monitor script
(
echo @echo off
echo title Morukatu - Monitor
echo echo 📊 Starting PM2 Monitor...
echo echo Press Ctrl+C to exit monitor
echo pm2 monit
) > monitor-morukatu.bat

REM Logs script
(
echo @echo off
echo title Morukatu - Logs
echo echo 📝 Morukatu Logs ^(Press Ctrl+C to stop^):
echo pm2 logs morukatu-server --follow
) > logs-morukatu.bat

echo ✅ Management scripts created

REM Start the application
echo.
echo 🚀 Starting Morukatu...
pm2 start ecosystem.config.js --env production

REM Wait a moment
timeout /t 5 >nul

echo.
echo    ################################################
echo    #                                              #
echo    #     🎉 DEPLOYMENT COMPLETED! 🎉            #
echo    #                                              #
echo    ################################################
echo.

echo 📋 Deployment Summary:
echo =====================
echo • Project: Morukatu - Turkish Couples Movie Platform
echo • Port: 4423  
echo • Environment: Production
echo • PM2 Process: morukatu-server
echo.

echo 🌐 Access Information:
echo =====================
echo • Local: http://localhost:4423
echo • Network: http://YOUR_LOCAL_IP:4423
echo.

echo 🔧 Management Files:
echo ===================
echo • start-morukatu.bat    - Start the application
echo • stop-morukatu.bat     - Stop the application  
echo • restart-morukatu.bat  - Restart the application
echo • status-morukatu.bat   - Check application status
echo • monitor-morukatu.bat  - Open PM2 monitor
echo • logs-morukatu.bat     - View live logs
echo.

echo 📊 Current Status:
echo =================
pm2 status

echo.
echo ⚠️  Important Notes:
echo ===================
echo 1. Make sure Windows Firewall allows port 4423
echo 2. Add your Firebase credentials to .env file
echo 3. Add your YouTube API key to .env file (optional)
echo 4. Install PostgreSQL and Redis for full functionality (optional)
echo.

echo 🎬 Morukatu is now running! 
echo 💜🧡 Enjoy watching movies together! 
echo.

echo Press any key to open the application in browser...
pause >nul
start http://localhost:4423

echo.
echo Deployment completed successfully! 🎉
pause
