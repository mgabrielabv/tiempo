import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-hourglass',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hourglass.component.html',
  styleUrls: ['./hourglass.component.css']
})
export class HourglassComponent implements OnChanges {
  @Input() time!: Date;

  currentHour = 0;
  currentMinute = 0;
  currentSecond = 0;

  topSandY = 40;
  bottomSandY = 300;
  dunePath = '';
  isFlowing = true;

  fallingGrains: Array<{ x: number; y: number; r: number; delay: number; duration: number; drift: number }> = [];

  constructor() {
    this.generateFallingGrains();
  }

  private generateFallingGrains() {
    this.fallingGrains = [];
    for (let i = 0; i < 25; i++) {
      this.fallingGrains.push({
        x: 120 + (Math.random() - 0.5) * 4,
        y: 168 + (Math.random() - 0.5) * 3,
        r: 0.4 + Math.random() * 1.0,
        delay: (i / 25) * 1.4,
        duration: 0.7 + Math.random() * 0.5,
        drift: (Math.random() - 0.5) * 3
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.time) {
      this.currentHour = this.time.getHours();
      this.currentMinute = this.time.getMinutes();
      this.currentSecond = this.time.getSeconds();
      this.calculateSandLevels();
    }
  }

  private calculateSandLevels() {
    const secondsPassedInHour = this.currentMinute * 60 + this.currentSecond;
    const hourRatio = secondsPassedInHour / 3600;

    this.topSandY = 40 + hourRatio * (163 - 40);
    this.bottomSandY = 300 - hourRatio * (300 - 177);

    const duneHeight = 3 + hourRatio * 22;
    const duneWidth = 5 + hourRatio * 32;
    const centerX = 120;
    const baseY = 298;

    this.dunePath = `
      M ${centerX - duneWidth},${baseY}
      Q ${centerX - duneWidth * 0.35},${baseY - duneHeight + 4}
        ${centerX - duneWidth * 0.12},${baseY - duneHeight + 1}
      Q ${centerX},${baseY - duneHeight}
        ${centerX + duneWidth * 0.12},${baseY - duneHeight + 1}
      Q ${centerX + duneWidth * 0.35},${baseY - duneHeight + 4}
        ${centerX + duneWidth},${baseY}
      Z
    `;

    this.isFlowing = hourRatio < 0.999;
  }
}
