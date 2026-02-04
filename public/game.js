// Archon - Battle of Light and Dark
// Enhanced version with authentic 1983 mechanics

const BOARD_SIZE = 9;
const CELL_SIZE = 60;
const COMBAT_WIDTH = 500;
const COMBAT_HEIGHT = 400;

// ============ PIECE DEFINITIONS ============

const PIECE_DATA = {
  // Light Side (Teal) - 18 pieces
  wizard:    { name: 'Wizard', symbol: '🧙', color: '#00CED1', life: 15, speed: 3, flying: false, teleport: true, weapon: 'fireball', force: 10, interval: 500, range: 200, projSpeed: 5, projColor: '#00FFFF', moveRange: 3 },
  djinni:    { name: 'Djinni', symbol: '🌪️', color: '#20B2AA', life: 15, speed: 4, flying: true, teleport: false, weapon: 'whirlwind', force: 9, interval: 400, range: 160, projSpeed: 6, projColor: '#40E0D0', moveRange: 4 },
  phoenix:   { name: 'Phoenix', symbol: '🔥', color: '#48D1CC', life: 12, speed: 5, flying: true, teleport: false, weapon: 'explosion', force: 11, interval: 600, range: 120, projSpeed: 4, projColor: '#00FFFF', moveRange: 4 },
  unicorn:   { name: 'Unicorn', symbol: '🦄', color: '#5F9EA0', life: 13, speed: 4, flying: false, teleport: false, weapon: 'energyBolt', force: 7, interval: 350, range: 180, projSpeed: 7, projColor: '#7FFFD4', moveRange: 3 },
  golem:     { name: 'Golem', symbol: '🗿', color: '#008B8B', life: 20, speed: 2, flying: false, teleport: false, weapon: 'boulder', force: 12, interval: 800, range: 150, projSpeed: 3, projColor: '#2F4F4F', moveRange: 2 },
  valkyrie:  { name: 'Valkyrie', symbol: '⚔️', color: '#40E0D0', life: 10, speed: 5, flying: true, teleport: false, weapon: 'magicSpear', force: 8, interval: 400, range: 170, projSpeed: 6, projColor: '#AFEEEE', moveRange: 3 },
  archer:    { name: 'Archer', symbol: '🏹', color: '#66CDAA', life: 8, speed: 4, flying: false, teleport: false, weapon: 'arrow', force: 5, interval: 300, range: 220, projSpeed: 8, projColor: '#2E8B57', moveRange: 3 },
  knight:    { name: 'Knight', symbol: '🐴', color: '#008080', life: 10, speed: 3, flying: false, teleport: false, weapon: 'sword', force: 6, interval: 250, range: 40, projSpeed: 0, projColor: '#20B2AA', moveRange: 3 },
  
  // Dark Side (Purple) - 18 pieces
  sorceress: { name: 'Sorceress', symbol: '🧙‍♀️', color: '#8B008B', life: 15, speed: 3, flying: false, teleport: true, weapon: 'lightning', force: 10, interval: 500, range: 200, projSpeed: 10, projColor: '#DA70D6', moveRange: 3 },
  dragon:    { name: 'Dragon', symbol: '🐉', color: '#6A0DAD', life: 18, speed: 4, flying: true, teleport: false, weapon: 'fireBreath', force: 11, interval: 550, range: 160, projSpeed: 5, projColor: '#9400D3', moveRange: 4 },
  shapeshifter: { name: 'Shapeshifter', symbol: '👁️', color: '#4B0082', life: 14, speed: 4, flying: true, teleport: false, weapon: 'morph', force: 8, interval: 400, range: 150, projSpeed: 6, projColor: '#9932CC', moveRange: 4 },
  basilisk:  { name: 'Basilisk', symbol: '🐍', color: '#800080', life: 13, speed: 3, flying: false, teleport: false, weapon: 'eyeBeam', force: 9, interval: 400, range: 180, projSpeed: 7, projColor: '#BA55D3', moveRange: 3 },
  troll:     { name: 'Troll', symbol: '👹', color: '#5D3FD3', life: 20, speed: 2, flying: false, teleport: false, weapon: 'boulder', force: 12, interval: 800, range: 150, projSpeed: 3, projColor: '#483D8B', moveRange: 2 },
  banshee:   { name: 'Banshee', symbol: '👻', color: '#9370DB', life: 10, speed: 5, flying: true, teleport: false, weapon: 'scream', force: 8, interval: 400, range: 160, projSpeed: 6, projColor: '#E6E6FA', moveRange: 3 },
  manticore: { name: 'Manticore', symbol: '🦁', color: '#7B68EE', life: 12, speed: 4, flying: false, teleport: false, weapon: 'tailQuills', force: 7, interval: 350, range: 180, projSpeed: 7, projColor: '#8A2BE2', moveRange: 3 },
  goblin:    { name: 'Goblin', symbol: '👺', color: '#663399', life: 8, speed: 4, flying: false, teleport: false, weapon: 'club', force: 5, interval: 250, range: 40, projSpeed: 0, projColor: '#9932CC', moveRange: 3 }
};

