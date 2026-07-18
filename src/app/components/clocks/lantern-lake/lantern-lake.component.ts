import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Lantern {
  x: number;
  y: number;
  rx: number;
  ry: number;
  angle: number;
  opacity: number;
  glowR: number;
}

@Component({
  selector: 'app-lantern-lake',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lantern-lake.component.html',
  styleUrls: ['./lantern-lake.component.css']
})
export class LanternLakeComponent implements OnChanges {
  @Input() time!: Date;

  currentHour = 0;
  currentMinute = 0;
  currentSecond = 0;

  hourIndices = Array(24).fill(0).map((_, i) => i);
  petalAngles = Array(8).fill(0).map((_, i) => i * 45);
  
  stars: Array<{ x: number; y: number; r: number; opacity: number }> = [];

  activeLanterns: Lantern[] = [];
  ascendingLantern: Lantern | null = null;

  private readonly GOLDEN = 0.6180339887;

  constructor() {
    this.generateStars();
  }

  private generateStars() {
    for (let i = 0; i < 25; i++) {
      this.stars.push({
        x: Math.random() * 400,
        y: Math.random() * 180,
        r: 0.6 + Math.random() * 1.2,
        opacity: 0.15 + Math.random() * 0.35
      });
    }
  }

  getHourX(hour: number): number {
    const angle = (hour / 24) * 2 * Math.PI - Math.PI / 2;
    return Math.cos(angle) * 26;
  }

  getHourY(hour: number): number {
    const angle = (hour / 24) * 2 * Math.PI - Math.PI / 2;
    return Math.sin(angle) * 26;
  }

  reflectionLength(idx: number, ry: number): number {
    return 18 + ry * 2 + Math.sin(idx * 0.5) * 5;
  }

  reflectionBob(idx: number): number {
    return Math.sin(idx * 0.6 + 1) * 2;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.time) {
      this.currentHour = this.time.getHours();
      this.currentMinute = this.time.getMinutes();
      this.currentSecond = this.time.getSeconds();
      this.updateScene();
    }
  }

  private layerFor(idx: number): { yMin: number; yMax: number; scale: number; opacity: number } {
    const band = idx % 3;
    if (band === 0) return { yMin: 60, yMax: 150, scale: 0.65, opacity: 0.55 };
    if (band === 1) return { yMin: 150, yMax: 220, scale: 0.9, opacity: 0.8 };
    return { yMin: 210, yMax: 300, scale: 1.2, opacity: 1 };
  }

  private updateScene() {
    const min = this.currentMinute;
    const sec = this.currentSecond;
    const ms = this.time.getMilliseconds();

    this.activeLanterns = [];
    const numLanterns = Math.min(min, 59);

    for (let i = 0; i < numLanterns; i++) {
      const frac = ((i + 1) * this.GOLDEN) % 1;
      const layer = this.layerFor(i);

      const x = 24 + frac * 352 + Math.sin(i * 3.1) * 8;
      const yRange = layer.yMax - layer.yMin;
      const yFrac = ((i * 0.4172) % 1);
      const y = layer.yMin + yFrac * yRange + Math.sin(i * 2.3) * 5;

      this.activeLanterns.push({
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
        rx: 4.5 * layer.scale,
        ry: 6.5 * layer.scale,
        glowR: 13 * layer.scale,
        angle: Math.sin(i * 0.7 + 0.3) * 2.5,
        opacity: layer.opacity
      });
    }

    if (sec > 0 || ms > 0) {
      const progress = (sec + ms / 1000) / 60;
      const x = 60 + progress * 280 + Math.sin(sec * 0.5 + 0.7) * 8;
      const y = 300 - progress * 90 - Math.sin(sec * 0.3 + 1.1) * 6;

      this.ascendingLantern = {
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
        rx: 5,
        ry: 7.2,
        glowR: 15,
        angle: Math.sin(sec * 0.6 + 0.2) * 1.5,
        opacity: 0.55 + progress * 0.4
      };
    } else {
      this.ascendingLantern = null;
    }
  }
}
