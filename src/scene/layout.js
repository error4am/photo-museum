export const LAYOUT = {
  rooms: [
    {
      id: 'entrance',
      x: 0, z: 14, w: 16, d: 12,
      height: 4.5,
      wallColor: 0xF2E8DC, // Warm Ivory
      floorType: 'wood',
      doors: [ { side: 'north', offset: 0, width: 4.0, height: 3.0 } ],
      lightPreset: 'bright',
      frames: [
        { wall: 'west', along: -3, y: 2.0, w: 1.2, h: 1.5 },
        { wall: 'west', along: 0, y: 2.0, w: 1.2, h: 1.5 },
        { wall: 'east', along: -3, y: 2.0, w: 1.2, h: 1.5 },
        { wall: 'east', along: 0, y: 2.0, w: 1.2, h: 1.5 }
      ]
    },
    {
      id: 'main-gallery',
      x: 0, z: 0, w: 20, d: 16,
      height: 5.0,
      wallColor: 0xF2E8DC, // Warm Ivory
      floorType: 'wood',
      doors: [
        { side: 'south', offset: 0, width: 4.0, height: 3.0 },
        { side: 'west', offset: 0, width: 3.0, height: 2.8 },
        { side: 'east', offset: 0, width: 3.0, height: 2.8 }
      ],
      lightPreset: 'gallery',
      frames: [
        { wall: 'north', along: -6, y: 2.2, w: 2.2, h: 1.6 },
        { wall: 'north', along: 0, y: 2.2, w: 2.2, h: 1.6 },
        { wall: 'north', along: 6, y: 2.2, w: 2.2, h: 1.6 },
        { wall: 'south', along: -6, y: 2.2, w: 1.4, h: 1.4 },
        { wall: 'south', along: 6, y: 2.2, w: 1.4, h: 1.4 },
        { wall: 'west', along: -5, y: 2.0, w: 1.2, h: 1.6 },
        { wall: 'west', along: 5, y: 2.0, w: 1.2, h: 1.6 },
        { wall: 'east', along: -5, y: 2.0, w: 1.2, h: 1.6 },
        { wall: 'east', along: 5, y: 2.0, w: 1.2, h: 1.6 }
      ]
    },
    {
      id: 'lounge',
      x: -18, z: 0, w: 16, d: 16,
      height: 4.5,
      wallColor: 0xD6A6AD, // Dusty Rose accent
      floorType: 'wood',
      doors: [
        { side: 'east', offset: 0, width: 3.0, height: 2.8 },
        { side: 'north', offset: 0, width: 3.0, height: 2.8 }
      ],
      lightPreset: 'intimate',
      frames: [
        { wall: 'south', along: -5, y: 2.0, w: 1.2, h: 1.5 },
        { wall: 'south', along: 5, y: 2.0, w: 1.2, h: 1.5 },
        { wall: 'east', along: -5, y: 2.0, w: 1.2, h: 1.5 },
        { wall: 'east', along: 5, y: 2.0, w: 1.2, h: 1.5 }
      ]
    },
    {
      id: 'corridor',
      x: -18, z: -16, w: 6, d: 16,
      height: 4.0,
      wallColor: 0xF2E8DC, // Warm Ivory
      floorType: 'wood',
      doors: [
        { side: 'south', offset: 0, width: 3.0, height: 2.8 },
        { side: 'west', offset: 0, width: 2.4, height: 2.8 },
        { side: 'north', offset: 0, width: 3.0, height: 2.8 }
      ],
      lightPreset: 'hallway',
      frames: [
        { wall: 'east', along: -4, y: 1.8, w: 0.9, h: 1.2 },
        { wall: 'east', along: 4, y: 1.8, w: 0.9, h: 1.2 },
        { wall: 'west', along: -4, y: 1.8, w: 0.9, h: 1.2 },
        { wall: 'west', along: 4, y: 1.8, w: 0.9, h: 1.2 }
      ]
    },
    {
      id: 'bedroom',
      x: -28, z: -16, w: 14, d: 14,
      height: 4.0,
      wallColor: 0xD6A6AD, // Dusty Rose accent
      floorType: 'wood',
      doors: [ { side: 'east', offset: 0, width: 2.4, height: 2.8 } ],
      lightPreset: 'intimate',
      frames: [
        { wall: 'west', along: -3, y: 1.8, w: 1.2, h: 1.6 },
        { wall: 'north', along: 0, y: 1.8, w: 1.4, h: 1.4 }
      ]
    },
    {
      id: 'special-room',
      x: -18, z: -32, w: 16, d: 16,
      height: 4.5,
      wallColor: 0xA7B39A, // Muted Sage
      floorType: 'wood',
      doors: [ { side: 'south', offset: 0, width: 3.0, height: 2.8 } ],
      lightPreset: 'grand',
      frames: [
        { wall: 'west', along: -3, y: 2.0, w: 1.6, h: 2.0 },
        { wall: 'west', along: 3, y: 2.0, w: 1.6, h: 2.0 },
        { wall: 'east', along: -3, y: 2.0, w: 1.6, h: 2.0 },
        { wall: 'east', along: 3, y: 2.0, w: 1.6, h: 2.0 },
        { wall: 'north', along: 0, y: 2.0, w: 2.0, h: 1.5 }
      ]
    },
    {
      id: 'portrait-gallery',
      x: 18, z: 0, w: 16, d: 16,
      height: 6.0,
      wallColor: 0xF2E8DC, // Warm Ivory
      floorType: 'wood',
      doors: [ { side: 'west', offset: 0, width: 3.0, height: 2.8 } ],
      lightPreset: 'grand',
      frames: [
        { wall: 'north', along: -4, y: 2.8, w: 2.2, h: 3.0 },
        { wall: 'north', along: 4, y: 2.8, w: 2.2, h: 3.0 },
        { wall: 'east', along: -5, y: 2.5, w: 1.8, h: 2.4 },
        { wall: 'east', along: 5, y: 2.5, w: 1.8, h: 2.4 },
        { wall: 'south', along: 0, y: 2.5, w: 3.0, h: 2.0 }
      ]
    }
  ]
};