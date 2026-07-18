import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-water',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './water.component.html',
  styleUrls: ['./water.component.css']
})
export class WaterComponent implements OnChanges {
  @Input() time!: Date;

  currentHour = 0;
  currentMinute = 0;
  currentSecond = 0;

  waterSurfaceY = 260;
  waterBodyPath = '';
  
  isDropping = true;
  dropletY = 40;

  showRipple = false;
  rippleR = 0;
  rippleProgress = 0;

  floaters = Array(24).fill(0);

  private bobPhase = 0;

  ngOnChanges(changes: SimpleChanges): void {
    if (this.time) {
      this.currentHour = this.time.getHours();
      this.currentMinute = this.time.getMinutes();
      this.currentSecond = this.time.getSeconds();
      this.bobPhase = this.time.getTime() / 250;
      this.calculateWaterState();
    }
  }

  getBubbleX(index: number): number {
    const columns = 6;
    const col = index % columns;
    const row = Math.floor(index / columns);
    
    const baseStep = (148 - 52) / (columns - 1);
    let x = 52 + col * baseStep;
    
    x += (row % 2 === 0 ? 5 : -5);
    return x;
  }

  getBubbleBob(index: number): number {
    return Math.sin(this.bobPhase + index) * 3 - 2;
  }

  private calculateWaterState() {
    const min = this.currentMinute;
    const sec = this.currentSecond;
    const ms = this.time.getMilliseconds();

    const minFraction = (min * 60 + sec) / 3600;

    const tankBottom = 265;
    const tankTop = 95;
    this.waterSurfaceY = tankBottom - minFraction * (tankBottom - tankTop);

    const waveOffset = (this.time.getTime() / 150) % (2 * Math.PI);
    const waveHeight = 2.5;

    this.waterBodyPath = `
      M 42.5,${this.waterSurfaceY}
      Q 70,${this.waterSurfaceY + Math.sin(waveOffset) * waveHeight} 100,${this.waterSurfaceY}
      T 157.5,${this.waterSurfaceY}
      L 157.5,260
      C 157.5,270 148,277.5 137.5,277.5
      L 62.5,277.5
      C 52,277.5 42.5,270 42.5,260
      Z
    `;

    const progress = ms / 1000;

    const dropDuration = 0.75;
    if (progress < dropDuration) {
      this.isDropping = true;
      this.showRipple = false;
      const fallProgress = progress / dropDuration;
      this.dropletY = 35 + fallProgress * fallProgress * (this.waterSurfaceY - 35);
    } else {
      this.isDropping = false;
      this.showRipple = true;
      this.rippleProgress = (progress - dropDuration) / (1 - dropDuration);
      this.rippleR = this.rippleProgress * 25;
    }
  }
}
