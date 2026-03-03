# Connect this project to your GitHub repository
# 1. Create a new empty repository on github.com first
# 2. Replace YOUR_USERNAME and YOUR_REPO_NAME below with your GitHub username and repo name
# 3. Run this script: .\connect-github.ps1

$repoUrl = Read-Host "Enter your GitHub repo URL (e.g. https://github.com/username/Beatmaker.git)"

if ([string]::IsNullOrWhiteSpace($repoUrl)) {
    Write-Host "No URL provided. Exiting." -ForegroundColor Red
    exit 1
}

git remote add origin $repoUrl
git push -u origin main

Write-Host "`nDone! Your project is now on GitHub." -ForegroundColor Green
