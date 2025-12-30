# Instructions to Push Files to GitHub

## Quick Method (Using the Script)

### Option 1: PowerShell Script
1. Open PowerShell in the project directory
2. Run: `.\push-to-github.ps1`

### Option 2: Batch Script
1. Double-click `push-to-github.bat`
2. Or run it from Command Prompt

## Manual Method

If the scripts don't work, follow these steps manually:

### 1. Open Terminal/Command Prompt in the project folder
```bash
cd "\\AD-N1\User_Profiles\nolan\Desktop\TG RL"
```

### 2. Initialize Git (if not already done)
```bash
git init
```

### 3. Add Remote Repository
```bash
git remote add origin https://github.com/Ikiri1/TG-RL.git
```

If remote already exists, update it:
```bash
git remote set-url origin https://github.com/Ikiri1/TG-RL.git
```

### 4. Add All Files
```bash
git add .
```

### 5. Commit Changes
```bash
git commit -m "Update files for Telegram Mini App deployment"
```

### 6. Set Main Branch and Push
```bash
git branch -M main
git push -u origin main
```

## If You Get Authentication Errors

You may need to:
1. Use a Personal Access Token instead of password
2. Or use SSH authentication

### Using Personal Access Token:
1. Go to GitHub → Settings → Developer settings → Personal access tokens
2. Generate a new token with `repo` permissions
3. Use the token as your password when pushing

### Using SSH:
```bash
git remote set-url origin git@github.com:Ikiri1/TG-RL.git
```

## Files That Will Be Pushed

- index.html
- style.css
- script.js
- vercel.json
- package.json
- All other project files

## After Pushing

Once pushed, Vercel should automatically detect the changes and redeploy your app!

