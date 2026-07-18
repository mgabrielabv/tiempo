import { Injectable, signal, OnDestroy } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TimeService implements OnDestroy {
  simulatedTime = signal<Date>(new Date());
  isPlaying = signal<boolean>(true);
  speedMultiplier = signal<number>(1);
  
  private intervalId: any = null;

  constructor() {
    this.startTicker();
  }

  private startTicker() {
    const tickRateMs = 50;
    this.intervalId = setInterval(() => {
      if (this.isPlaying()) {
        const current = this.simulatedTime();
        const incrementMs = tickRateMs * this.speedMultiplier();
        const nextTime = new Date(current.getTime() + incrementMs);
        this.simulatedTime.set(nextTime);
      }
    }, tickRateMs);
  }

  setTimeOfDay(totalSeconds: number) {
    const current = this.simulatedTime();
    const target = new Date(current.getTime());
    
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);
    const ms = Math.floor((totalSeconds * 1000) % 1000);

    target.setHours(hours, minutes, seconds, ms);
    this.simulatedTime.set(target);
  }

  getSecondsOfDay(): number {
    const date = this.simulatedTime();
    return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
  }

  resetToCurrentTime() {
    this.simulatedTime.set(new Date());
    this.speedMultiplier.set(1);
    this.isPlaying.set(true);
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}
