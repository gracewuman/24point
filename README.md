# 24 Point Master

A fast-paced card game built with React, Tailwind CSS, and Motion.

## Features
- ♠️ Standard 52-card deck logic
- 🤖 Built-in AI rival that solves puzzles in real-time
- ⏱️ Performance tracking and history
- 📱 Fully responsive design

## Deployment to Vercel

To deploy this project to Vercel, follow these steps:

### 1. Push to GitHub
1. Create a new repository on GitHub.
2. Initialize git in your local project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```
3. Link to your GitHub repo and push:
   ```bash
   git remote add origin <your-github-repo-url>
   git branch -M main
   git push -u origin main
   ```

### 2. Connect to Vercel
1. Go to [Vercel](https://vercel.com) and log in.
2. Click **"Add New"** > **"Project"**.
3. Import your GitHub repository.
4. Vercel should automatically detect the **Vite** framework.
5. (Optional) If you plan to use Gemini API features later, add `GEMINI_API_KEY` in the **Environment Variables** section.
6. Click **"Deploy"**.

## Local Development
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```
The output will be in the `dist` folder.
