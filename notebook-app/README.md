# Notebook App

A clean, minimal personal notes web application — no backend, no dependencies, runs entirely in the browser.

## Features

- Create, edit, and delete notes
- Tag notes and filter by tag
- Full-text search across title, body, and tags
- Markdown-style formatting toolbar (bold, italic, lists, headings, etc.)
- Copy note to clipboard or download as `.txt`
- Auto-saves to `localStorage` — notes persist across page reloads
- Light and dark mode (follows system preference)
- Keyboard shortcut: `Ctrl/Cmd + N` to create a new note
- Fully responsive (mobile-friendly)
- Accessible (keyboard navigation, ARIA labels, focus rings)

## File structure

```
notebook-app/
├── index.html        ← App shell & layout
├── css/
│   └── style.css     ← All styles (light/dark, responsive)
├── js/
│   └── app.js        ← All logic (state, render, localStorage)
├── README.md
└── .gitignore
```

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository:

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

2. Go to your repository on GitHub → **Settings** → **Pages**
3. Under **Source**, select `main` branch and `/ (root)` folder
4. Click **Save** — your app will be live at:

```
https://YOUR_USERNAME.github.io/YOUR_REPO/
```

## Local development

Just open `index.html` in any browser — no server or build step needed.

```bash
# Optional: serve with Python
python3 -m http.server 8080
# Then open http://localhost:8080
```

## Customisation

- Edit `css/style.css` to change colours, fonts, or spacing
- Edit `js/app.js` to change default notes or add features
- The accent colour is `--accent: #5c6bc0` — change it in `:root` inside `style.css`
