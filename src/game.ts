export class InputManager {
  keys: { [key: string]: boolean } = {};
  keydownHandler = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
  };
  keyupHandler = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  constructor() {
    window.addEventListener('keydown', this.keydownHandler);
    window.addEventListener('keyup', this.keyupHandler);
  }

  cleanup() {
    window.removeEventListener('keydown', this.keydownHandler);
    window.removeEventListener('keyup', this.keyupHandler);
  }

  isDown(code: string) {
    return this.keys[code] === true;
  }
}

export type Rect = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export function checkAABB(r1: Rect, r2: Rect) {
  return (
    r1.x < r2.x + r2.w &&
    r1.x + r1.w > r2.x &&
    r1.y < r2.y + r2.h &&
    r1.y + r1.h > r2.y
  );
}

export class Level {
  blocks: { type: string; rect: Rect }[];
  enemies: { rect: Rect; vx: number; dead: boolean }[];
  width: number;

  constructor() {
    this.width = 3000;
    this.blocks = [];
    this.enemies = [];
    this.buildLevel();
  }

  buildLevel() {
    // Ground
    for (let i = 0; i < 100; i++) {
      if (i !== 20 && i !== 21 && i !== 45 && i !== 46) { // Pits
        this.blocks.push({ type: 'ground', rect: { x: i * 32, y: 400, w: 32, h: 80 } });
      }
    }
    
    // Bricks & Boxes
    this.blocks.push({ type: 'brick', rect: { x: 300, y: 300, w: 32, h: 32 } });
    this.blocks.push({ type: 'mystery', rect: { x: 332, y: 300, w: 32, h: 32 } });
    this.blocks.push({ type: 'brick', rect: { x: 364, y: 300, w: 32, h: 32 } });
    this.blocks.push({ type: 'mystery', rect: { x: 396, y: 300, w: 32, h: 32 } });
    this.blocks.push({ type: 'brick', rect: { x: 428, y: 300, w: 32, h: 32 } });

    // High mystery box
    this.blocks.push({ type: 'mystery', rect: { x: 364, y: 180, w: 32, h: 32 } });

    // Pipes
    this.blocks.push({ type: 'pipe', rect: { x: 600, y: 336, w: 64, h: 64 } });
    this.blocks.push({ type: 'pipe', rect: { x: 800, y: 304, w: 64, h: 96 } });
    this.blocks.push({ type: 'pipe', rect: { x: 1000, y: 272, w: 64, h: 128 } });

    // Flagpole
    this.blocks.push({ type: 'pipe', rect: { x: 1800, y: 368, w: 32, h: 32 } }); // Small pipe step
    this.blocks.push({ type: 'flagpole', rect: { x: 2300, y: 100, w: 8, h: 300 } });
    this.blocks.push({ type: 'flag', rect: { x: 2268, y: 120, w: 32, h: 32 } });
    this.blocks.push({ type: 'castle', rect: { x: 2500, y: 240, w: 160, h: 160 } });

    // Enemies
    this.enemies.push({ rect: { x: 500, y: 368, w: 32, h: 32 }, vx: -1, dead: false });
    this.enemies.push({ rect: { x: 900, y: 368, w: 32, h: 32 }, vx: -1, dead: false });
    this.enemies.push({ rect: { x: 1200, y: 368, w: 32, h: 32 }, vx: -1, dead: false });
    this.enemies.push({ rect: { x: 1500, y: 368, w: 32, h: 32 }, vx: -1, dead: false });
  }
}

export class Player {
  rect: Rect;
  vx: number = 0;
  vy: number = 0;
  speed: number = 4;
  jumpForce: number = 11;
  gravity: number = 0.5;
  grounded: boolean = false;
  dead: boolean = false;
  win: boolean = false;

  constructor(x: number, y: number) {
    this.rect = { x, y, w: 30, h: 30 };
  }

