# DrumKit Beatmaker

A drum machine web app built from the [Figma DrumKit design](https://www.figma.com/design/sTReOG0gCLbDUX6ej3NrBf/DrumKit).

## Features

- **6 drum pads** in 3 categories: Kick + Snare, Toms, Hats
- **Synthesized sounds** via Web Audio API (no external audio files)
- **Waveform visualizer** that reacts to pad hits
- **Keyboard shortcuts**: A, S, D, F, G, H map to the pads
- **Touch and click** support for mobile and desktop

## Usage

1. Open `index.html` in a modern browser (Chrome, Firefox, Safari, Edge)
2. Click or tap pads to play sounds
3. Use A/S/D/F/G/H keys for quick playback

## Tech Stack

- Vanilla HTML, CSS, JavaScript
- Web Audio API for sound synthesis
- Inter font from Google Fonts

## Pushing to GitHub

1. Create a new empty repository on [github.com](https://github.com/new)
2. Run the connection script and enter your repo URL when prompted:

   ```powershell
   .\connect-github.ps1
   ```

3. Or manually:

   ```powershell
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

**Note:** Update your Git identity before pushing:

```powershell
git config --global user.email "your@email.com"
git config --global user.name "Your Name"
```
