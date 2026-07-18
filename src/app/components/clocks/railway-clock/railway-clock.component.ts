import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-railway-clock',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './railway-clock.component.html',
  styleUrls: ['./railway-clock.component.css']
})
export class RailwayClockComponent implements OnChanges {
  @Input() time!: Date;

  currentHour = 0;
  currentMinute = 0;
  currentSecond = 0;

  wheelAngle = 0;
  trainX = 0;
  rodOffset = 0;

  smokeParticles: { x: number; y: number; r: number; opacity: number }[] = [];

  private readonly trackStart = 60;
  private readonly trackEnd = 740;

  ngOnChanges(changes: SimpleChanges): void {
    if (this.time) {
      this.currentHour = this.time.getHours();
      this.currentMinute = this.time.getMinutes();
      this.currentSecond = this.time.getSeconds();
      this.update();
    }
  }

  private update() {
    this.wheelAngle = this.currentSecond * 6;

    const progress = (this.currentMinute * 60 + this.currentSecond) / 3600;
    this.trainX = this.trackStart + progress * (this.trackEnd - this.trackStart);

    const frac = this.currentSecond / 60;
    this.rodOffset = Math.sin(frac * Math.PI * 2) * 6;

    this.smokeParticles = [];
    for (let i = 0; i < 8; i++) {
      const age = ((this.currentSecond * 3 + i * 4) % 24);
      const drift = Math.sin(age * 0.25 + i * 1.3) * (3 + age * 0.6);
      this.smokeParticles.push({
        x: this.trainX + 42 + drift,
        y: 252 - age * 3.2,
        r: 4 + age * 0.8,
        opacity: Math.max(0, 0.35 - age * 0.015)
      });
    }
  }

  getStationX(h: number): number {
    return this.trackStart + (h / 23) * (this.trackEnd - this.trackStart);
  }

  isCurrent(h: number): boolean {
    return h === this.currentHour;
  }

  isPast(h: number): boolean {
    return h < this.currentHour;
  }

  getSmokeX(i: number): number {
    return this.smokeParticles[i]?.x ?? 0;
  }

  getSmokeY(i: number): number {
    return this.smokeParticles[i]?.y ?? 0;
  }

  getSmokeR(i: number): number {
    return this.smokeParticles[i]?.r ?? 0;
  }

  getSmokeOpacity(i: number): number {
    return this.smokeParticles[i]?.opacity ?? 0;
  }
}
