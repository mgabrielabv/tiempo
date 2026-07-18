import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-candle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './candle.component.html',
  styleUrls: ['./candle.component.css']
})
export class CandleComponent implements OnChanges {
  @Input() time!: Date;

  currentHour = 0;
  currentMinute = 0;
  currentSecond = 0;

  candleTopY = 80;
  candleBodyPath = '';
  flamePath = '';
  flameTransform = '';
  flameGlowRadius = 25;
  waxPoolRadius = 15;
  
  isWaxDropping = false;
  dropletX = 74;
  dropletY = 80;

  marks: Array<{ hour: number; y: number; x1: number; x2: number }> = [];

  constructor() {
    this.generateHourNotches();
  }

  private generateHourNotches() {
    const startY = 80;
    const endY = 265;
    const height = endY - startY;
    
    for (let h = 0; h < 24; h++) {
      const y = startY + (h / 24) * height;
      this.marks.push({
        hour: h,
        y: y,
        x1: 65,
        x2: 95
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.time) {
      this.currentHour = this.time.getHours();
      this.currentMinute = this.time.getMinutes();
      this.currentSecond = this.time.getSeconds();
      this.calculateCandleState();
    }
  }

  private calculateCandleState() {
    const totalSecondsInDay = this.currentHour * 3600 + this.currentMinute * 60 + this.currentSecond;
    const dayProgress = totalSecondsInDay / 86400;

    const bodyBaseY = 265;
    const maxIntactHeight = 185;
    const currentHeight = maxIntactHeight * (1 - dayProgress);

    this.candleTopY = bodyBaseY - currentHeight;

    this.candleBodyPath = `
      M 60,${bodyBaseY} 
      L 60,${this.candleTopY + 5} 
      Q 80,${this.candleTopY} 100,${this.candleTopY + 5} 
      L 100,${bodyBaseY} 
      Z
    `;

    const hourProgress = (this.currentMinute * 60 + this.currentSecond) / 3600;
    this.waxPoolRadius = 20 + hourProgress * 25;

    const wickTopY = this.candleTopY - 14;
    this.flamePath = `
      M 80,${wickTopY} 
      C 72,${wickTopY - 15} 70,${wickTopY - 30} 80,${wickTopY - 45} 
      C 90,${wickTopY - 30} 88,${wickTopY - 15} 80,${wickTopY} 
      Z
    `;

    this.flameTransform = `rotate(${(this.currentSecond % 2 === 0 ? 1 : -1) * (this.currentSecond % 3 === 0 ? 1.5 : 0.5)}, 80, ${wickTopY})`;
    this.flameGlowRadius = 20 + Math.sin(this.time.getTime() / 150) * 3;

    const dropCycleSec = 10;
    const timeInCycle = this.currentSecond % dropCycleSec;
    const cycleProgress = timeInCycle / dropCycleSec;

    if (cycleProgress < 0.8) {
      this.isWaxDropping = true;
      this.dropletX = 60;
      this.dropletY = this.candleTopY + cycleProgress * (bodyBaseY - this.candleTopY);
    } else {
      this.isWaxDropping = false;
    }
  }
}
