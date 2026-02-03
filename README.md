# ⚔️ ARCHON - Battle of Light and Dark

**Enhanced Edition** — A faithful recreation of the classic 1983 Archon with authentic mechanics.

![Archon](https://img.shields.io/badge/Classic-1983-gold)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![Multiplayer](https://img.shields.io/badge/Mode-Multiplayer%20%2B%20AI-blue)

## 🎮 Play

```bash
npm install
npm start
```

Open http://localhost:3000 in your browser.

## 🎯 Features

### Authentic 1983 Mechanics
- **9×9 Board** with 5 Power Points
- **Luminosity Cycle** — Board squares oscillate light↔dark over turns
- **18 Pieces per side** with unique stats
- **Real-time combat** in an arena with projectiles
- **Flying vs Ground movement** — Flying pieces move freely, ground pieces move straight
- **Teleport** — Wizard/Sorceress can teleport anywhere

### Pieces

| Light Side | Dark Side | Special |
|------------|-----------|---------|
| 🧙 Wizard | 🧙‍♀️ Sorceress | Teleport, Leader |
| 🌪️ Djinni | 🐉 Dragon | Flying, Powerful |
| 🔥 Phoenix | 👁️ Shapeshifter | Flying, Shapeshifter copies enemy |
| 🦄 Unicorn ×2 | 🐍 Basilisk ×2 | Ranged |
| 🗿 Golem ×2 | 👹 Troll ×2 | Slow, High HP |
| ⚔️ Valkyrie ×2 | 👻 Banshee ×2 | Flying |
| 🏹 Archer ×2 | 🦁 Manticore ×2 | Fast ranged |
| 🐴 Knight ×7 | 👺 Goblin ×7 | Melee swarm |

### Combat System
- Each piece has: **Life** (HP), **Speed** (movement), **Force** (damage), **Interval** (attack cooldown), **Range**
- Square luminosity affects starting HP in combat
- Melee weapons (sword/club) require close range
- Ranged weapons fire projectiles with different speeds

### Win Conditions
1. **Occupy all 5 Power Points** simultaneously
2. **Eliminate all enemy pieces**
3. **Slay the enemy leader** (Wizard or Sorceress)

### Game Modes
- 🤖 **Play vs AI** — Single player against computer opponent
- 👥 **Multiplayer** — Create/join games with room codes

## 🎮 Controls

### Board Phase
- **Click** a piece to select it
- **Click** a valid square to move
- Move onto an enemy to initiate combat

### Combat Phase
- **WASD / Arrow Keys** — Move your fighter
- **SPACE** — Attack

## 🌟 Power Points

Power Points (marked with gold borders) are key to victory:
- **Center (E5)** — Neutral, highly contested
- **West (A5)** — Always light-favored
- **East (I5)** — Always dark-favored  
- **North (E1)** and **South (E9)** — Neutral

Pieces on Power Points:
- Heal 1 HP per turn
- Cannot be targeted by spells (in full implementation)

## 🌓 Luminosity Cycle

The board's color shifts over a 14-phase cycle:
- Phases 0-6: Light rising (light squares brighten, dark squares dim)
- Phases 7-13: Dark rising (dark squares brighten, light squares dim)

Combat advantage:
- Fighting on a light square gives Light pieces +2 HP
- Fighting on a dark square gives Dark pieces +2 HP

## 🛠 Tech Stack

- **Server:** Node.js + WebSocket
- **Client:** Vanilla HTML5 Canvas
- **No frameworks** — Pure JavaScript for minimal footprint

## 📜 Credits

Original Archon designed by **Jon Freeman** and **Anne Westfall**, published by **Free Fall Associates** (1983).

This is a fan recreation for educational purposes.
