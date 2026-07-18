import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Leaf {
  x: number;
  y: number;
  rotation: number;
  color: string;
  size: number;
}

@Component({
  selector: 'app-seasonal-tree',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './seasonal-tree.component.html',
  styleUrls: ['./seasonal-tree.component.css']
})
export class SeasonalTreeComponent implements OnChanges {
  @Input() time!: Date;

  currentHour = 0;
  currentMinute = 0;
  currentSecond = 0;

  season: 'spring' | 'summer' | 'autumn' | 'winter' = 'summer';
  seasonName = '';
  treeBackground = '';
  badgeColor = '';
  seasonLeafColor = '#10b981';

  leaves: Leaf[] = [];
  
  fallingLeafX = 130;
  fallingLeafY = 240;
  fallingLeafRot = 0;

  constructor() {
    this.generateLeavesPositions();
  }

  private generateLeavesPositions() {
    const clusters = [
      { cx: 70, cy: 110, rx: 30, ry: 20 },
      { cx: 185, cy: 95, rx: 30, ry: 20 },
      { cx: 125, cy: 75, rx: 25, ry: 20 },
      { cx: 115, cy: 55, rx: 20, ry: 15 },
      { cx: 50, cy: 100, rx: 15, ry: 12 },
      { cx: 200, cy: 80, rx: 15, ry: 12 }
    ];

    let seed = 42;
    const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    for (let i = 0; i < 60; i++) {
      const cluster = clusters[i % clusters.length];
      const r = random();
      const angle = random() * 2 * Math.PI;
      const dist = random();
      
      const x = cluster.cx + Math.cos(angle) * cluster.rx * dist;
      const y = cluster.cy + Math.sin(angle) * cluster.ry * dist;
      const rotation = random() * 360;
      const size = 3.5 + random() * 2.5;

      this.leaves.push({
        x: Math.round(x),
        y: Math.round(y),
        rotation: Math.round(rotation),
        color: '',
        size: parseFloat(size.toFixed(1))
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.time) {
      this.currentHour = this.time.getHours();
      this.currentMinute = this.time.getMinutes();
      this.currentSecond = this.time.getSeconds();
      this.calculateSeason();
      this.calculateFallingLeaf();
    }
  }

  private calculateSeason() {
    const h = this.currentHour;
    
    if (h >= 6 && h < 12) {
      this.season = 'spring';
      this.seasonName = 'Primavera (Mañana)';
      this.treeBackground = 'linear-gradient(to bottom, #fdf2f8, #fbcfe8)';
      this.badgeColor = 'var(--color-pink)';
      this.seasonLeafColor = '#ec4899';
    } else if (h >= 12 && h < 18) {
      this.season = 'summer';
      this.seasonName = 'Verano (Mediodía)';
      this.treeBackground = 'linear-gradient(to bottom, #ecfeff, #a5f3fc)';
      this.badgeColor = 'var(--color-secondary)';
      this.seasonLeafColor = '#10b981';
    } else if (h >= 18 && h < 24) {
      this.season = 'autumn';
      this.seasonName = 'Otoño (Tarde)';
      this.treeBackground = 'linear-gradient(to bottom, #fff7ed, #fed7aa)';
      this.badgeColor = 'var(--color-orange)';
      this.seasonLeafColor = '#f97316';
    } else {
      this.season = 'winter';
      this.seasonName = 'Invierno (Noche)';
      this.treeBackground = 'linear-gradient(to bottom, #0f172a, #1e293b)';
      this.badgeColor = '#3b82f6';
      this.seasonLeafColor = '#cbd5e1';
    }
  }

  getLeafColor(index: number): string {
    const v = index % 3;
    if (this.season === 'spring') {
      return v === 0 ? '#ec4899' : (v === 1 ? '#f472b6' : '#fbcfe8');
    } else if (this.season === 'summer') {
      return v === 0 ? '#10b981' : (v === 1 ? '#34d399' : '#059669');
    } else if (this.season === 'autumn') {
      return v === 0 ? '#ea580c' : (v === 1 ? '#eab308' : '#dc2626');
    } else {
      return v === 0 ? '#f8fafc' : (v === 1 ? '#cbd5e1' : '#e2e8f0');
    }
  }

  private calculateFallingLeaf() {
    const sec = this.currentSecond;
    const ms = this.time.getMilliseconds();
    const progress = (ms + (sec % 1) * 1000) / 1000;

    const leafIndex = sec % this.leaves.length;
    const startLeaf = this.leaves[leafIndex];

    const driftWidth = 15;
    this.fallingLeafX = startLeaf.x + Math.sin(progress * 2 * Math.PI) * driftWidth;
    this.fallingLeafY = startLeaf.y + progress * (240 - startLeaf.y);
    this.fallingLeafRot = startLeaf.rotation + progress * 360;
  }
}
