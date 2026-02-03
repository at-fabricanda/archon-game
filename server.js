const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = 3000;

// Simple static file server
const server = http.createServer((req, res) => {
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.join(__dirname, 'public', filePath);
  
  const ext = path.extname(filePath);
  const contentTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css'
  };
  
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentTypes[ext] || 'text/plain' });
    res.end(data);
  });
});

// WebSocket server for multiplayer
const wss = new WebSocket.Server({ server });

const rooms = new Map(); // roomCode -> { players: [ws, ws], gameState, aiEnabled }

function generateRoomCode() {
  return Math.random().toString(36).substring(2, 6).toUpperCase();
}

// Authentic Archon piece definitions
const PIECE_TEMPLATES = {
  // Light Side
  wizard:    { side: 'light', life: 15, speed: 3, flying: false, teleport: true, weapon: 'fireball', force: 10, interval: 3, range: 6, projSpeed: 5 },
  djinni:    { side: 'light', life: 15, speed: 4, flying: true, teleport: false, weapon: 'whirlwind', force: 9, interval: 2, range: 4, projSpeed: 6 },
  phoenix:   { side: 'light', life: 12, speed: 5, flying: true, teleport: false, weapon: 'explosion', force: 11, interval: 3, range: 3, projSpeed: 4 },
  unicorn:   { side: 'light', life: 13, speed: 4, flying: false, teleport: false, weapon: 'energyBolt', force: 7, interval: 2, range: 5, projSpeed: 7 },
  golem:     { side: 'light', life: 20, speed: 2, flying: false, teleport: false, weapon: 'boulder', force: 12, interval: 4, range: 4, projSpeed: 3 },
  valkyrie:  { side: 'light', life: 10, speed: 5, flying: true, teleport: false, weapon: 'magicSpear', force: 8, interval: 2, range: 5, projSpeed: 6 },
  archer:    { side: 'light', life: 8, speed: 4, flying: false, teleport: false, weapon: 'arrow', force: 5, interval: 1, range: 6, projSpeed: 8 },
  knight:    { side: 'light', life: 10, speed: 3, flying: false, teleport: false, weapon: 'sword', force: 6, interval: 1, range: 1, projSpeed: 0 },
  
  // Dark Side
  sorceress: { side: 'dark', life: 15, speed: 3, flying: false, teleport: true, weapon: 'lightning', force: 10, interval: 3, range: 6, projSpeed: 10 },
  dragon:    { side: 'dark', life: 18, speed: 4, flying: true, teleport: false, weapon: 'fireBreath', force: 11, interval: 3, range: 4, projSpeed: 5 },
  shapeshifter: { side: 'dark', life: 14, speed: 4, flying: true, teleport: false, weapon: 'copy', force: 8, interval: 2, range: 4, projSpeed: 6 },
  basilisk:  { side: 'dark', life: 13, speed: 3, flying: false, teleport: false, weapon: 'eyeBeam', force: 9, interval: 2, range: 5, projSpeed: 7 },
  troll:     { side: 'dark', life: 20, speed: 2, flying: false, teleport: false, weapon: 'boulder', force: 12, interval: 4, range: 4, projSpeed: 3 },
  banshee:   { side: 'dark', life: 10, speed: 5, flying: true, teleport: false, weapon: 'scream', force: 8, interval: 2, range: 5, projSpeed: 6 },
  manticore: { side: 'dark', life: 12, speed: 4, flying: false, teleport: false, weapon: 'tailQuills', force: 7, interval: 1, range: 5, projSpeed: 7 },
  goblin:    { side: 'dark', life: 8, speed: 4, flying: false, teleport: false, weapon: 'club', force: 5, interval: 1, range: 1, projSpeed: 0 }
};

function createPiece(type, x, y) {
  const template = PIECE_TEMPLATES[type];
  return {
    type,
    x,
    y,
    ...template,
    hp: template.life,
    maxHp: template.life
  };
}

