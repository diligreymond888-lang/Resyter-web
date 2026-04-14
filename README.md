# Reyster Website

A cute, shareable profile card builder — edit your card, save to cloud, share a link.

## ✨ Features
- Edit profile: name, handle, bio, photos (2×2 grid), audio player, tags
- Save to Netlify Blobs → get a shareable `/p/XXXXXXXXXXXXXXXX` link
- Viewer mode: read-only, clean view for anyone opening your link
- Works on mobile & desktop
- Legacy hash-based share links still supported

## 🚀 Deploy to Netlify

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### 2. Connect to Netlify
1. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from Git**
2. Pick your GitHub repo
3. Build settings:
   - **Build command:** *(leave blank)*
   - **Publish directory:** `.`
4. Click **Deploy**

### 3. Enable Netlify Blobs
Netlify Blobs is automatically available on all Netlify plans — no extra setup needed. It activates when the function first runs.

### 4. Done!
Visit your site URL. Click **💾 save & share** to get your shareable link.

## 📁 File Structure
```
├── index.html                  ← Main app (edit + viewer)
├── netlify.toml                ← Netlify config & redirects
├── package.json                ← Node dependencies
├── netlify/
│   └── functions/
│       └── profile.js          ← Serverless API (save/load profiles)
└── .gitignore
```

## 🔧 Local Development
```bash
npm install
npx netlify dev
```
Then open http://localhost:8888

## 📝 Notes
- Images are compressed & stored as base64 in the profile blob
- Audio files up to 5MB can be uploaded (stored as base64) or linked via URL
- Profile data limit: ~4MB per profile
- Profile IDs are 16-char alphanumeric, randomly generated
