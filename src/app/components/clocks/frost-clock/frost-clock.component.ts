import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-frost-clock',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './frost-clock.component.html',
  styleUrls: ['./frost-clock.component.css']
})
export class FrostClockComponent implements OnChanges {
  @Input() time!: Date;

  currentHour = 0;
  currentMinute = 0;
  currentSecond = 0;

  hourMarks: Array<{ x1: number; y1: number; x2: number; y2: number; labelX: number; labelY: number }> = [];

  hourHandX = 0;
  hourHandY = -40;
  minuteHandX = 0;
  minuteHandY = -60;
  secondHandX = 0;
  secondHandY = -70;

  constructor() {
    this.generateHourMarks();
  }

  private generateHourMarks() {
    const radius = 115;
    const innerRadius = 105;
    const labelRadius = 125;

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * 2 * Math.PI - Math.PI / 2;
      this.hourMarks.push({
        x1: Math.cos(angle) * innerRadius,
        y1: Math.sin(angle) * innerRadius,
        x2: Math.cos(angle) * radius,
        y2: Math.sin(angle) * radius,
        labelX: Math.cos(angle) * labelRadius,
        labelY: Math.sin(angle) * labelRadius + 4
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.time) {
      this.currentHour = this.time.getHours();
      this.currentMinute = this.time.getMinutes();
      this.currentSecond = this.time.getSeconds();
      this.updateClock();
    }
  }

  private updateClock() {
    const hours = this.currentHour % 12;
    const minutes = this.currentMinute;
    const seconds = this.currentSecond;
    const ms = this.time.getMilliseconds();

    const hourAngle = (hours * 30 + minutes * 0.5) * Math.PI / 180;
    const hourLength = 45;
    this.hourHandX = Math.sin(hourAngle) * hourLength;
    this.hourHandY = -Math.cos(hourAngle) * hourLength;

    const minuteAngle = (minutes * 6) * Math.PI / 180;
    const minuteLength = 65;
    this.minuteHandX = Math.sin(minuteAngle) * minuteLength;
    this.minuteHandY = -Math.cos(minuteAngle) * minuteLength;

    const secondAngle = ((seconds + ms / 1000) * 6) * Math.PI / 180;
    const secondLength = 72;
    this.secondHandX = Math.sin(secondAngle) * secondLength;
    this.secondHandY = -Math.cos(secondAngle) * secondLength;
  }
}