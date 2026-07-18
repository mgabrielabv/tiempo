import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  registerForm: FormGroup;
  submitted = signal(false);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  brandIcons = Array(20).fill(0).map((_, i) => ({
    icon: i % 10,
    size: 24 + Math.random() * 80,
    x: Math.random() * 92 + 4,
    y: Math.random() * 92 + 4,
    opacity: 0.03 + Math.random() * 0.07,
    rotation: Math.random() * 360,
    delay: Math.random() * 8
  }));

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3), this.noSpacesOnlyValidator]],
      email: ['', [Validators.required, Validators.minLength(10), Validators.pattern(/.*@gmail\.com$/)]],
      password: ['', [Validators.required, Validators.minLength(6), this.noSpacesOnlyValidator]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  private noSpacesOnlyValidator(control: any) {
    if (control.value && control.value.trim().length === 0) {
      return { spacesOnly: true };
    }
    return null;
  }

  private passwordMatchValidator(g: FormGroup) {
    const password = g.get('password')?.value;
    const confirmPassword = g.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  get f() {
    return this.registerForm.controls;
  }

  onSubmit() {
    this.submitted.set(true);
    this.errorMessage.set(null);

    if (this.registerForm.invalid) {
      return;
    }

    this.loading.set(true);

    setTimeout(() => {
      const { username, email, password } = this.registerForm.value;
      const res = this.authService.register(username, email, password);
      
      this.loading.set(false);

      if (res.success) {
        this.successMessage.set(res.message);
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1200);
      } else {
        this.errorMessage.set(res.message);
      }
    }, 600);
  }
}