// Power point locations
const POWER_POINTS = [
  { x: 4, y: 4, type: 'neutral' }, // Center
  { x: 0, y: 4, type: 'light' },   // West - always light
  { x: 8, y: 4, type: 'dark' },    // East - always dark
  { x: 4, y: 0, type: 'neutral' }, // North
  { x: 4, y: 8, type: 'neutral' }  // South
];

// ============ GAME CLASS ============

class ArchonGame {
  constructor() {
    this.ws = null;
    this.roomCode = null;
    this.playerSide = null;
    this.gameState = null;
    this.selectedPiece = null;
    this.validMoves = [];
    this.aiEnabled = false;
    this.aiDifficulty = 'normal';
    
    // Combat state
    this.combatState = null;
    this.combatAnimFrame = null;
    this.projectiles = [];
    this.keys = {};
    this.lastFireTime = 0;
    
    // Canvas elements
    this.boardCanvas = document.getElementById('gameCanvas');
    this.boardCtx = this.boardCanvas.getContext('2d');
    this.combatCanvas = document.getElementById('combatCanvas');
    this.combatCtx = this.combatCanvas.getContext('2d');
    
    this.setupUI();
    this.setupWebSocket();
    this.setupInputHandlers();
  }
  
  // ============ UI SETUP ============
  
  setupUI() {
    document.getElementById('createBtn').onclick = () => this.createGame(false);
    document.getElementById('aiBtn').onclick = () => this.createGame(true);
    document.getElementById('joinBtn').onclick = () => this.joinGame();
    
    this.boardCanvas.onclick = (e) => this.handleBoardClick(e);
  }
  
  setupWebSocket() {
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    this.ws = new WebSocket(`${protocol}//${location.host}`);
    
    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.handleServerMessage(data);
    };
    
