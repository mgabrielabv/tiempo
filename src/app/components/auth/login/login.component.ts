import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  loginForm: FormGroup;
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
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  onSubmit() {
    this.submitted.set(true);
    this.errorMessage.set(null);

    if (this.loginForm.invalid) {
      return;
    }

    this.loading.set(true);
    
    setTimeout(() => {
      const { username, password } = this.loginForm.value;
      const res = this.authService.login(username, password);
      
      this.loading.set(false);
      
      if (res.success) {
        this.successMessage.set(res.message);
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 800);
      } else {
        this.errorMessage.set(res.message);
      }
    }, 600);
  }
}
