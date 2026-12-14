# Optional local IELTS Advantage course

The tracker's public IELTS resources stay normal web links. If you also own the
downloaded **IELTS Advantage VIP 2.0** course locally, you can wire it into the app as an
optional owner-only library.

**The course is never uploaded, committed, synced, or exposed to other users.** The repo
contains only:
- the opt-in UI + local shortcut helper (`components/LocalIelts*`, `lib/local-ielts.ts`),
- the generic index generator `scripts/build_local_ielts_index.py`,
- no course media, PDFs, or lesson inventory.

## Setup (owner / anyone with the course)

1. Build the local index once (writes only inside your course folder):

   ```powershell
   python scripts/build_local_ielts_index.py --root "X:\IELTS Advantage"
   ```

   This creates:
   - `X:\IELTS Advantage\course-index.html` — searchable list of every video, PDF and
     document with **Open** and **Copy path** buttons;
   - `X:\IELTS Advantage\_playlists\* .m3u` — a master playlist plus one per module for VLC.

2. Open **Settings → IELTS → IELTS Advantage (local copy)** in the app, enable
   **Enable on this device**, and set the root if it differs.

3. Use **Bridge launcher (.bat)** once per session. It starts a loopback-only Python HTTP
   server on `127.0.0.1:8765` and opens the searchable index. Then the app's **Open** buttons
   (module folders, exact lesson files, full index) work in the browser. If you prefer not to
   run the bridge, use the **.url** shortcuts / **Copy path** buttons and open files in
   Explorer or VLC. A hosted HTTPS page cannot open `file://` paths directly.

4. IELTS task cards with a curated course lesson (22 anchor tasks across the roadmap) now
   show a compact **IELTS Advantage · local** chip in their resource row. It opens that exact
   lesson with Copy path, Open, and `.url` shortcut actions. Off by default, so other users see
   nothing.

## Notes

- `.ts` lesson files are MPEG-TS; Chrome may not play them inline. Use the `.m3u` playlist
  with VLC (or Windows' default player), or the index's “Copy path” button.
- A nested exact mirror named `IELTS Advantage` (988 files, 59 GB) exists inside this download.
  The generator skips a child folder whose name matches the root; the index covers the 990 unique
  files. You can delete the nested copy to reclaim space.
- If you move the course, update the root in Settings and rebuild the index.
- If you share this repo, leave the toggle off; the public app is unaffected.
- Course content remains © IELTS Advantage / its authors; this repository stores no course
  content.
