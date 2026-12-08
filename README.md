# NDTV NRCS — Reporter & Newsroom Workflow Dashboard

Interactive single-page application built with **React**, **Tailwind CSS**, **Lucide Icons**, and **Recharts**, styled in NDTV’s brand identity (`#E31E24` Crimson Red, `#121212` Dark Charcoal, `#FFFFFF` Surface White, `#F5F6F8` Neutral Canvas).

## Implemented Modules

1. **Role-Switcher Top Bar**: Toggle between **Reporter** (`Aarav Sharma`), **Editorial Head** (`Meera Deshmukh`), and **Desk Editor** (`Rohan Verma`) views with a live IST broadcast clock.
2. **Master Pitch & Platform Sub-ID Hierarchy**:
   - Auto-generates sequential Master Pitch IDs (`NDTV-1045`, etc.) on submission.
   - Auto-generates linked platform Sub-IDs (`NDTV-XXXX-WEB`, `NDTV-XXXX-TV`, `NDTV-XXXX-SOC`) upon Editorial Head approval.
3. **Editorial Gatekeeping Queue**: One-click **Approve**, **Request Revision** (enforces a mandatory editorial note), and **Reject** actions.
4. **Granular Traffic-Light Statuses**:
   - **Red**: Pending Editorial Approval, Needs Revision, or Rejected.
   - **Yellow**: Editorial Approved / In Production with per-platform progress pills (`WEB`, `TV`, `SOC`).
   - **Green**: Reporter assets filed and all assigned desk links published. Reporters can push timestamped **Breaking Updates** to Green stories without resetting their Green status.
5. **Contextual Desk Chat (Slide-Over Drawer)**: Clicking any Master Pitch ID opens a slide-over drawer with isolated tabs and format spec banners for **Web Team**, **TV Team**, and **Social Media Team**.
6. **Media & Script Vault**: Built-in teleprompter/web script editor (word count + 130 WPM read-time estimate) and drag-and-drop upload zones enforcing `.jpg`/`.png` images, `.txt`/`.docx` scripts, and `.mp4`/`.mov` video with strict 3-minute (180s) duration validation and progress bar.
7. **Link Drop & Live Analytics Engine**: Desk editors drop published `ndtv.com`, `youtube.com`, and `instagram.com` URLs into Sub-ID slots. Simulated real-time telemetry powers Recharts visualizations and a filterable Reporter Performance Leaderboard.

## Running Locally

```bash
npm install
npm run dev
```
