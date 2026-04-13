# Birthday Card Maker

A simple web app to create a styled birthday card preview and share it with a link.

## What it does

- lets a user enter sender name, recipient name, relationship, and a theme
- generates a random birthday wish every time
- renders a styled HTML card preview
- creates a shareable preview URL that expires after 10 days
- includes regenerate buttons for same or different prompt styles

## Files

- `index.html` — homepage for creating the card and generating the share link
- `preview.html` — shareable preview page for the card
- `styles.css` — page styling and theme card styles
- `script.js` — logic for generating card text, creating the share link, and preview rendering

## How to use

1. Open `index.html` in your browser.
2. Enter your name, the recipient's name, choose the relationship and theme.
3. Click `Generate preview`.
4. Copy the generated link and share it.

## API notes

- The app includes optional Hugging Face AI text generation support.
- If you want AI-generated card text, add your Hugging Face API key to `script.js` in the `HUGGING_FACE_API_KEY` constant.
- Without an API key, the app uses local birthday templates and still works.

## Deployment

This is a static website, so it can be deployed to any static host:

- GitHub Pages
- Netlify
- Vercel
- Any file server or hosting provider
