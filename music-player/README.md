# Little Player Studio ♪

A home-made music player widget for Notion, and the studio for making as many players as you like.

- `index.html`: **the studio**. Add songs, pick a layout and colours, then copy the Notion link.
- `player.html`: **the player** that Notion shows. The whole playlist and style live inside its link.
- `shared.js`: code both pages use.
- `audio/`: optional place for your own audio files.

## Songs

- **YouTube links** play the full song. The video shows in the cover spot, since YouTube requires its player to stay visible.
  Some official music videos block playing outside YouTube; a lyric video or the "Artist - Topic" upload usually works.
- **Audio file links** (.mp3, .m4a, .ogg, .wav) from this repo's `audio/` folder, Dropbox, Google Drive, or any public URL.

## One-time setup: put it online (GitHub Pages)

Notion can only embed pages that are on the internet.

1. Merge this branch into `main`.
2. On GitHub, open the repo → **Settings** → **Pages**.
3. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and click **Save**.
4. After a minute or two the studio is at
   **https://vikalau8.github.io/notion-widgets/music-player/**

## Making a player

1. Open the studio link above (bookmark it!).
2. **Songs**: add YouTube or audio links. Use *Add many links* to paste a whole list.
3. **Layout** / **Style** / **Settings**: make it yours. The preview updates as you go.
4. Click **Copy Notion link**.
5. In Notion type `/embed`, paste the link, click **Embed link**, and resize the block.

To change a player later, edit it in the studio, copy the new link, and use the embed's **•••** menu → **Replace** in Notion.
Players are saved in your browser. *Settings → Download backup* keeps a copy safe.
