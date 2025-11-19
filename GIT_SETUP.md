# Git Setup Instructions for PUZZLEDLE

## After Installing Git, run these commands:

```bash
# Navigate to project directory
cd c:\Users\vargh\puzzdle

# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: PUZZLEDLE cipher puzzle game"

# (Optional) Add remote repository (replace with your GitHub/GitLab URL)
git remote add origin https://github.com/YOUR_USERNAME/puzzledle.git

# (Optional) Push to remote
git branch -M main
git push -u origin main
```

## Current Project Files:
- `app/page.js` - Main puzzle game component
- `app/data.json` - Puzzle data (currently not used, but kept for reference)

## Project Features:
- Generative cipher puzzles (Caesar, Atbash, Keyword, Rail Fence)
- Infinite tries
- Show Answer option
- Show Tip option
- Dark GTA 6-style theme
- Hand-solvable ciphers

