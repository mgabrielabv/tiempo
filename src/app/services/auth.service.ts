import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

export interface User {
  username: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly USER_KEY = 'time_visualizer_users';
  private readonly SESSION_KEY = 'time_visualizer_session';

  currentUser = signal<User | null>(null);

  constructor(private router: Router) {
    this.loadSession();
  }

  private loadSession() {
    const session = localStorage.getItem(this.SESSION_KEY);
    if (session) {
      try {
        this.currentUser.set(JSON.parse(session));
      } catch (e) {
        localStorage.removeItem(this.SESSION_KEY);
      }
    }
  }

  isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }

  register(username: string, email: string, password: string): { success: boolean; message: string } {
    if (!username || !email || !password) {
      return { success: false, message: 'Todos los campos son obligatorios.' };
    }

    username = username.trim();
    email = email.trim();
    password = password.trim();

    if (username.length === 0 || password.length === 0) {
      return { success: false, message: 'Los campos no pueden contener solo espacios.' };
    }

    const usersStr = localStorage.getItem(this.USER_KEY);
    let users: any[] = [];
    if (usersStr) {
      try {
        users = JSON.parse(usersStr);
      } catch {
        users = [];
      }
    }

    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      return { success: false, message: 'El nombre de usuario ya está registrado.' };
    }
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, message: 'El correo electrónico ya está registrado.' };
    }

    users.push({ username, email, password });
    localStorage.setItem(this.USER_KEY, JSON.stringify(users));
    return { success: true, message: 'Registro exitoso. Ya puedes iniciar sesión.' };
  }

  login(usernameOrEmail: string, password: string): { success: boolean; message: string } {
    if (!usernameOrEmail || !password) {
      return { success: false, message: 'Por favor complete todos los campos.' };
    }

    const usersStr = localStorage.getItem(this.USER_KEY);
    if (!usersStr) {
      return { success: false, message: 'Usuario o contraseña incorrectos.' };
    }

    try {
      const users = JSON.parse(usersStr);
      const user = users.find((u: any) => 
        (u.username.toLowerCase() === usernameOrEmail.toLowerCase() || 
         u.email.toLowerCase() === usernameOrEmail.toLowerCase()) && 
        u.password === password
      );

      if (user) {
        const sessionUser: User = { username: user.username, email: user.email };
        this.currentUser.set(sessionUser);
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(sessionUser));
        return { success: true, message: 'Sesión iniciada correctamente.' };
      }
    } catch {
    }

    return { success: false, message: 'Usuario o contraseña incorrectos.' };
  }

  logout() {
    this.currentUser.set(null);
    localStorage.removeItem(this.SESSION_KEY);
    this.router.navigate(['/login']);
  }
}
