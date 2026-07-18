import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

interface PetalData {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color: string;
  opacity: number;
}

interface FlowerData {
  x: number;
  y: number;
  angle: number;
  petals: PetalData[];
  centerColor: string;
  centerColor2: string;
  scale: number;
  fadeIn: number;
}

interface HairStrand {
  path: string;
  width: number;
  opacity: number;
}

interface LooseStrand {
  path: string;
  opacity: number;
  width: number;
}

interface FireflyDef {
  bx: number; by: number;
  fx: number; fy: number;
  ax: number; ay: number;
  px: number; py: number;
  bo: number; ff: number; fp: number;
}

interface KF {
  h: number;
  sT: [number, number, number];
  sM: [number, number, number];
  sB: [number, number, number];
  st: [number, number, number];
  sl: [number, number, number];
  lc: [number, number, number];
  hi: number;
  wg: number;
  so: number;
}

const KEYFRAMES: KF[] = [
  { h: 0,  sT: [6,10,22],    sM: [10,18,35],   sB: [15,28,48],   st: [30,40,55],   sl: [22,32,45],   lc: [8,14,28],    hi: 0.30, wg: 0.92, so: 0.45 },
  { h: 5,  sT: [10,14,28],   sM: [18,22,40],   sB: [28,34,52],   st: [36,45,60],   sl: [26,36,50],   lc: [12,18,32],   hi: 0.35, wg: 0.85, so: 0.30 },
  { h: 6,  sT: [30,20,45],   sM: [70,40,60],   sB: [170,100,75], st: [70,58,65],   sl: [55,45,52],   lc: [25,18,35],   hi: 0.55, wg: 0.45, so: 0.05 },
  { h: 8,  sT: [35,55,95],   sM: [80,120,160], sB: [150,180,210],st: [100,110,125],sl: [80,90,105],  lc: [28,40,65],   hi: 0.95, wg: 0.15, so: 0.00 },
  { h: 12, sT: [45,75,125],  sM: [100,150,190],sB: [160,195,220],st: [110,120,135],sl: [90,100,115], lc: [35,55,85],   hi: 1.00, wg: 0.08, so: 0.00 },
  { h: 17, sT: [40,60,105],  sM: [85,110,150], sB: [155,170,195],st: [105,112,128],sl: [85,92,108],  lc: [30,45,75],   hi: 0.92, wg: 0.12, so: 0.00 },
  { h: 18, sT: [45,28,55],   sM: [110,55,65],  sB: [210,130,65], st: [90,72,75],   sl: [70,55,58],   lc: [35,22,40],   hi: 0.78, wg: 0.48, so: 0.05 },
  { h: 20, sT: [16,14,32],   sM: [30,24,45],   sB: [55,38,52],   st: [48,46,58],   sl: [36,34,46],   lc: [12,12,25],   hi: 0.42, wg: 0.78, so: 0.32 },
  { h: 21, sT: [8,12,25],    sM: [14,20,38],   sB: [20,30,48],   st: [35,44,58],   sl: [26,35,48],   lc: [6,12,22],    hi: 0.33, wg: 0.88, so: 0.40 },
  { h: 24, sT: [6,10,22],    sM: [10,18,35],   sB: [15,28,48],   st: [30,40,55],   sl: [22,32,45],   lc: [8,14,28],    hi: 0.30, wg: 0.92, so: 0.45 },
];

const FIREFLIES: FireflyDef[] = [
  { bx: 85,  by: 195, fx: 0.28, fy: 0.19, ax: 14, ay: 9,  px: 0,   py: 1.3, bo: 0.45, ff: 0.75, fp: 0 },
  { bx: 218, by: 215, fx: 0.22, fy: 0.32, ax: 11, ay: 7,  px: 2.2, py: 0.6, bo: 0.38, ff: 0.6,  fp: 1.6 },
  { bx: 108, by: 275, fx: 0.18, fy: 0.25, ax: 16, ay: 11, px: 4.1, py: 3.2, bo: 0.32, ff: 0.65, fp: 3.1 },
  { bx: 198, by: 165, fx: 0.33, fy: 0.15, ax: 9,  ay: 13, px: 1.1, py: 5.3, bo: 0.42, ff: 0.85, fp: 2.2 },
  { bx: 145, by: 310, fx: 0.15, fy: 0.22, ax: 12, ay: 8,  px: 3.5, py: 2.0, bo: 0.28, ff: 0.55, fp: 4.5 },
];

