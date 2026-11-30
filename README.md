# Birthday Scrapbook (password-locked)

A handmade-looking birthday website for one special person, delivered as **one HTML file**. The whole page, photos and song are **encrypted** (AES-256-GCM) behind a secret phrase you choose, so only the person who knows it can see anything.

- **Memories:** polaroid scrapbook with tap-to-read stories
- **The Reasons:** flip cards ("why I love this about you")
- **Case File:** a second vault locked by a riddle, with confessions and up to two voice recordings
- Optional quiet background song with a mute button
- Works in a normal phone or desktop browser. No server.

## Quick start

You need [Node.js](https://nodejs.org) 18 or newer.

1. Put your photos in `src/images/` (`memory-1.jpg`, `reason-1.jpg`, ...). Optional voice recordings go in `src/audio/`.
2. Open `src/index.src.html` and edit the lists near the bottom: `memories`, `reasons`, `vaultConfig` (riddle, answers, hints) and `confessions`. Change the headings and hero text near the top too.
3. Build, choosing your secret phrase:

```bash
GATE_PASS="your secret phrase" SONG=path/to/song.mp3 npm run build
```

   Leave out `SONG=...` for no music. The result is `dist/index.html`.
4. Send `dist/index.html` to them (as a document or file), or host it anywhere. Tell them the phrase separately.

The phrase is not case-sensitive. Pick a long one: a short or guessable phrase can be cracked if someone gets the file.

## Privacy

- Your photos, audio and `dist/` are in `.gitignore`. **Do not commit real photos or personal text** to a public repo. Keep your edited copy private, or work in a private fork.
- Everything is decrypted in the browser. Nothing is uploaded anywhere.
- The riddle answers in the vault are only a playful second lock. The outer passphrase is the real protection.

## Notes

- The page loads Tailwind and Google Fonts from the internet, so the viewer needs a connection the first time.
- If they open it from inside WhatsApp or Gmail and it looks broken, ask them to open it in Chrome or Safari.
- iPhones ignore the background song's volume setting.

MIT licensed.
