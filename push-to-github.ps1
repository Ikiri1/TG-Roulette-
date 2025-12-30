# PowerShell script to push files to GitHub repository
# Run this script: .\push-to-github.ps1

$repoUrl = "https://github.com/Ikiri1/TG-RL.git"
$currentDir = Get-Location

Write-Host "Checking git status..." -ForegroundColor Yellow

# Check if git is initialized
if (-not (Test-Path ".git")) {
    Write-Host "Initializing git repository..." -ForegroundColor Yellow
    git init
}

# Check if remote exists
$remoteExists = git remote | Select-String -Pattern "origin"
if (-not $remoteExists) {
    Write-Host "Adding remote repository..." -ForegroundColor Yellow
    git remote add origin $repoUrl
} else {
    Write-Host "Updating remote URL..." -ForegroundColor Yellow
    git remote set-url origin $repoUrl
}

Write-Host "Adding all files..." -ForegroundColor Yellow
git add .

Write-Host "Committing changes..." -ForegroundColor Yellow
$commitMessage = "Update files for Telegram Mini App deployment"
git commit -m $commitMessage

Write-Host "Pushing to GitHub..." -ForegroundColor Yellow
git branch -M main
git push -u origin main

Write-Host "Done! Files pushed to GitHub." -ForegroundColor Green