@Component({
  selector: 'app-firefly-window',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './firefly-window.component.html',
  styleUrls: ['./firefly-window.component.css']
})
export class FireflyWindowComponent implements OnChanges {
  @Input() time!: Date;

  currentHour = 0;
  currentMinute = 0;
  currentSecond = 0;

  bobX = 150;
  bobY = 55;
  tracerArcPath = '';
  hairGlowOpacity = 0;
  hairStrands: HairStrand[] = [];
  loosePaths: LooseStrand[] = [];
  highlightPath = '';
  highlightOpacity = 0;
  flowerPositions: FlowerData[] = [];
  bowAngle = 0;
  bowTailSwing = 0;
  bowColor = '#d4878f';
  fireflyData: { x: number; y: number; opacity: number; r: number }[] = [];

  skyTopColor = 'rgb(6,10,22)';
  skyMidColor = 'rgb(10,18,35)';
  skyBotColor = 'rgb(15,28,48)';
  stoneColor = 'rgb(30,40,55)';
  stoneDarkColor = 'rgb(21,28,38)';
  stoneLineColor = 'rgb(22,32,45)';
  sillColor = 'rgb(50,65,85)';
  sillDarkColor = 'rgb(38,50,68)';
  landscapeColor = 'rgb(8,14,28)';
  starOpacity = 0.45;
  windowGlowOpacity = 0.92;
  hairIntensity = 0.3;

  private bp0: [number, number] = [0, 0];
  private bp1: [number, number] = [0, 0];
  private bp2: [number, number] = [0, 0];
  private bp3: [number, number] = [0, 0];

  private readonly AX = 150;
  private readonly AY = 55;

  ngOnChanges(changes: SimpleChanges): void {
    if (this.time) {
      this.currentHour = this.time.getHours();
      this.currentMinute = this.time.getMinutes();
      this.currentSecond = this.time.getSeconds();
      this.calculateState();
    }
  }

  private calculateState(): void {
    const sec = this.currentSecond;
    const min = this.currentMinute;
    const ms = this.time.getMilliseconds();

    const totalSecInHour = min * 60 + sec;
    const minRatio = totalSecInHour / 3600;
    const timeSec = sec + ms / 1000;

    const Lbase = 90 + this.currentHour * 2.5;
    const L = Lbase + minRatio * 120;

    const maxAngle = 0.35;
    const theta = maxAngle * Math.sin(timeSec * Math.PI);

    this.bobX = this.AX + L * Math.sin(theta);
    this.bobY = this.AY + L * Math.cos(theta);

    const x1 = this.AX + L * Math.sin(-maxAngle);
    const y1 = this.AY + L * Math.cos(-maxAngle);
    const x2 = this.AX + L * Math.sin(maxAngle);
    const y2 = this.AY + L * Math.cos(maxAngle);
    this.tracerArcPath = `M ${x1},${y1} A ${L} ${L} 0 0 1 ${x2},${y2}`;

    const secFrac = ms / 1000;
    this.hairGlowOpacity = 0.06 + 0.22 * Math.pow(1 - secFrac, 2.5);

    this.bowAngle = theta * (180 / Math.PI) * 0.4;
    this.bowTailSwing = 3 * Math.sin(timeSec * Math.PI * 0.8);

    this.computePalette();
    this.computeBezier();
    this.computeStrands();
    this.computeLooseStrands(timeSec);
    this.computeHighlight(ms);
    this.computeFlowers(timeSec);
    this.computeFireflies(timeSec);
    this.computeBowColor();
  }

