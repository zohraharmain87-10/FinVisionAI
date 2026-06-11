# FinVision AI - AWS Setup Script
# Run this script to install python-dotenv and configure AWS

Write-Host "🚀 FinVision AI - AWS Setup" -ForegroundColor Cyan
Write-Host ""

# Install python-dotenv
Write-Host "📦 Installing python-dotenv..." -ForegroundColor Yellow
& "C:\Users\Sanjana B C\AppData\Local\Programs\Python\Python312\python.exe" -m pip install python-dotenv

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next steps:" -ForegroundColor Cyan
Write-Host "1. Open backend/.env file"
Write-Host "2. Replace AWS_ACCESS_KEY_ID with your actual AWS Access Key"
Write-Host "3. Replace AWS_SECRET_ACCESS_KEY with your actual AWS Secret Key"
Write-Host "4. Restart the backend server"
Write-Host ""
Write-Host "💡 To get AWS credentials:" -ForegroundColor Yellow
Write-Host "   Go to: https://console.aws.amazon.com/iam/home#/security_credentials"
Write-Host ""