  update(input: InputManager, level: Level) {
    if (this.dead || this.win) {
      this.vy += this.gravity;
      this.rect.y += this.vy;
      return;
    }

    if (input.isDown('ArrowLeft') || input.isDown('KeyA')) {
      this.vx = -this.speed;
    } else if (input.isDown('ArrowRight') || input.isDown('KeyD')) {
      this.vx = this.speed;
    } else {
      this.vx = 0;
    }

    if ((input.isDown('ArrowUp') || input.isDown('KeyW') || input.isDown('Space')) && this.grounded) {
      this.vy = -this.jumpForce;
      this.grounded = false;
    }

    this.vy += this.gravity;

    // Movement X
    this.rect.x += this.vx;
    // Collisions X
    for (const block of level.blocks) {
      if (checkAABB(this.rect, block.rect)) {
        if (this.vx > 0) {
          this.rect.x = block.rect.x - this.rect.w;
        } else if (this.vx < 0) {
          this.rect.x = block.rect.x + block.rect.w;
        }
        this.vx = 0;
      }
    }

    // Movement Y
    this.rect.y += this.vy;
    this.grounded = false;
    // Collisions Y
    for (const block of level.blocks) {
      if (checkAABB(this.rect, block.rect)) {
        if (this.vy > 0) {
          this.rect.y = block.rect.y - this.rect.h;
          this.grounded = true;
        } else if (this.vy < 0) {
          this.rect.y = block.rect.y + block.rect.h;
        }
        this.vy = 0;
      }

      if (block.type === 'flagpole' && checkAABB(this.rect, block.rect)) {
        this.win = true;
      }
    }

    // Check bounds
    if (this.rect.x < 0) this.rect.x = 0;
    if (this.rect.y > 600) {
      this.dead = true;
      this.vy = -10; // Death bounce
    }

    // Enemy collision
    for (const enemy of level.enemies) {
      if (!enemy.dead && checkAABB(this.rect, enemy.rect)) {
        if (this.vy > 0 && this.rect.y < enemy.rect.y) {
          // Stomp
          enemy.dead = true;
          this.vy = -5; // Bounce off enemy
        } else {
          // Hit
          this.dead = true;
          this.vy = -10;
        }
      }
    }
  }
}

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  input: InputManager;
  level: Level;
  player: Player;
  cameraX: number = 0;
  lastTime: number = 0;
  running: boolean = true;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.input = new InputManager();
    this.level = new Level();
    this.player = new Player(50, 50);
  }

  reset() {
    this.level = new Level();
    this.player = new Player(50, 50);
    this.cameraX = 0;
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  stop() {
    this.running = false;
    this.input.cleanup();
  }

  loop(time: number) {
    if (!this.running) return;
    
    const dt = (time - this.lastTime) / 1000;
    this.lastTime = time;

    this.update();
    this.draw();

    requestAnimationFrame((t) => this.loop(t));
  }

  update() {
    if (this.player.dead || this.player.win) {
      if (this.input.isDown('Enter') || this.input.isDown('Space')) {
        this.reset();
      }
    }

    this.player.update(this.input, this.level);

    // Update enemies
    for (const enemy of this.level.enemies) {
      if (enemy.dead) continue;
      enemy.rect.x += enemy.vx;
      
      // Simple enemy collision with blocks and edges
      let turn = false;
      for (const block of this.level.blocks) {
        if (checkAABB(enemy.rect, block.rect)) {
          if (enemy.vx > 0) {
            enemy.rect.x = block.rect.x - enemy.rect.w;
          } else if (enemy.vx < 0) {
            enemy.rect.x = block.rect.x + block.rect.w;
          }
          turn = true;
        }
      }
      
      // Prevent falling into pits, simple check:
      let floorFound = false;
      const testRect = { x: enemy.rect.x + (enemy.vx > 0 ? enemy.rect.w : -5), y: enemy.rect.y + enemy.rect.h + 2, w: 5, h: 5 };
      for (const block of this.level.blocks) {
        if (checkAABB(testRect, block.rect)) {
          floorFound = true;
          break;
        }
      }

      if (!floorFound || turn) {
        enemy.vx *= -1;
      }
    }

    // Camera follow player
    const targetCameraX = this.player.rect.x - this.canvas.width / 2.5;
    if (targetCameraX > this.cameraX) {
       this.cameraX = targetCameraX; // Only scroll right
    }
    if (this.cameraX < 0) this.cameraX = 0;
  }

  draw() {
    // Sky
    this.ctx.fillStyle = '#5c94fc';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.save();
    this.ctx.translate(-this.cameraX, 0);

    // Blocks
    for (const block of this.level.blocks) {
      if (block.rect.x + block.rect.w < this.cameraX || block.rect.x > this.cameraX + this.canvas.width) continue;

      if (block.type === 'ground') {
        this.ctx.fillStyle = '#c84c0c'; // Base ground brown
        this.ctx.fillRect(block.rect.x, block.rect.y, block.rect.w, block.rect.h);
        this.ctx.fillStyle = '#ffcc99'; // Top light ground detail
        this.ctx.fillRect(block.rect.x, block.rect.y, block.rect.w, 4);
      } else if (block.type === 'brick') {
        this.ctx.fillStyle = '#c84c0c'; // Brick
        this.ctx.fillRect(block.rect.x, block.rect.y, block.rect.w, block.rect.h);
        this.ctx.strokeStyle = '#000';
        this.ctx.strokeRect(block.rect.x, block.rect.y, block.rect.w, block.rect.h);
      } else if (block.type === 'mystery') {
        this.ctx.fillStyle = '#fc9838'; // Mystery
        this.ctx.fillRect(block.rect.x, block.rect.y, block.rect.w, block.rect.h);
        this.ctx.strokeStyle = '#000';
        this.ctx.strokeRect(block.rect.x, block.rect.y, block.rect.w, block.rect.h);
        // Draw '? '
        this.ctx.fillStyle = '#000';
        this.ctx.font = '20px monospace';
        this.ctx.fillText('?', block.rect.x + 10, block.rect.y + 24);
      } else if (block.type === 'pipe') {
        this.ctx.fillStyle = '#00a800'; // Pipe light green
        this.ctx.fillRect(block.rect.x, block.rect.y, block.rect.w, block.rect.h);
        this.ctx.fillStyle = '#005800'; // Pipe dark green highlight
        this.ctx.fillRect(block.rect.x + block.rect.w - 10, block.rect.y, 10, block.rect.h);
        this.ctx.strokeStyle = '#000';
        this.ctx.strokeRect(block.rect.x, block.rect.y, block.rect.w, block.rect.h);
        this.ctx.strokeRect(block.rect.x - 2, block.rect.y, block.rect.w + 4, 16); // Pipe top
      } else if (block.type === 'flagpole') {
        this.ctx.fillStyle = '#f8f8f8'; // White pole
        this.ctx.fillRect(block.rect.x, block.rect.y, block.rect.w, block.rect.h);
        this.ctx.fillStyle = '#000'; // Top ball
        this.ctx.beginPath();
        this.ctx.arc(block.rect.x + block.rect.w / 2, block.rect.y, 8, 0, Math.PI * 2);
        this.ctx.fill();
      } else if (block.type === 'flag') {
        this.ctx.fillStyle = '#00a800'; // Green flag
        this.ctx.beginPath();
        this.ctx.moveTo(block.rect.x + block.rect.w, block.rect.y);
        this.ctx.lineTo(block.rect.x, block.rect.y + block.rect.h / 2);
        this.ctx.lineTo(block.rect.x + block.rect.w, block.rect.y + block.rect.h);
        this.ctx.fill();
      } else if (block.type === 'castle') {
        this.ctx.fillStyle = '#c84c0c'; // Brick
        this.ctx.fillRect(block.rect.x, block.rect.y, block.rect.w, block.rect.h);
        this.ctx.fillStyle = '#000'; // Door
        this.ctx.fillRect(block.rect.x + block.rect.w / 2 - 20, block.rect.y + block.rect.h - 60, 40, 60);
      }
    }

    // Enemies
    for (const enemy of this.level.enemies) {
      if (enemy.rect.x + enemy.rect.w < this.cameraX || enemy.rect.x > this.cameraX + this.canvas.width) continue;
      if (enemy.dead) {
        // flat Goomba
        this.ctx.fillStyle = '#a84400'; // Brown Goomba color
        this.ctx.fillRect(enemy.rect.x, enemy.rect.y + enemy.rect.h - 10, enemy.rect.w, 10);
      } else {
        this.ctx.fillStyle = '#a84400';
        this.ctx.fillRect(enemy.rect.x, enemy.rect.y, enemy.rect.w, enemy.rect.h);
      }
    }

    // Player
    if (this.player.dead) {
       this.ctx.fillStyle = 'red';
       this.ctx.fillRect(this.player.rect.x, this.player.rect.y, this.player.rect.w, this.player.rect.h);
    } else {
      // Basic Mario shape
      this.ctx.fillStyle = 'red'; // Hat/shirt
      this.ctx.fillRect(this.player.rect.x, this.player.rect.y, this.player.rect.w, this.player.rect.h / 2);
      this.ctx.fillStyle = 'blue'; // Overalls
      this.ctx.fillRect(this.player.rect.x, this.player.rect.y + this.player.rect.h / 2, this.player.rect.w, this.player.rect.h / 2);
    }

    this.ctx.restore();

    // UI overlays
    if (this.player.dead || this.player.win) {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.fillStyle = 'white';
      this.ctx.font = '30px monospace';
      
      if (this.player.win) {
        this.ctx.fillStyle = '#fce800'; // Gold win text
        this.ctx.fillText("Level Complete!", this.canvas.width / 2 - 120, this.canvas.height / 2 - 20);
      } else {
        this.ctx.fillText("Game Over", this.canvas.width / 2 - 80, this.canvas.height / 2 - 20);
      }
      
      this.ctx.fillStyle = 'white';
      this.ctx.font = '16px monospace';
      this.ctx.fillText("Press Space to Restart", this.canvas.width / 2 - 100, this.canvas.height / 2 + 20);
    }
  }
}
