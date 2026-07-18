import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Ghost {
  x: number;
  y: number;
  color: string;
  direction: number;
  scared: boolean;
}

interface PowerPellet {
  x: number;
  y: number;
}

@Component({
  selector: 'app-labyrinth',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './labyrinth.component.html',
  styleUrls: ['./labyrinth.component.css']
})
export class LabyrinthComponent implements OnChanges {
  @Input() time!: Date;

  currentHour = 0;
  currentMinute = 0;
  currentSecond = 0;

  gridSize = 15;
  cellSize = 22;
  offsetX = 25;
  offsetY = 25;

  pellets: boolean[][] = [];
  ghosts: Ghost[] = [];
  pacmanX = 0;
  pacmanY = 0;
  pacmanDirection = 0;
  mouthOpen = false;
  score = 0;

  showNextHour = false;
  nextHourText = '';
  showNextMinute = false;
  nextMinuteText = '';

  powerPellets: PowerPellet[] = [];

  private prevHour = -1;
  private prevMinute = -1;
  private hourOverlayTimer: ReturnType<typeof setTimeout> | null = null;
  private minuteOverlayTimer: ReturnType<typeof setTimeout> | null = null;

  private ghostColors = ['#ff0000', '#ffb8ff', '#00ffff', '#ffb851'];

  constructor() {
    this.initGame();
  }

  private initGame() {
    this.pellets = [];
    for (let y = 0; y < this.gridSize; y++) {
      this.pellets[y] = [];
      for (let x = 0; x < this.gridSize; x++) {
        const isWall = this.isWall(x, y);
        this.pellets[y][x] = !isWall && !this.isGhostHouse(x, y);
      }
    }

    this.pacmanX = 1;
    this.pacmanY = 1;
    this.pacmanDirection = 0;
    this.score = 0;

    this.powerPellets = [
      { x: 1, y: 1 },
      { x: this.gridSize - 2, y: 1 },
      { x: 1, y: this.gridSize - 2 },
      { x: this.gridSize - 2, y: this.gridSize - 2 }
    ];

    this.ghosts = [
      { x: 7, y: 7, color: this.ghostColors[0], direction: 0, scared: false },
      { x: 8, y: 7, color: this.ghostColors[1], direction: 1, scared: false },
      { x: 7, y: 8, color: this.ghostColors[2], direction: 2, scared: false },
      { x: 8, y: 8, color: this.ghostColors[3], direction: 3, scared: false }
    ];
  }

  isWall(x: number, y: number): boolean {
    const margin = 1;
    if (x < margin || x >= this.gridSize - margin || y < margin || y >= this.gridSize - margin) {
      return true;
    }

    const centerX = Math.floor(this.gridSize / 2);
    const centerY = Math.floor(this.gridSize / 2);
    if (x >= centerX - 2 && x <= centerX + 2 && y >= centerY - 1 && y <= centerY + 1) {
      return true;
    }

    return false;
  }

  isGhostHouse(x: number, y: number): boolean {
    const centerX = Math.floor(this.gridSize / 2);
    const centerY = Math.floor(this.gridSize / 2);
    return x >= centerX - 1 && x <= centerX + 1 && y >= centerY && y <= centerY + 2;
  }

  getCellX(x: number): number {
    return this.offsetX + x * this.cellSize;
  }

  getCellY(y: number): number {
    return this.offsetY + y * this.cellSize;
  }

  getGridIndices(): number[] {
    return Array.from({ length: this.gridSize }, (_, i) => i);
  }

  getGhostCount(): number {
    return Math.min(Math.floor(this.currentMinute / 15) + 1, 4);
  }

  getPacmanPath(): string {
    const mouthAngle = this.mouthOpen ? 35 : 5;
    const a1 = (mouthAngle * Math.PI) / 180;
    const a2 = (-mouthAngle * Math.PI) / 180;
    const r = 9;
    const x1 = r * Math.cos(a1);
    const y1 = r * Math.sin(a1);
    const x2 = r * Math.cos(a2);
    const y2 = r * Math.sin(a2);
    return `M 0,0 L ${x1},${y1} A ${r} ${r} 0 1 1 ${x2},${y2} Z`;
  }

  getGhostIndicators(): Array<{ color: string; active: boolean }> {
    const count = this.getGhostCount();
    return this.ghosts.map((g, i) => ({
      color: g.color,
      active: i < count
    }));
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.time) {
      this.currentHour = this.time.getHours();
      this.currentMinute = this.time.getMinutes();
      this.currentSecond = this.time.getSeconds();
      this.updateGame();
    }
  }

  private updateGame() {
    const sec = this.currentSecond;
    const min = this.currentMinute;
    const hour = this.currentHour;

    this.mouthOpen = sec % 2 === 0;

    const progress = sec / 60;
    const totalCells = (this.gridSize - 2) * (this.gridSize - 2);
    const pelletIndex = Math.floor(progress * totalCells);
    
    this.pacmanX = 1 + (pelletIndex % (this.gridSize - 2));
    this.pacmanY = 1 + Math.floor(pelletIndex / (this.gridSize - 2));

    if (this.pacmanX >= this.gridSize - 1) this.pacmanX = this.gridSize - 2;
    if (this.pacmanY >= this.gridSize - 1) this.pacmanY = this.gridSize - 2;

    if (!this.isWall(this.pacmanX, this.pacmanY) && !this.isGhostHouse(this.pacmanX, this.pacmanY)) {
      if (this.pellets[this.pacmanY] && this.pellets[this.pacmanY][this.pacmanX]) {
        this.pellets[this.pacmanY][this.pacmanX] = false;
        this.score++;
      }
    }

    const numGhosts = Math.min(Math.floor(min / 15) + 1, 4);
    for (let i = 0; i < numGhosts && i < this.ghosts.length; i++) {
      const ghost = this.ghosts[i];
      const ghostProgress = (sec + i * 15) / 60;
      const ghostX = 1 + ((i * 3 + Math.floor(ghostProgress * 10)) % (this.gridSize - 2));
      const ghostY = 1 + ((i * 2 + Math.floor(ghostProgress * 8)) % (this.gridSize - 2));
      
      if (!this.isWall(ghostX, ghostY) && !this.isGhostHouse(ghostX, ghostY)) {
        ghost.x = ghostX;
        ghost.y = ghostY;
      }
      ghost.direction = (ghost.direction + (sec % 2 === 0 ? 1 : -1)) % 4;
      ghost.scared = sec % 20 < 5;
    }

    if (sec === 0) {
      if (hour !== this.prevHour && this.prevHour !== -1) {
        if (this.hourOverlayTimer) clearTimeout(this.hourOverlayTimer);
        this.showNextMinute = false;
        if (this.minuteOverlayTimer) clearTimeout(this.minuteOverlayTimer);

        this.showNextHour = true;
        this.nextHourText = `HIGH SCORE! HOUR ${(hour + 1) % 24}`;
        this.hourOverlayTimer = setTimeout(() => {
          this.showNextHour = false;
          this.hourOverlayTimer = null;
        }, 2500);
      } else if (min !== this.prevMinute && this.prevMinute !== -1 && !this.showNextHour) {
        if (this.minuteOverlayTimer) clearTimeout(this.minuteOverlayTimer);

        this.showNextMinute = true;
        this.nextMinuteText = `+60 SEC`;
        this.minuteOverlayTimer = setTimeout(() => {
          this.showNextMinute = false;
          this.minuteOverlayTimer = null;
        }, 800);
      }
    }

    if (hour !== this.prevHour) this.prevHour = hour;
    if (min !== this.prevMinute) this.prevMinute = min;
  }
}
