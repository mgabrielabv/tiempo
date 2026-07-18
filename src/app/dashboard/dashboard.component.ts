import { Component, signal, computed, inject, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';
import { TimeService } from '../services/time.service';

import { HourglassComponent } from '../components/clocks/hourglass/hourglass.component';
import { CandleComponent } from '../components/clocks/candle/candle.component';
import { CelestialComponent } from '../components/clocks/celestial/celestial.component';
import { FireflyWindowComponent } from '../components/clocks/firefly-window/firefly-window.component';
import { SeasonalTreeComponent } from '../components/clocks/seasonal-tree/seasonal-tree.component';
import { WaterComponent } from '../components/clocks/water/water.component';
import { LabyrinthComponent } from '../components/clocks/labyrinth/labyrinth.component';
import { LanternLakeComponent } from '../components/clocks/lantern-lake/lantern-lake.component';
import { RailwayClockComponent } from '../components/clocks/railway-clock/railway-clock.component';
import { SolarSystemComponent } from '../components/clocks/solar-system/solar-system.component';
import { FrostClockComponent } from '../components/clocks/frost-clock/frost-clock.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    HourglassComponent,
    CandleComponent,
    CelestialComponent,
    FireflyWindowComponent,
    SeasonalTreeComponent,
    WaterComponent,
    LabyrinthComponent,
    LanternLakeComponent,
    RailwayClockComponent,
    SolarSystemComponent,
    FrostClockComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private authService = inject(AuthService);
  protected timeService = inject(TimeService);
  private elementRef = inject(ElementRef);

  currentUser = this.authService.currentUser;
  simulatedTime = this.timeService.simulatedTime;
  isPlaying = this.timeService.isPlaying;
  speedMultiplier = this.timeService.speedMultiplier;

  selectedClock = signal<string>('celestial');
  isDropdownOpen = signal<boolean>(false);
  speeds = [1, 2, 5, 10, 60, 3600];
  private wasPlayingBeforeScrub = true;

  dropdownTop = '0px';
  dropdownLeft = '0px';
  dropdownWidth = '0px';

  clockOptions = [
    { value: 'hourglass', label: 'Reloj de Arena', icon: '◈' },
    { value: 'candle', label: 'Vela', icon: '◉' },
    { value: 'celestial', label: 'Cielo', icon: '☉' },
    { value: 'firefly-window', label: 'Torre de rapunzel', icon: '✦' },
    { value: 'seasonal-tree', label: ' Árbol de las Estaciones', icon: '❦' },
    { value: 'water', label: ' Agua', icon: '≈' },
    { value: 'labyrinth', label: 'PACMAN', icon: '⌘' },
    { value: 'lantern-lake', label: 'El Lago de Linternas', icon: '☽' },
    { value: 'railway-clock', label: 'Tren', icon: '♨' },
    { value: 'solar-system', label: 'El Sistema Solar', icon: '☀' },
    { value: 'frost-clock', label: 'Nieve', icon: '❄' }
  ];

  sliderValue = computed(() => {
    const date = this.simulatedTime();
    return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
  });

  formattedTime = computed(() => {
    const date = this.simulatedTime();
    const h = date.getHours().toString().padStart(2, '0');
    const m = date.getMinutes().toString().padStart(2, '0');
    const s = date.getSeconds().toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  });

  formattedDate = computed(() => {
    const date = this.simulatedTime();
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    };
    return date.toLocaleDateString('es-ES', options);
  });

  getClockIcon(value: string): string {
    const option = this.clockOptions.find(opt => opt.value === value);
    return option?.icon || '•';
  }

  getClockLabel(value: string): string {
    const option = this.clockOptions.find(opt => opt.value === value);
    return option?.label || value;
  }

  toggleDropdown() {
    if (!this.isDropdownOpen()) {
      const trigger = document.querySelector('.dropdown-trigger') as HTMLElement;
      if (trigger) {
        const rect = trigger.getBoundingClientRect();
        this.dropdownTop = (rect.bottom + 6) + 'px';
        this.dropdownLeft = rect.left + 'px';
        this.dropdownWidth = rect.width + 'px';
      }
    }
    this.isDropdownOpen.update(val => !val);
  }

  selectClock(value: string) {
    this.selectedClock.set(value);
    this.isDropdownOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const dropdown = document.querySelector('.custom-dropdown');
    const floatingDropdown = document.querySelector('.floating-dropdown');
    
    if (dropdown && !dropdown.contains(target) && floatingDropdown && !floatingDropdown.contains(target)) {
      this.isDropdownOpen.set(false);
    }
  }

  togglePlay() {
    this.isPlaying.update(val => !val);
  }

  setSpeed(speed: number) {
    this.speedMultiplier.set(speed);
    if (!this.isPlaying()) {
      this.isPlaying.set(true);
    }
  }

  resetToRealTime() {
    this.timeService.resetToCurrentTime();
  }

  onSliderStart() {
    this.wasPlayingBeforeScrub = this.isPlaying();
    this.isPlaying.set(false);
  }

  onSliderInput(event: any) {
    const val = parseInt(event.target.value, 10);
    this.timeService.setTimeOfDay(val);
  }

  onSliderEnd() {
    if (this.wasPlayingBeforeScrub) {
      this.isPlaying.set(true);
    }
  }

  onLogout() {
    this.authService.logout();
  }
}
