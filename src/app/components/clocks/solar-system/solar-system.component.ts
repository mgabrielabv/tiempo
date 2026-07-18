import { Component, Input, OnChanges, SimpleChanges, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Star {
  x: number;
  y: number;
  r: number;
  op: number;
  dur: number;
  delay: number;
}

interface Nebula {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color: string;
  op: number;
}

interface SunParticle {
  x: number;
  y: number;
  r: number;
  op: number;
  delay: number;
  dur: number;
}

@Component({
  selector: 'app-solar-system',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './solar-system.component.html',
  styleUrls: ['./solar-system.component.css']
})
export class SolarSystemComponent implements OnInit, OnDestroy, OnChanges {
  @Input() time!: Date;

  currentHour = 0;
  currentMinute = 0;
  currentSecond = 0;

  centerX = 200;
  centerY = 200;

  sunScale = 1;

  mercuryAngle = 0;
  earthAngle = 0;
  moonAngle = 0;
  marsAngle = 0;

  mercuryX = 200;
  mercuryY = 130;
  earthX = 200;
  earthY = 80;
  moonX = 0;
  moonY = 0;
  marsX = 200;
  marsY = 30;

  stars: Star[] = [];
  nebulae: Nebula[] = [];
  sunParticles: SunParticle[] = [];

  private animationId = 0;
  private pulseStart = 0;

  constructor() {
    this.generateStars();
    this.generateNebulae();
    this.generateSunParticles();
  }

  ngOnInit(): void {
    this.pulseStart = performance.now();
    this.animatePulse();
  }

  ngOnDestroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.time) {
      this.currentHour = this.time.getHours();
      this.currentMinute = this.time.getMinutes();
      this.currentSecond = this.time.getSeconds();
      this.calculateOrbits();
    }
  }

  private animatePulse(): void {
    const now = performance.now();
    const elapsed = now - this.pulseStart;
    const pulsePhase = (elapsed % 3000) / 3000;
    this.sunScale = 1 + 0.1 * Math.sin(pulsePhase * 2 * Math.PI);
    this.animationId = requestAnimationFrame(() => this.animatePulse());
  }

  private calculateOrbits(): void {
    const sec = this.currentSecond;
    const min = this.currentMinute;
    const hr = this.currentHour;
    const ms = this.time.getMilliseconds();

    const mercuryAngle = ((sec + ms / 1000) / 60) * 2 * Math.PI - Math.PI / 2;
    this.mercuryX = this.centerX + 70 * Math.cos(mercuryAngle);
    this.mercuryY = this.centerY + 70 * Math.sin(mercuryAngle);

    const earthAngle = ((min + sec / 60) / 60) * 2 * Math.PI - Math.PI / 2;
    this.earthX = this.centerX + 120 * Math.cos(earthAngle);
    this.earthY = this.centerY + 120 * Math.sin(earthAngle);

    const moonAngle = ((sec + ms / 1000) / 60) * 2 * Math.PI;
    this.moonX = this.earthX + 12 * Math.cos(moonAngle);
    this.moonY = this.earthY + 12 * Math.sin(moonAngle);

    const marsAngle = ((hr + min / 60) / 12) * 2 * Math.PI - Math.PI / 2;
    this.marsX = this.centerX + 170 * Math.cos(marsAngle);
    this.marsY = this.centerY + 170 * Math.sin(marsAngle);
  }

  private generateStars(): void {
    let seed = 127;
    const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 65; i++) {
      this.stars.push({
        x: rng() * 400,
        y: rng() * 400,
        r: 0.5 + rng() * 1.5,
        op: 0.3 + rng() * 0.5,
        dur: 2 + rng() * 4,
        delay: rng() * 3
      });
    }
  }

  private generateNebulae(): void {
    this.nebulae = [
      { cx: 80, cy: 60, rx: 70, ry: 40, color: '#4a2a8a', op: 0.04 },
      { cx: 320, cy: 300, rx: 80, ry: 50, color: '#2a4a8a', op: 0.035 },
      { cx: 300, cy: 80, rx: 60, ry: 35, color: '#6a3a9a', op: 0.03 },
      { cx: 60, cy: 340, rx: 55, ry: 30, color: '#3a5a9a', op: 0.025 }
    ];
  }

  private generateSunParticles(): void {
    let seed = 311;
    const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 12; i++) {
      const angle = rng() * 2 * Math.PI;
      const dist = 22 + rng() * 20;
      this.sunParticles.push({
        x: 200 + dist * Math.cos(angle),
        y: 200 + dist * Math.sin(angle),
        r: 0.4 + rng() * 1,
        op: 0.1 + rng() * 0.4,
        delay: rng() * 3,
        dur: 2 + rng() * 2
      });
    }
  }

  get formattedTime(): string {
    const h = this.currentHour.toString().padStart(2, '0');
    const m = this.currentMinute.toString().padStart(2, '0');
    const s = this.currentSecond.toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }
}
