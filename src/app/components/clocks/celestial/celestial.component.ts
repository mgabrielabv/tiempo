import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-celestial',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './celestial.component.html',
  styleUrls: ['./celestial.component.css']
})
export class CelestialComponent implements OnChanges {
  @Input() time!: Date;

  currentHour = 0;
  currentMinute = 0;
  currentSecond = 0;

  isNight = false;
  skyGradient = '';
  celestialX = 150;
  celestialY = 160;
  sunRayTransform = 'rotate(0deg)';
  sunRaysPath = '';

  cloud1Path = '';
  cloud2Path = '';

  ponyX = 80;
  ponyY = 185;

  stars: Array<{ x: number; y: number; r: number; delay: string }> = [];

  constructor() {
    this.generateStars();
  }

  private generateStars() {
    for (let i = 0; i < 30; i++) {
      this.stars.push({
        x: Math.random() * 300,
        y: Math.random() * 120,
        r: 0.8 + Math.random() * 1.5,
        delay: `${Math.random() * 2}s`
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.time) {
      this.currentHour = this.time.getHours();
      this.currentMinute = this.time.getMinutes();
      this.currentSecond = this.time.getSeconds();
      this.calculateCelestialState();
    }
  }

  private calculateCelestialState() {
    const hour = this.currentHour;
    const min = this.currentMinute;
    const sec = this.currentSecond;

    this.isNight = hour < 6 || hour >= 18;

    const radius = 110;
    const centerX = 150;
    const centerY = 160;

    let progressFraction = 0;
    if (!this.isNight) {
      const secondsPassed = (hour - 6) * 3600 + min * 60 + sec;
      progressFraction = secondsPassed / 43200;
    } else {
      let secondsPassed = 0;
      if (hour >= 18) {
        secondsPassed = (hour - 18) * 3600 + min * 60 + sec;
      } else {
        secondsPassed = (hour + 6) * 3600 + min * 60 + sec;
      }
      progressFraction = secondsPassed / 43200;
    }

    const angleRad = Math.PI - progressFraction * Math.PI;

    this.celestialX = centerX + Math.cos(angleRad) * radius;
    this.celestialY = centerY - Math.sin(angleRad) * radius;

    if (!this.isNight) {
      this.sunRayTransform = `rotate(${sec * 6 + (this.time.getMilliseconds() / 166)}deg, ${this.celestialX}px, ${this.celestialY}px)`;
      this.sunRaysPath = '';
      for (let i = 0; i < 8; i++) {
        const rayAngle = (i * Math.PI) / 4;
        const x1 = this.celestialX + Math.cos(rayAngle) * 24;
        const y1 = this.celestialY + Math.sin(rayAngle) * 24;
        const x2 = this.celestialX + Math.cos(rayAngle) * 36;
        const y2 = this.celestialY + Math.sin(rayAngle) * 36;
        this.sunRaysPath += `M ${x1},${y1} L ${x2},${y2} `;
      }
    }

    const minFraction = (min * 60 + sec) / 3600;
    
    const cloud1X = -60 + minFraction * 420;
    this.cloud1Path = `
      M ${cloud1X},70 
      C ${cloud1X + 15},60 ${cloud1X + 35},60 ${cloud1X + 45},70 
      C ${cloud1X + 55},65 ${cloud1X + 70},70 ${cloud1X + 75},80 
      C ${cloud1X + 70},90 ${cloud1X + 10},90 ${cloud1X},80 
      Z
    `;

    const cloud2X = -100 + ((minFraction + 0.5) % 1.0) * 500;
    this.cloud2Path = `
      M ${cloud2X},40 
      C ${cloud2X + 20},30 ${cloud2X + 45},30 ${cloud2X + 60},45 
      C ${cloud2X + 70},40 ${cloud2X + 90},45 ${cloud2X + 95},55 
      C ${cloud2X + 80},65 ${cloud2X + 15},65 ${cloud2X},55 
      Z
    `;

    const decHour = hour + min / 60 + sec / 3600;

    const ponyProgress = ((hour * 60 + min) % 1440) / 1440;
    this.ponyX = 40 + ponyProgress * 220;

    if (decHour >= 5 && decHour < 7) {
      const t = (decHour - 5) / 2;
      this.skyGradient = `linear-gradient(to bottom, 
        rgba(30, 27, 75, 1) 0%, 
        rgba(99, 102, 241, ${1 - t * 0.5}) 50%, 
        rgba(251, 146, 60, ${t}) 100%)`;
    } else if (decHour >= 7 && decHour < 17) {
      this.skyGradient = `linear-gradient(to bottom, #1e40af 0%, #3b82f6 50%, #60a5fa 100%)`;
    } else if (decHour >= 17 && decHour < 19) {
      const t = (decHour - 17) / 2;
      this.skyGradient = `linear-gradient(to bottom, 
        rgba(30, 27, 75, 1) 0%, 
        rgba(124, 58, 237, ${1 - t * 0.5}) 40%, 
        rgba(244, 63, 94, ${1 - t}) 75%, 
        rgba(251, 146, 60, ${1 - t}) 100%)`;
    } else {
      this.skyGradient = `linear-gradient(to bottom, #020617 0%, #0f172a 70%, #1e293b 100%)`;
    }
  }
}