    this.ws.onclose = () => {
      console.log('Disconnected from server');
    };
  }
  
  setupInputHandlers() {
    document.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
      if (e.key === ' ') {
        e.preventDefault();
        if (this.combatState) this.combatAttack();
      }
    });
    
    document.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }
  
  // ============ NETWORK ============
  
  createGame(aiEnabled) {
    this.aiEnabled = aiEnabled;
    this.ws.send(JSON.stringify({ type: 'create', aiEnabled }));
  }
  
  joinGame() {
    const code = document.getElementById('roomCode').value.toUpperCase();
    if (code.length !== 4) {
      alert('Please enter a 4-character room code');
      return;
    }
    this.ws.send(JSON.stringify({ type: 'join', code }));
  }
  
  handleServerMessage(data) {
    switch (data.type) {
      case 'created':
        this.roomCode = data.code;
        this.playerSide = data.side;
        this.gameState = data.gameState;
        this.aiEnabled = data.aiEnabled;
        
        if (this.aiEnabled) {
          this.startGame();
        } else {
          document.getElementById('displayCode').textContent = data.code;
          document.getElementById('waitingMsg').classList.remove('hidden');
          document.querySelector('.menu-buttons').classList.add('hidden');
        }
        break;
        
      case 'joined':
        this.roomCode = data.code;
        this.playerSide = data.side;
        this.gameState = data.gameState;
        this.startGame();
        break;
        
      case 'opponent_joined':
        this.startGame();
        break;
        
      case 'move':
        this.applyMove(data.pieceIndex, data.toX, data.toY, false);
        break;
        
      case 'combat_action':
        if (this.combatState) {
          this.applyCombatAction(data);
        }
        break;
        
      case 'combat_end':
        this.endCombatFromNetwork(data);
        break;
        
      case 'sync':
        this.gameState = data.gameState;
        this.renderBoard();
        break;
        
      case 'opponent_left':
        alert('Opponent disconnected');
        location.reload();
        break;
        
      case 'error':
        alert(data.message);
        break;
    }
  }
  
  // ============ GAME START ============
  
  startGame() {
    document.getElementById('menu').classList.add('hidden');
    document.getElementById('game').classList.remove('hidden');
    
    const sideLabel = this.playerSide === 'light' ? '☀️ Light' : '🌙 Dark';
    document.getElementById('playerSide').textContent = `You are: ${sideLabel}`;
    document.getElementById('playerSide').style.background = 
      this.playerSide === 'light' ? 'rgba(255,215,0,0.3)' : 'rgba(153,50,204,0.3)';
    
    if (this.aiEnabled) {
      document.getElementById('aiIndicator').classList.remove('hidden');
    }
    
    this.renderBoard();
  }
  
  // ============ LUMINOSITY CYCLE ============
  
  getLuminosity(x, y) {
    // Power points have fixed luminosity
    const pp = POWER_POINTS.find(p => p.x === x && p.y === y);
    if (pp) {
      if (pp.type === 'light') return 1;
      if (pp.type === 'dark') return -1;
    }
    
    // Base checkerboard pattern
    const baseLight = (x + y) % 2 === 0;
    
    // Luminosity cycle affects certain squares
    // Phase goes 0-13 (7 phases light-favored, 7 dark-favored)
    const phase = this.gameState.luminosityPhase;
    const cyclePos = phase <= 6 ? phase : 13 - phase; // 0-6-0 wave
    
    // Distance from center affects how much the square flickers
    const distFromCenter = Math.max(Math.abs(x - 4), Math.abs(y - 4));
    
    // Flickering squares are odd squares in middle area
    if ((x + y) % 2 === 1 && distFromCenter >= 1 && distFromCenter <= 3) {
      // This square flickers
      const threshold = 3 - distFromCenter + (phase <= 6 ? cyclePos : -cyclePos);
      if (threshold > 3) return 1; // Light
      if (threshold < 0) return -1; // Dark
      return 0; // Neutral
    }
    
    return baseLight ? 0.5 : -0.5; // Slight tint based on checkerboard
  }
  
  getSquareColor(x, y) {
    const lum = this.getLuminosity(x, y);
    
    // Power point?
    const isPP = POWER_POINTS.some(p => p.x === x && p.y === y);
    if (isPP) {
      if (lum > 0) return '#f0d070'; // Light power point
      if (lum < 0) return '#5050a0'; // Dark power point
      return '#808080'; // Neutral power point
    }
    
    // Regular squares
    if (lum > 0.3) return '#e8d4a8'; // Light
    if (lum < -0.3) return '#4a4a6a'; // Dark
    if (lum > 0) return '#d0c090'; // Light-ish
    if (lum < 0) return '#5a5a7a'; // Dark-ish
    return '#8a8a8a'; // Neutral
  }
  
  // ============ BOARD RENDERING ============
  
  renderBoard() {
    const ctx = this.boardCtx;
    ctx.clearRect(0, 0, this.boardCanvas.width, this.boardCanvas.height);
    
    // Draw board squares
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        ctx.fillStyle = this.getSquareColor(x, y);
        ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        
        // Power point indicator
        const isPP = POWER_POINTS.some(p => p.x === x && p.y === y);
        if (isPP) {
          ctx.strokeStyle = '#00CED1';
          ctx.lineWidth = 3;
          ctx.strokeRect(x * CELL_SIZE + 2, y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
          
          // Draw star in center of power point
          ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
          ctx.beginPath();
          const cx = x * CELL_SIZE + CELL_SIZE / 2;
          const cy = y * CELL_SIZE + CELL_SIZE / 2;
          for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
            const r = 12;
            const px = cx + Math.cos(angle) * r;
            const py = cy + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        }
        
        // Highlight valid moves
        if (this.validMoves.some(m => m.x === x && m.y === y)) {
          ctx.fillStyle = 'rgba(0, 255, 0, 0.35)';
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        }
      }
    }
    
    // Draw grid lines
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    for (let i = 0; i <= BOARD_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, BOARD_SIZE * CELL_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(BOARD_SIZE * CELL_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }
    
    // Draw pieces
    this.gameState.pieces.forEach((piece, index) => {
      if (piece.hp <= 0) return;
      
      const x = piece.x * CELL_SIZE + CELL_SIZE / 2;
      const y = piece.y * CELL_SIZE + CELL_SIZE / 2;
      const data = PIECE_DATA[piece.type];
      
      // Draw piece circle with glow
      ctx.save();
      if (this.selectedPiece === index) {
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 15;
      }
      
      ctx.beginPath();
      ctx.arc(x, y, CELL_SIZE / 2 - 6, 0, Math.PI * 2);
      ctx.fillStyle = data.color;
      ctx.fill();
      ctx.strokeStyle = piece.side === 'light' ? '#fff' : '#000';
      ctx.lineWidth = this.selectedPiece === index ? 3 : 2;
      ctx.stroke();
      ctx.restore();
      
      // Draw piece symbol
      ctx.font = '22px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(data.symbol, x, y);
      
      // Draw HP bar
      const hpPercent = piece.hp / piece.maxHp;
      const barWidth = CELL_SIZE - 12;
      const barHeight = 5;
      const barX = piece.x * CELL_SIZE + 6;
      const barY = piece.y * CELL_SIZE + CELL_SIZE - 10;
      
      ctx.fillStyle = '#222';
      ctx.fillRect(barX, barY, barWidth, barHeight);
      ctx.fillStyle = hpPercent > 0.6 ? '#0f0' : hpPercent > 0.3 ? '#ff0' : '#f00';
      ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
      
      // Flying indicator
      if (data.flying) {
        ctx.font = '10px sans-serif';
        ctx.fillStyle = '#fff';
        ctx.fillText('✦', x + 18, y - 18);
      }
    });
    
    // Update turn info
    this.updateTurnInfo();
  }
  
  updateTurnInfo() {
    const turnInfo = document.getElementById('turnInfo');
    const icon = this.gameState.currentTurn === 'light' ? '☀️' : '🌙';
    turnInfo.textContent = `${icon} ${this.gameState.currentTurn.toUpperCase()}'s Turn (Turn ${this.gameState.turnNumber})`;
    document.getElementById('game').className = `screen ${this.gameState.currentTurn}-turn`;
    
    // Update luminosity indicator
    const lumPhase = this.gameState.luminosityPhase;
    const lumDir = lumPhase <= 6 ? 'Light Rising' : 'Dark Rising';
    document.getElementById('luminosity').textContent = `Luminosity: ${lumDir}`;
  }
  
  // ============ MOVEMENT ============
  
  handleBoardClick(event) {
    if (this.gameState.phase === 'combat') return;
    if (this.gameState.currentTurn !== this.playerSide) return;
    
    const rect = this.boardCanvas.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) / CELL_SIZE);
    const y = Math.floor((event.clientY - rect.top) / CELL_SIZE);
    
    if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) return;
    
    // Check if clicking on a piece
    const clickedPieceIndex = this.gameState.pieces.findIndex(
      p => p.x === x && p.y === y && p.hp > 0
    );
    
    if (clickedPieceIndex !== -1) {
      const piece = this.gameState.pieces[clickedPieceIndex];
      
      if (piece.side === this.playerSide) {
        // Select own piece
        this.selectedPiece = clickedPieceIndex;
        this.validMoves = this.getValidMoves(piece);
        this.renderBoard();
      } else if (this.selectedPiece !== null) {
        // Attack enemy piece if valid move
        if (this.validMoves.some(m => m.x === x && m.y === y)) {
          this.initiateMove(this.selectedPiece, x, y);
        }
      }
    } else if (this.selectedPiece !== null) {
      // Move to empty square if valid
      if (this.validMoves.some(m => m.x === x && m.y === y)) {
        this.initiateMove(this.selectedPiece, x, y);
      }
    }
  }
  
  getValidMoves(piece) {
    const moves = [];
    const data = PIECE_DATA[piece.type];
    const range = data.moveRange;
    
    // Teleport (Wizard/Sorceress) - can move anywhere on board
    if (data.teleport) {
      for (let ny = 0; ny < BOARD_SIZE; ny++) {
        for (let nx = 0; nx < BOARD_SIZE; nx++) {
          if (nx === piece.x && ny === piece.y) continue;
          
          const occupant = this.gameState.pieces.find(
            p => p.x === nx && p.y === ny && p.hp > 0
          );
          
          if (!occupant || occupant.side !== piece.side) {
            moves.push({ x: nx, y: ny });
          }
        }
      }
      return moves;
    }
    
    // Flying pieces - can move in any direction, ignore obstacles
    if (data.flying) {
      for (let dx = -range; dx <= range; dx++) {
        for (let dy = -range; dy <= range; dy++) {
          if (dx === 0 && dy === 0) continue;
          if (Math.abs(dx) + Math.abs(dy) > range + 1) continue; // Limit diagonal range
          
          const nx = piece.x + dx;
          const ny = piece.y + dy;
          
          if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE) continue;
          
          const occupant = this.gameState.pieces.find(
            p => p.x === nx && p.y === ny && p.hp > 0
          );
          
          if (!occupant || occupant.side !== piece.side) {
            moves.push({ x: nx, y: ny });
          }
        }
      }
      return moves;
    }
    
    // Ground pieces - straight lines only, blocked by obstacles
    const directions = [[0, -1], [0, 1], [-1, 0], [1, 0]]; // N, S, W, E
    
    for (const [dx, dy] of directions) {
      for (let dist = 1; dist <= range; dist++) {
        const nx = piece.x + dx * dist;
        const ny = piece.y + dy * dist;
        
        if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE) break;
        
        const occupant = this.gameState.pieces.find(
          p => p.x === nx && p.y === ny && p.hp > 0
        );
        
        if (occupant) {
          if (occupant.side !== piece.side) {
            moves.push({ x: nx, y: ny }); // Can attack enemy
          }
          break; // Blocked
        }
        
        moves.push({ x: nx, y: ny });
      }
    }
    
    return moves;
  }
  
  initiateMove(pieceIndex, toX, toY) {
    // Send to server
    this.ws.send(JSON.stringify({
      type: 'move',
      pieceIndex,
      toX,
      toY
    }));
    
    this.applyMove(pieceIndex, toX, toY, true);
  }
  
  applyMove(pieceIndex, toX, toY, isLocal) {
    const piece = this.gameState.pieces[pieceIndex];
    
    // Check for combat
    const defender = this.gameState.pieces.find(
      p => p.x === toX && p.y === toY && p.hp > 0 && p.side !== piece.side
    );
    
    if (defender) {
      const defenderIndex = this.gameState.pieces.indexOf(defender);
      this.initiateCombat(pieceIndex, defenderIndex, toX, toY);
      return;
    }
    
    // Simple move
    piece.x = toX;
    piece.y = toY;
    
    this.endTurn();
  }
  
  endTurn() {
    this.selectedPiece = null;
    this.validMoves = [];
    
    // Switch turns
    const prevTurn = this.gameState.currentTurn;
    this.gameState.currentTurn = prevTurn === 'light' ? 'dark' : 'light';
    
    // Advance turn counter and luminosity
    if (this.gameState.currentTurn === 'light') {
      this.gameState.turnNumber++;
      this.gameState.luminosityPhase = (this.gameState.luminosityPhase + 1) % 14;
    }
    
    // Heal pieces on power points
    this.healOnPowerPoints();
    
    this.syncGameState();
    this.renderBoard();
    this.checkWinCondition();
    
    // AI turn?
    if (this.aiEnabled && this.gameState.currentTurn === 'dark') {
      setTimeout(() => this.makeAIMove(), 800);
    }
  }
  
  healOnPowerPoints() {
    for (const pp of POWER_POINTS) {
      const piece = this.gameState.pieces.find(
        p => p.x === pp.x && p.y === pp.y && p.hp > 0
      );
      if (piece && piece.hp < piece.maxHp) {
        // Heal 1 HP per turn on power point
        piece.hp = Math.min(piece.maxHp, piece.hp + 1);
      }
    }
  }
  
  // ============ COMBAT SYSTEM ============
  
  initiateCombat(attackerIndex, defenderIndex, targetX, targetY) {
    const attacker = this.gameState.pieces[attackerIndex];
    const defender = this.gameState.pieces[defenderIndex];
    
    // Shapeshifter copies opponent's stats
    let attackerData = { ...PIECE_DATA[attacker.type] };
    let defenderData = { ...PIECE_DATA[defender.type] };
    
    if (attacker.type === 'shapeshifter') {
      attackerData = { ...defenderData, symbol: '👁️', color: '#4b0082' };
    }
    if (defender.type === 'shapeshifter') {
      defenderData = { ...attackerData, symbol: '👁️', color: '#4b0082' };
    }
    
    // Square luminosity affects starting HP
    const lum = this.getLuminosity(targetX, targetY);
    const attackerBonus = attacker.side === 'light' ? lum : -lum;
    const defenderBonus = defender.side === 'light' ? lum : -lum;
    
    this.gameState.phase = 'combat';
    this.combatState = {
      attacker: {
        ...attacker,
        index: attackerIndex,
        data: attackerData,
        cx: 100,
        cy: COMBAT_HEIGHT / 2,
        hp: Math.min(attacker.maxHp, attacker.hp + Math.round(attackerBonus * 2)),
        lastAttack: 0,
        aimAngle: 0
      },
      defender: {
        ...defender,
        index: defenderIndex,
        data: defenderData,
        cx: COMBAT_WIDTH - 100,
        cy: COMBAT_HEIGHT / 2,
        hp: Math.min(defender.maxHp, defender.hp + Math.round(defenderBonus * 2)),
        lastAttack: 0,
        aimAngle: Math.PI
      },
      targetX,
      targetY,
      startTime: Date.now()
    };
    
    this.projectiles = [];
    document.getElementById('combatOverlay').classList.remove('hidden');
    this.runCombatLoop();
  }
  
  runCombatLoop() {
    const ctx = this.combatCtx;
    const state = this.combatState;
    const now = Date.now();
    
    // Clear and draw arena
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, COMBAT_WIDTH, COMBAT_HEIGHT);
    
    // Arena border with glow
    const lum = this.getLuminosity(state.targetX, state.targetY);
    ctx.strokeStyle = lum > 0 ? '#00CED1' : lum < 0 ? '#8B008B' : '#888';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, COMBAT_WIDTH - 20, COMBAT_HEIGHT - 20);
    
    // Draw arena background pattern based on luminosity
    if (lum > 0) {
      ctx.fillStyle = 'rgba(255, 215, 0, 0.05)';
    } else if (lum < 0) {
      ctx.fillStyle = 'rgba(153, 50, 204, 0.05)';
    } else {
      ctx.fillStyle = 'rgba(128, 128, 128, 0.05)';
    }
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(COMBAT_WIDTH / 2, COMBAT_HEIGHT / 2, 50 + i * 40, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Handle my movement
    const myFighter = state.attacker.side === this.playerSide ? state.attacker : state.defender;
    const enemyFighter = state.attacker.side === this.playerSide ? state.defender : state.attacker;
    const speed = myFighter.data.speed * 1.5;
    
    if (!this.aiEnabled || myFighter.side === this.playerSide) {
      if (this.keys['w'] || this.keys['arrowup']) myFighter.cy = Math.max(40, myFighter.cy - speed);
      if (this.keys['s'] || this.keys['arrowdown']) myFighter.cy = Math.min(COMBAT_HEIGHT - 40, myFighter.cy + speed);
      if (this.keys['a'] || this.keys['arrowleft']) myFighter.cx = Math.max(40, myFighter.cx - speed);
      if (this.keys['d'] || this.keys['arrowright']) myFighter.cx = Math.min(COMBAT_WIDTH - 40, myFighter.cx + speed);
      
      // Update aim angle toward enemy
      myFighter.aimAngle = Math.atan2(enemyFighter.cy - myFighter.cy, enemyFighter.cx - myFighter.cx);
    }
    
    // AI combat movement
    if (this.aiEnabled && myFighter.side === 'light') {
      this.aiCombatLogic(enemyFighter, myFighter);
    }
    
    // Send position to opponent
    this.ws.send(JSON.stringify({
      type: 'combat_action',
      action: 'move',
      side: this.playerSide,
      x: myFighter.cx,
      y: myFighter.cy
    }));
    
    // Update projectiles
    this.updateProjectiles();
    
    // Draw projectiles
    this.projectiles.forEach(proj => {
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius || 5, 0, Math.PI * 2);
      ctx.fillStyle = proj.color;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    
    // Draw fighters
    [state.attacker, state.defender].forEach(fighter => {
      const data = fighter.data;
      
      // Fighter body
      ctx.beginPath();
      ctx.arc(fighter.cx, fighter.cy, 28, 0, Math.PI * 2);
      ctx.fillStyle = data.color;
      ctx.fill();
      ctx.strokeStyle = fighter.side === 'light' ? '#00CED1' : '#8B008B';
      ctx.lineWidth = 3;
      ctx.stroke();
      
      // Symbol
      ctx.font = '26px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(data.symbol, fighter.cx, fighter.cy);
      
      // Aim indicator
      const aimLen = 40;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fighter.cx, fighter.cy);
      ctx.lineTo(
        fighter.cx + Math.cos(fighter.aimAngle) * aimLen,
        fighter.cy + Math.sin(fighter.aimAngle) * aimLen
      );
      ctx.stroke();
      
      // HP bar
      const hpPercent = fighter.hp / fighter.maxHp;
      ctx.fillStyle = '#222';
      ctx.fillRect(fighter.cx - 30, fighter.cy - 50, 60, 8);
      ctx.fillStyle = hpPercent > 0.6 ? '#0f0' : hpPercent > 0.3 ? '#ff0' : '#f00';
      ctx.fillRect(fighter.cx - 30, fighter.cy - 50, 60 * hpPercent, 8);
      
      // Name
      ctx.font = '12px sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(data.name, fighter.cx, fighter.cy - 60);
    });
    
    // Combat info
    document.getElementById('combatInfo').innerHTML = 
      `<span style="color:${state.attacker.data.color}">${state.attacker.data.name}: ${state.attacker.hp}HP</span>` +
      ` ⚔️ ` +
      `<span style="color:${state.defender.data.color}">${state.defender.data.name}: ${state.defender.hp}HP</span>` +
      `<br><small>WASD to move, SPACE to attack</small>`;
    
    // Check combat end
    if (state.attacker.hp <= 0 || state.defender.hp <= 0) {
      this.endCombat();
      return;
    }
    
    this.combatAnimFrame = requestAnimationFrame(() => this.runCombatLoop());
  }
  
  updateProjectiles() {
    const state = this.combatState;
    
    this.projectiles = this.projectiles.filter(proj => {
      // Move projectile
      proj.x += proj.vx;
      proj.y += proj.vy;
      
      // Check bounds
      if (proj.x < 0 || proj.x > COMBAT_WIDTH || proj.y < 0 || proj.y > COMBAT_HEIGHT) {
        return false;
      }
      
      // Check collision with target
      const target = proj.targetSide === 'light' ? 
        (state.attacker.side === 'light' ? state.attacker : state.defender) :
        (state.attacker.side === 'dark' ? state.attacker : state.defender);
      
      const dx = proj.x - target.cx;
      const dy = proj.y - target.cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 30 + (proj.radius || 5)) {
        // Hit!
        target.hp -= proj.damage;
        return false;
      }
      
      return true;
    });
  }
  
  combatAttack() {
    if (!this.combatState) return;
    
    const state = this.combatState;
    const myFighter = state.attacker.side === this.playerSide ? state.attacker : state.defender;
    const enemyFighter = state.attacker.side === this.playerSide ? state.defender : state.attacker;
    const data = myFighter.data;
    
    const now = Date.now();
    if (now - myFighter.lastAttack < data.interval) return;
    
    myFighter.lastAttack = now;
    
    // Calculate direction to enemy
    const dx = enemyFighter.cx - myFighter.cx;
    const dy = enemyFighter.cy - myFighter.cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    // Melee weapons (sword, club)
    if (data.projSpeed === 0) {
      if (dist < data.range + 30) {
        enemyFighter.hp -= data.force;
        this.ws.send(JSON.stringify({
          type: 'combat_action',
          action: 'hit',
          damage: data.force,
          side: this.playerSide
        }));
      }
      return;
    }
    
    // Ranged attack - create projectile
    const angle = myFighter.aimAngle;
    this.projectiles.push({
      x: myFighter.cx + Math.cos(angle) * 30,
      y: myFighter.cy + Math.sin(angle) * 30,
      vx: Math.cos(angle) * data.projSpeed,
      vy: Math.sin(angle) * data.projSpeed,
      damage: data.force,
      color: data.projColor,
      radius: data.weapon === 'boulder' ? 12 : data.weapon === 'fireBreath' ? 10 : 5,
      targetSide: enemyFighter.side,
      owner: myFighter.side
    });
    
    // Send to opponent
    this.ws.send(JSON.stringify({
      type: 'combat_action',
      action: 'fire',
      x: myFighter.cx,
      y: myFighter.cy,
      angle,
      damage: data.force,
      speed: data.projSpeed,
      color: data.projColor,
      radius: data.weapon === 'boulder' ? 12 : data.weapon === 'fireBreath' ? 10 : 5,
      side: this.playerSide
    }));
  }
  
  applyCombatAction(data) {
    if (!this.combatState) return;
    
    const enemy = this.combatState.attacker.side !== this.playerSide ? 
      this.combatState.attacker : this.combatState.defender;
    const me = this.combatState.attacker.side === this.playerSide ?
      this.combatState.attacker : this.combatState.defender;
    
    if (data.action === 'move') {
      enemy.cx = data.x;
      enemy.cy = data.y;
      enemy.aimAngle = Math.atan2(me.cy - enemy.cy, me.cx - enemy.cx);
    } else if (data.action === 'fire') {
      this.projectiles.push({
        x: data.x + Math.cos(data.angle) * 30,
        y: data.y + Math.sin(data.angle) * 30,
        vx: Math.cos(data.angle) * data.speed,
        vy: Math.sin(data.angle) * data.speed,
        damage: data.damage,
        color: data.color,
        radius: data.radius,
        targetSide: me.side,
        owner: enemy.side
      });
    } else if (data.action === 'hit') {
      me.hp -= data.damage;
    }
  }
  
  aiCombatLogic(aiF, playerF) {
    // Simple AI: move toward player if ranged, away if melee; fire when in range
    const data = aiF.data;
    const dx = playerF.cx - aiF.cx;
    const dy = playerF.cy - aiF.cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    const speed = data.speed * 1.3;
    
    // Aim at player
    aiF.aimAngle = Math.atan2(dy, dx);
    
    // Movement strategy
    let targetDist = data.projSpeed === 0 ? 50 : 150; // Melee close, ranged keep distance
    
    if (dist > targetDist + 30) {
      // Move closer
      aiF.cx += (dx / dist) * speed * 0.7;
      aiF.cy += (dy / dist) * speed * 0.7;
    } else if (dist < targetDist - 30) {
      // Move away
      aiF.cx -= (dx / dist) * speed * 0.5;
      aiF.cy -= (dy / dist) * speed * 0.5;
    } else {
      // Strafe
      aiF.cy += Math.sin(Date.now() / 300) * speed * 0.5;
    }
    
    // Keep in bounds
    aiF.cx = Math.max(40, Math.min(COMBAT_WIDTH - 40, aiF.cx));
    aiF.cy = Math.max(40, Math.min(COMBAT_HEIGHT - 40, aiF.cy));
    
    // Fire when ready
    const now = Date.now();
    if (now - aiF.lastAttack >= data.interval && dist < data.range + 50) {
      aiF.lastAttack = now;
      
      if (data.projSpeed === 0) {
        // Melee
        if (dist < data.range + 30) {
          playerF.hp -= data.force;
        }
      } else {
        // Ranged
        this.projectiles.push({
          x: aiF.cx + Math.cos(aiF.aimAngle) * 30,
          y: aiF.cy + Math.sin(aiF.aimAngle) * 30,
          vx: Math.cos(aiF.aimAngle) * data.projSpeed,
          vy: Math.sin(aiF.aimAngle) * data.projSpeed,
          damage: data.force,
          color: data.projColor,
          radius: data.weapon === 'boulder' ? 12 : 5,
          targetSide: playerF.side,
          owner: aiF.side
        });
      }
    }
  }
  
  endCombat() {
    cancelAnimationFrame(this.combatAnimFrame);
    
    const state = this.combatState;
    const winner = state.attacker.hp > 0 ? state.attacker : state.defender;
    const loser = state.attacker.hp > 0 ? state.defender : state.attacker;
    
    // Update game state
    this.gameState.pieces[winner.index].hp = winner.hp;
    this.gameState.pieces[loser.index].hp = 0;
    
    // Winner moves to contested square
    this.gameState.pieces[winner.index].x = state.targetX;
    this.gameState.pieces[winner.index].y = state.targetY;
    
    this.gameState.phase = 'board';
    this.combatState = null;
    this.projectiles = [];
    
    document.getElementById('combatOverlay').classList.add('hidden');
    
    this.endTurn();
  }
  
  endCombatFromNetwork(data) {
    cancelAnimationFrame(this.combatAnimFrame);
    
    this.gameState.pieces[data.winnerIndex].hp = data.winnerHp;
    this.gameState.pieces[data.winnerIndex].x = data.targetX;
    this.gameState.pieces[data.winnerIndex].y = data.targetY;
    this.gameState.pieces[data.loserIndex].hp = 0;
    
    this.gameState.phase = 'board';
    this.combatState = null;
    this.projectiles = [];
    
    document.getElementById('combatOverlay').classList.add('hidden');
    this.renderBoard();
  }
  
  // ============ AI OPPONENT ============
  
  makeAIMove() {
    if (this.gameState.currentTurn !== 'dark' || this.gameState.phase !== 'board') return;
    
    const darkPieces = this.gameState.pieces
      .map((p, i) => ({ ...p, index: i }))
      .filter(p => p.side === 'dark' && p.hp > 0);
    
    if (darkPieces.length === 0) return;
    
    // Evaluate all possible moves
    let bestMove = null;
    let bestScore = -Infinity;
    
    for (const piece of darkPieces) {
      const moves = this.getValidMoves(piece);
      
      for (const move of moves) {
        const score = this.evaluateMove(piece, move);
        if (score > bestScore) {
          bestScore = score;
          bestMove = { pieceIndex: piece.index, toX: move.x, toY: move.y };
        }
      }
    }
    
    if (bestMove) {
      this.applyMove(bestMove.pieceIndex, bestMove.toX, bestMove.toY, true);
    }
  }
  
  evaluateMove(piece, move) {
    let score = 0;
    const data = PIECE_DATA[piece.type];
    
    // Check if capturing an enemy
    const target = this.gameState.pieces.find(
      p => p.x === move.x && p.y === move.y && p.hp > 0 && p.side !== piece.side
    );
    
    if (target) {
      const targetData = PIECE_DATA[target.type];
      const lum = this.getLuminosity(move.x, move.y);
      const myBonus = piece.side === 'dark' ? -lum : lum;
      
      // Evaluate combat odds
      const myEffectiveHp = piece.hp + myBonus * 2;
      const theirEffectiveHp = target.hp - myBonus * 2;
      
      // Prefer attacking weaker pieces
      score += (theirEffectiveHp < myEffectiveHp ? 50 : -20);
      
      // Value of target piece
      const pieceValues = {
        wizard: 100, sorceress: 100,
        djinni: 40, dragon: 45,
        phoenix: 35, shapeshifter: 35,
        unicorn: 25, basilisk: 25,
        golem: 30, troll: 30,
        valkyrie: 20, banshee: 20,
        archer: 15, manticore: 18,
        knight: 10, goblin: 10
      };
      
      score += pieceValues[target.type] * 0.5;
      
      // Avoid attacking on their color
      if (lum > 0) score -= 15; // Light square, bad for dark
    } else {
      // Movement evaluation
      
      // Prefer power points
      const isPP = POWER_POINTS.some(p => p.x === move.x && p.y === move.y);
      if (isPP) score += 40;
      
      // Prefer moving toward center
      const centerDist = Math.abs(move.x - 4) + Math.abs(move.y - 4);
      score += (8 - centerDist) * 2;
      
      // Prefer favorable squares
      const lum = this.getLuminosity(move.x, move.y);
      if (lum < 0) score += 5; // Dark square
      
      // Protect sorceress
      const sorceress = this.gameState.pieces.find(p => p.type === 'sorceress' && p.hp > 0);
      if (sorceress) {
        const distToSorc = Math.abs(move.x - sorceress.x) + Math.abs(move.y - sorceress.y);
        if (piece.type !== 'sorceress' && distToSorc <= 2) score += 10;
      }
      
      // Strong pieces should advance
      if (data.life >= 15) {
        score += (4 - move.y) * 2; // Closer to light side
      }
    }
    
    // Random factor
    score += Math.random() * 5;
    
    return score;
  }
  
  // ============ WIN CONDITIONS ============
  
  checkWinCondition() {
    const lightAlive = this.gameState.pieces.filter(p => p.side === 'light' && p.hp > 0);
    const darkAlive = this.gameState.pieces.filter(p => p.side === 'dark' && p.hp > 0);
    
    // Elimination victory
    if (lightAlive.length === 0) {
      this.victory('dark', 'All light pieces eliminated!');
      return;
    }
    if (darkAlive.length === 0) {
      this.victory('light', 'All dark pieces eliminated!');
      return;
    }
    
    // Leader elimination
    const wizard = this.gameState.pieces.find(p => p.type === 'wizard');
    const sorceress = this.gameState.pieces.find(p => p.type === 'sorceress');
    
    if (wizard.hp <= 0) {
      this.victory('dark', 'The Wizard has fallen!');
      return;
    }
    if (sorceress.hp <= 0) {
      this.victory('light', 'The Sorceress has fallen!');
      return;
    }
    
    // Power point victory - occupy all 5
    const lightPP = POWER_POINTS.filter(pp => 
      lightAlive.some(p => p.x === pp.x && p.y === pp.y)
    ).length;
    const darkPP = POWER_POINTS.filter(pp => 
      darkAlive.some(p => p.x === pp.x && p.y === pp.y)
    ).length;
    
    if (lightPP === 5) {
      this.victory('light', 'All Power Points captured!');
      return;
    }
    if (darkPP === 5) {
      this.victory('dark', 'All Power Points captured!');
      return;
    }
    
    // Update power point display
    document.getElementById('powerPoints').textContent = 
      `Power Points: ☀️ ${lightPP} | 🌙 ${darkPP}`;
  }
  
  victory(side, reason) {
    const icon = side === 'light' ? '☀️' : '🌙';
    const name = side === 'light' ? 'LIGHT' : 'DARK';
    
    document.getElementById('victoryOverlay').classList.remove('hidden');
    document.getElementById('victoryText').innerHTML = 
      `<h2>${icon} ${name} WINS! ${icon}</h2><p>${reason}</p>`;
    
    document.getElementById('playAgainBtn').onclick = () => location.reload();
  }
  
  // ============ SYNC ============
  
  syncGameState() {
    this.ws.send(JSON.stringify({
      type: 'sync',
      gameState: this.gameState
    }));
  }
}

// Start the game when page loads
window.onload = () => new ArchonGame();