function createInitialGameState() {
  // 9x9 board with authentic Archon setup
  // Light pieces at top (rows 0-1), Dark at bottom (rows 7-8)
  
  const lightPieces = [
    // Row 0 - Back row
    createPiece('valkyrie', 0, 0),
    createPiece('archer', 1, 0),
    createPiece('golem', 2, 0),
    createPiece('djinni', 3, 0),
    createPiece('wizard', 4, 0),
    createPiece('phoenix', 5, 0),
    createPiece('golem', 6, 0),
    createPiece('archer', 7, 0),
    createPiece('valkyrie', 8, 0),
    // Row 1 - Front row (7 knights + 2 unicorns)
    createPiece('knight', 0, 1),
    createPiece('knight', 1, 1),
    createPiece('unicorn', 2, 1),
    createPiece('knight', 3, 1),
    createPiece('knight', 4, 1),
    createPiece('knight', 5, 1),
    createPiece('unicorn', 6, 1),
    createPiece('knight', 7, 1),
    createPiece('knight', 8, 1)
  ];
  
  const darkPieces = [
    // Row 8 - Back row
    createPiece('banshee', 0, 8),
    createPiece('manticore', 1, 8),
    createPiece('troll', 2, 8),
    createPiece('dragon', 3, 8),
    createPiece('sorceress', 4, 8),
    createPiece('shapeshifter', 5, 8),
    createPiece('troll', 6, 8),
    createPiece('manticore', 7, 8),
    createPiece('banshee', 8, 8),
    // Row 7 - Front row (7 goblins + 2 basilisks)
    createPiece('goblin', 0, 7),
    createPiece('goblin', 1, 7),
    createPiece('basilisk', 2, 7),
    createPiece('goblin', 3, 7),
    createPiece('goblin', 4, 7),
    createPiece('goblin', 5, 7),
    createPiece('basilisk', 6, 7),
    createPiece('goblin', 7, 7),
    createPiece('goblin', 8, 7)
  ];
  
  // Power points: center (4,4), edges: (0,4) light, (8,4) dark, (4,0), (4,8)
  const powerPoints = [
    { x: 4, y: 4, type: 'neutral' }, // Center
    { x: 0, y: 4, type: 'light' },   // Light edge
    { x: 8, y: 4, type: 'dark' },    // Dark edge
    { x: 4, y: 0, type: 'light' },   // Top edge
    { x: 4, y: 8, type: 'dark' }     // Bottom edge
  ];
  
  // Luminosity cycle - specific squares that oscillate
  // In original Archon, there are 27 flickering squares
  const flickeringSquares = [];
  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 9; x++) {
      // Pattern based on original - certain squares flicker
      // Diagonals and specific patterns
      if ((x + y) % 2 === 1 && !(x === 4 && y === 4)) {
        const distFromCenter = Math.abs(x - 4) + Math.abs(y - 4);
        if (distFromCenter >= 2 && distFromCenter <= 6) {
          flickeringSquares.push({ x, y });
        }
      }
    }
  }
  
  return {
    pieces: [...lightPieces, ...darkPieces],
    currentTurn: 'light',
    phase: 'board', // 'board', 'combat', 'spell'
    combat: null,
    turnNumber: 1,
    luminosityPhase: 0, // 0-13 cycle (7 light, 7 dark phases)
    powerPoints,
    flickeringSquares,
    lastMovedPiece: null,
    spellsCast: { light: [], dark: [] } // Track spells used
  };
}

wss.on('connection', (ws) => {
  console.log('Client connected');
  
  ws.on('message', (message) => {
    const data = JSON.parse(message);
    
    switch (data.type) {
      case 'create':
        const code = generateRoomCode();
        const gameState = createInitialGameState();
        rooms.set(code, { 
          players: [ws], 
          gameState,
          aiEnabled: data.aiEnabled || false
        });
        ws.roomCode = code;
        ws.playerSide = 'light';
        ws.send(JSON.stringify({ 
          type: 'created', 
          code, 
          side: 'light', 
          gameState,
          aiEnabled: data.aiEnabled || false 
        }));
        console.log(`Room ${code} created (AI: ${data.aiEnabled || false})`);
        break;
        
      case 'join':
        const room = rooms.get(data.code);
        if (!room) {
          ws.send(JSON.stringify({ type: 'error', message: 'Room not found' }));
          return;
        }
        if (room.players.length >= 2) {
          ws.send(JSON.stringify({ type: 'error', message: 'Room full' }));
          return;
        }
        room.players.push(ws);
        ws.roomCode = data.code;
        ws.playerSide = 'dark';
        ws.send(JSON.stringify({ 
          type: 'joined', 
          code: data.code, 
          side: 'dark', 
          gameState: room.gameState 
        }));
        room.players[0].send(JSON.stringify({ type: 'opponent_joined' }));
        console.log(`Player joined room ${data.code}`);
        break;
        
      case 'move':
      case 'combat_action':
      case 'spell':
        const r = rooms.get(ws.roomCode);
        if (r) {
          // Broadcast to other player(s)
          r.players.forEach(player => {
            if (player !== ws && player.readyState === WebSocket.OPEN) {
              player.send(JSON.stringify(data));
            }
          });
        }
        break;
        
      case 'sync':
        const syncRoom = rooms.get(ws.roomCode);
        if (syncRoom) {
          syncRoom.gameState = data.gameState;
          syncRoom.players.forEach(player => {
            if (player !== ws && player.readyState === WebSocket.OPEN) {
              player.send(JSON.stringify({ type: 'sync', gameState: data.gameState }));
            }
          });
        }
        break;
        
      case 'request_ai_move':
        // AI move request from client
        const aiRoom = rooms.get(ws.roomCode);
        if (aiRoom && aiRoom.aiEnabled) {
          // AI is handled client-side for simplicity
          // Server just acknowledges
          ws.send(JSON.stringify({ type: 'ai_move_ack' }));
        }
        break;
    }
  });
  
  ws.on('close', () => {
    if (ws.roomCode) {
      const room = rooms.get(ws.roomCode);
      if (room) {
        room.players = room.players.filter(p => p !== ws);
        room.players.forEach(p => {
          p.send(JSON.stringify({ type: 'opponent_left' }));
        });
        if (room.players.length === 0) {
          rooms.delete(ws.roomCode);
          console.log(`Room ${ws.roomCode} deleted`);
        }
      }
    }
  });
});

server.listen(PORT, () => {
  console.log(`🏰 Archon server running at http://localhost:${PORT}`);
  console.log('Features: Multiplayer + AI opponent');
});
