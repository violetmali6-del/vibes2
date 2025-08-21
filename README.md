# Vibe-Zone 🎧

Vibe-Zone is a community-powered web application where users can rate and review their neighborhoods based on key quality-of-life factors such as **safety**, **cleanliness**, **transportation**, and **social life**. The platform helps people get a better sense of what it’s like to live in different areas from real user experiences.

## 🚀 Features

- 🎵 Explore vibe-based zones
- 🌟 Smooth, responsive UI
- 🎨 Dynamic visual feedback
- 🔍 Search and filter experiences
- 📱 Fully responsive across devices

## 🛠 Tech Stack

- **Framework:** Vue 3
- **Styling:** Tailwind CSS
- **Build Tool:** Vite
- **Optional:** Firebase or other APIs (if used)

## 🧑‍💻 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (v20+ recommended)
- npm or yarn
- Git

### Installation

```bash
git clone https://github.com/AvaCode69/vibe-zone.git
cd vibe-zone
npm install
```

## 🗺 Progressive Zoom Aggregation (Firebase + Mapbox)

This repo includes an example implementation of multi-level aggregation for map ratings.

- Low zoom (0–8): show country/city averages from `tile_aggregates`
- Mid zoom (9–15): show district/neighborhood averages from `tile_aggregates`
- High zoom (16–20): show individual ratings from `ratings`

### Data model

- `ratings/{id}`: `{ lat:number, lng:number, emojiRating:number, createdAt }`
- `tile_aggregates/{z_x_y}`: `{ z,x,y,count,sum,avg,bbox,updatedAt }`

### Frontend (static demo)

Files live in `web/`:
- `index.html`, `main.js`, `styles.css`

Steps:
1) Serve `web/` statically (e.g. `npx serve web`)
2) Enter your Mapbox token and Firebase config in the controls
3) Zoom the map to see progressive aggregation behavior

### Firebase Cloud Functions

Located in `functions/`, includes triggers to maintain aggregates and a backfill endpoint.

Commands:

```bash
cd functions
npm i
npm run build
# deploy functions (requires firebase-tools)
npm run deploy
```

You can rebuild aggregates with the HTTP function `rebuildTileAggregates` (deploy first).