  private computePalette(): void {
    const hf = this.currentHour + this.currentMinute / 60 + this.currentSecond / 3600;
    let i = 0;
    while (i < KEYFRAMES.length - 2 && KEYFRAMES[i + 1].h <= hf) i++;
    const a = KEYFRAMES[i];
    const b = KEYFRAMES[i + 1];
    const t = Math.max(0, Math.min(1, (hf - a.h) / (b.h - a.h)));

    this.skyTopColor = this.lc(a.sT, b.sT, t);
    this.skyMidColor = this.lc(a.sM, b.sM, t);
    this.skyBotColor = this.lc(a.sB, b.sB, t);
    this.stoneColor = this.lc(a.st, b.st, t);
    this.stoneDarkColor = this.darken(this.stoneColor, 0.72);
    this.stoneLineColor = this.lc(a.sl, b.sl, t);
    this.sillColor = this.lighten(this.stoneColor, 1.25);
    this.sillDarkColor = this.darken(this.sillColor, 0.82);
    this.landscapeColor = this.lc(a.lc, b.lc, t);
    this.starOpacity = a.so + (b.so - a.so) * t;
    this.windowGlowOpacity = a.wg + (b.wg - a.wg) * t;
    this.hairIntensity = a.hi + (b.hi - a.hi) * t;
  }

  private computeBezier(): void {
    this.bp0 = [this.AX, this.AY];
    this.bp3 = [this.bobX, this.bobY];

    const dx = this.bp3[0] - this.bp0[0];
    const dy = this.bp3[1] - this.bp0[1];
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    const w1 = len * 0.07;
    const w2 = -len * 0.055;

    this.bp1 = [this.bp0[0] + dx * 0.33 + nx * w1, this.bp0[1] + dy * 0.33 + ny * w1];
    this.bp2 = [this.bp0[0] + dx * 0.66 + nx * w2, this.bp0[1] + dy * 0.66 + ny * w2];
  }

  private computeStrands(): void {
    const mainPath = this.bezStr(0, 0);
    const [nx, ny] = this.normalAt(0.5);

    this.hairStrands = [
      { path: mainPath, width: 6, opacity: 0.92 },
      { path: this.bezStr(-2.5, 0), width: 3.5, opacity: 0.55 },
      { path: this.bezStr(2, 0), width: 4, opacity: 0.5 },
      { path: this.bezStr(-0.8, 0), width: 1.5, opacity: 0.35 },
    ];
  }

  private computeLooseStrands(timeSec: number): void {
    const swing1 = 0.18 * Math.sin(timeSec * Math.PI * 1.3 + 0.8);
    const swing2 = 0.14 * Math.sin(timeSec * Math.PI * 0.7 + 2.1);
    const swing3 = 0.11 * Math.sin(timeSec * Math.PI * 1.1 + 3.5);

    const p1 = this.bezierAt(0.14);
    const d1 = this.derivAt(0.14);
    const n1 = this.perp(d1);
    const len1 = 22;
    const ctrl1x = p1.x + n1[0] * (len1 * 0.5 + swing1 * 12);
    const ctrl1y = p1.y + n1[1] * (len1 * 0.5 + swing1 * 12);
    const end1x = p1.x + n1[0] * len1;
    const end1y = p1.y + n1[1] * len1;

    const p2 = this.bezierAt(0.82);
    const d2 = this.derivAt(0.82);
    const n2 = this.perp(d2);
    const len2 = 28;
    const ctrl2x = p2.x + n2[0] * (len2 * 0.5 + swing2 * 14);
    const ctrl2y = p2.y + n2[1] * (len2 * 0.5 + swing2 * 14);
    const end2x = p2.x + n2[0] * len2;
    const end2y = p2.y + n2[1] * len2;

    const p3 = this.bezierAt(0.48);
    const d3 = this.derivAt(0.48);
    const n3 = this.perp(d3);
    const len3 = 18;
    const ctrl3x = p3.x - n3[0] * (len3 * 0.5 + swing3 * 10);
    const ctrl3y = p3.y - n3[1] * (len3 * 0.5 + swing3 * 10);
    const end3x = p3.x - n3[0] * len3;
    const end3y = p3.y - n3[1] * len3;

    this.loosePaths = [
      { path: `M ${p1.x.toFixed(1)},${p1.y.toFixed(1)} Q ${ctrl1x.toFixed(1)},${ctrl1y.toFixed(1)} ${end1x.toFixed(1)},${end1y.toFixed(1)}`, opacity: 0.38, width: 1.2 },
      { path: `M ${p2.x.toFixed(1)},${p2.y.toFixed(1)} Q ${ctrl2x.toFixed(1)},${ctrl2y.toFixed(1)} ${end2x.toFixed(1)},${end2y.toFixed(1)}`, opacity: 0.32, width: 1 },
      { path: `M ${p3.x.toFixed(1)},${p3.y.toFixed(1)} Q ${ctrl3x.toFixed(1)},${ctrl3y.toFixed(1)} ${end3x.toFixed(1)},${end3y.toFixed(1)}`, opacity: 0.28, width: 0.8 },
    ];
  }

