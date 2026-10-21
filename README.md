# Our Little Museum — Three.js starter

A stylized, first-person photography gallery built with Three.js and Vite. No Blender, Unity, or Unreal Engine required.

## Requirements
- Node.js 20.19+ or 22.12+
- A modern desktop browser with WebGL support

## Run it

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Click **Enter the museum** and use:
- **W/A/S/D** or arrow keys — move
- **Mouse** — look around
- **Shift** — move faster
- **Esc** — release the mouse / pause
- **Add photographs** — choose images from your computer
- **Click a photo frame** while close to it — open the photo viewer

## Add your own photos
Use the **Add photographs** button in the top-right. Images fill the empty frames in order, starting with the entrance hall and working through the main gallery. The museum has 33 frames in total. Photos are loaded locally by your browser and are not uploaded to a server. Refreshing the page resets the selected photos.

## The museum

Seven connected rooms, laid out in `src/scene/layout.js`:

| Room | What it holds |
| --- | --- |
| Entrance | Reception desk, potted plant |
| Main Gallery | Nine large frames, two benches, columns |
| Lounge | Sofa, armchairs, coffee table, bookshelves, rug |
| Corridor | Pedestals with sculptures, wall sconces |
| Bedroom | Bed, lamps, wardrobe |
| Special Room | Pedestal under a glass case |
| Portrait Gallery | Tall frames, bench, columns |

Each room defines its own wall colour, floor, height, doorways, and frame positions. Editing `LAYOUT` changes the building; `src/scene/createMuseum.js` turns that description into geometry, lighting, and furniture.

## Project structure

```text
photo-museum/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.js                     # bootstrap, input, interaction loop
    ├── controls/
    │   └── FirstPersonController.js # pointer-lock movement + collision
    ├── photos/
    │   ├── PhotoManager.js          # file loading, texture lifecycle
    │   └── PhotoViewer.js           # fullscreen viewer, caption/date editing
    ├── scene/
    │   ├── layout.js                # room + frame definitions
    │   ├── createScene.js           # renderer, camera, environment map
    │   ├── createLighting.js        # global ambient + directional light
    │   ├── createMuseum.js          # walls, floors, furniture, room lights
    │   ├── createFrames.js          # frame geometry and photo slots
    │   └── proceduralTextures.js    # canvas-generated wood, rug, plaque
    ├── ui/
    │   ├── createUI.js              # welcome, HUD, viewer markup
    │   ├── MiniMap.js               # canvas minimap
    │   └── styles.css
    └── utils/
        └── disposeResources.js      # GPU resource disposal helpers
```

## Next improvements
1. Save the photo arrangement locally between visits.
2. Add a photo-placement editor and captions/dates.
3. Improve collisions so the player can't walk through the bench or walls.
4. Add ambient audio and optional background rain.
5. Cull or merge lights — the scene currently has 62 of them.