  private computeHighlight(ms: number): void {
    const secFrac = ms / 1000;
    const ht = ((this.currentSecond + secFrac) * 0.12) % 1.0;
    const ht2 = Math.min(ht + 0.08, 1.0);
    const h1 = this.bezierAt(ht);
    const h2 = this.bezierAt(ht2);
    this.highlightPath = `M ${h1.x.toFixed(1)},${h1.y.toFixed(1)} L ${h2.x.toFixed(1)},${h2.y.toFixed(1)}`;
    this.highlightOpacity = 0.12 + 0.3 * Math.pow(1 - secFrac, 2);
  }

  private computeFlowers(timeSec: number): void {
    this.flowerPositions = [];
    const n = this.currentHour;
    if (n === 0) return;

    const timeIntoHour = this.currentMinute * 60 + this.currentSecond;

    const palette = [
      { petal: '#fde68a', c1: '#b8860b', c2: '#f0d060' },
      { petal: '#fef9ef', c1: '#c9a050', c2: '#fff5e0' },
      { petal: '#fecdd3', c1: '#c07080', c2: '#ffd0d8' },
      { petal: '#ede9fe', c1: '#9a80b8', c2: '#e0d8f0' },
      { petal: '#d1fae5', c1: '#6aaa8a', c2: '#c0f0d8' },
      { petal: '#fef3c7', c1: '#c8960c', c2: '#ffe8a0' },
    ];

    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.45 : 0.07 + (i / (n - 1)) * 0.82;
      const pt = this.bezierAt(t);
      const dv = this.derivAt(t);
      const angle = Math.atan2(dv.y, dv.x) * (180 / Math.PI);

      const p = palette[i % palette.length];
      const scale = 0.82 + 0.36 * Math.sin(i * 1.7 + 0.5);
      const isNewest = i === n - 1;
      const fadeIn = isNewest ? Math.min(1, timeIntoHour / 90) : 1;

      this.flowerPositions.push({
        x: pt.x,
        y: pt.y,
        angle,
        petals: this.makePetals(p.petal, scale),
        centerColor: p.c1,
        centerColor2: p.c2,
        scale,
        fadeIn,
      });
    }
  }

  private computeFireflies(timeSec: number): void {
    this.fireflyData = [];
    const vis = Math.max(0, 1 - this.hairIntensity);
    if (vis < 0.02) return;

    for (const fd of FIREFLIES) {
      const x = fd.bx + fd.ax * Math.sin(timeSec * fd.fx + fd.px);
      const y = fd.by + fd.ay * Math.sin(timeSec * fd.fy + fd.py);
      const flicker = Math.pow(Math.sin(timeSec * fd.ff + fd.fp), 2);
      const opacity = fd.bo * vis * (0.3 + 0.7 * flicker);
      if (opacity > 0.01) {
        this.fireflyData.push({ x, y, opacity, r: 1.2 });
      }
    }
  }

  private computeBowColor(): void {
    const n = this.flowerPositions.length;
    this.bowColor = n > 0 ? this.flowerPositions[n - 1].petals[0].color : '#d4878f';
  }

  private makePetals(color: string, scale: number): PetalData[] {
    const petals: PetalData[] = [];
    const count = 5;
    const dist = 3.5 * scale;
    for (let j = 0; j < count; j++) {
      const a = (j / count) * Math.PI * 2 - Math.PI / 2;
      petals.push({
        cx: Math.cos(a) * dist,
        cy: Math.sin(a) * dist,
        rx: 2.4 * scale,
        ry: 1.3 * scale,
        color,
        opacity: 0.82,
      });
    }
    return petals;
  }

  private bezStr(offset: number, _extra: number): string {
    const nx = this.normalAt(0.5)[0];
    const ny = this.normalAt(0.5)[1];
    const ox = nx * offset;
    const oy = ny * offset;
    return `M ${(this.bp0[0] + ox).toFixed(1)},${(this.bp0[1] + oy).toFixed(1)} C ${(this.bp1[0] + ox).toFixed(1)},${(this.bp1[1] + oy).toFixed(1)} ${(this.bp2[0] + ox).toFixed(1)},${(this.bp2[1] + oy).toFixed(1)} ${(this.bp3[0] + ox).toFixed(1)},${(this.bp3[1] + oy).toFixed(1)}`;
  }

  private bezierAt(t: number): { x: number; y: number } {
    const mt = 1 - t;
    return {
      x: mt * mt * mt * this.bp0[0] + 3 * mt * mt * t * this.bp1[0] + 3 * mt * t * t * this.bp2[0] + t * t * t * this.bp3[0],
      y: mt * mt * mt * this.bp0[1] + 3 * mt * mt * t * this.bp1[1] + 3 * mt * t * t * this.bp2[1] + t * t * t * this.bp3[1],
    };
  }

  private derivAt(t: number): { x: number; y: number } {
    const mt = 1 - t;
    return {
      x: 3 * mt * mt * (this.bp1[0] - this.bp0[0]) + 6 * mt * t * (this.bp2[0] - this.bp1[0]) + 3 * t * t * (this.bp3[0] - this.bp2[0]),
      y: 3 * mt * mt * (this.bp1[1] - this.bp0[1]) + 6 * mt * t * (this.bp2[1] - this.bp1[1]) + 3 * t * t * (this.bp3[1] - this.bp2[1]),
    };
  }

  private normalAt(t: number): [number, number] {
    const d = this.derivAt(t);
    const len = Math.sqrt(d.x * d.x + d.y * d.y) || 1;
    return [-d.y / len, d.x / len];
  }

  private perp(d: { x: number; y: number }): [number, number] {
    const len = Math.sqrt(d.x * d.x + d.y * d.y) || 1;
    return [-d.y / len, d.x / len];
  }

  private lc(a: [number, number, number], b: [number, number, number], t: number): string {
    return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
  }

  private darken(color: string, factor: number): string {
    const m = color.match(/rgb\((\d+),(\d+),(\d+)\)/);
    if (!m) return color;
    return `rgb(${Math.round(+m[1] * factor)},${Math.round(+m[2] * factor)},${Math.round(+m[3] * factor)})`;
  }

  private lighten(color: string, factor: number): string {
    const m = color.match(/rgb\((\d+),(\d+),(\d+)\)/);
    if (!m) return color;
    return `rgb(${Math.min(255, Math.round(+m[1] * factor))},${Math.min(255, Math.round(+m[2] * factor))},${Math.min(255, Math.round(+m[3] * factor))})`;
  }
}
