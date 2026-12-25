import { Component, OnInit, HostListener, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { CatalogService } from '../../services/catalog.service';
import { BrandService } from '../../services/brand.service';
import { ImageUrlPipe } from '../../pipes/image-url.pipe';

@Component({
  selector: 'app-catalog-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, MatBadgeModule, MatButtonModule, MatIconModule, MatMenuModule, ImageUrlPipe],
  template: `
    <header class="tv-header" [class.scrolled]="scrolled">
      <div class="tv-top">
        <div class="tv-wrap tv-top-inner">
          <button class="tv-icon tv-burger" (click)="mobileOpen = !mobileOpen" [attr.aria-expanded]="mobileOpen" aria-label="Menu">
            <mat-icon>{{ mobileOpen ? 'close' : 'menu' }}</mat-icon>
          </button>

          <a class="tv-logo" routerLink="/">
            <img [src]="brand.logoUrl | imageUrl" [alt]="brand.name" width="42" height="42">
            <span>{{ brand.nameStart }}<em *ngIf="brand.nameAccent">{{ brand.nameAccent }}</em></span>
          </a>

          <form class="tv-search" (submit)="search(searchDesktop.value); $event.preventDefault()">
            <mat-icon>search</mat-icon>
            <input #searchDesktop type="search" placeholder="ex : crème, sérum, parfum..." aria-label="Rechercher">
            <button type="submit">Chercher</button>
          </form>

          <div class="tv-tools">
            <a class="tv-phone" *ngIf="brand.contact.phoneDisplay" [href]="'tel:' + brand.contact.phoneDisplay">
              <mat-icon>call</mat-icon>
              <span>{{ brand.contact.phoneDisplay }}</span>
            </a>
            <button class="tv-account" [matMenuTriggerFor]="profileMenu">
              <mat-icon>person_outline</mat-icon>
              <span>Compte</span>
            </button>
            <mat-menu #profileMenu="matMenu" xPosition="before">
              <button mat-menu-item routerLink="/auth/login" *ngIf="!isLoggedIn"><mat-icon>login</mat-icon> Connexion</button>
              <button mat-menu-item routerLink="/profile" *ngIf="isLoggedIn"><mat-icon>account_circle</mat-icon> Mon profil</button>
              <button mat-menu-item routerLink="/wishlist"><mat-icon>favorite_border</mat-icon> Liste de souhaits</button>
              <button mat-menu-item routerLink="/admin" *ngIf="canAccessAdmin"><mat-icon>admin_panel_settings</mat-icon> Administration</button>
              <button mat-menu-item (click)="logout()" *ngIf="isLoggedIn"><mat-icon>logout</mat-icon> Déconnexion</button>
            </mat-menu>
            <a class="tv-cart" routerLink="/cart" aria-label="Panier">
              <mat-icon [matBadge]="cartCount || null" matBadgeColor="primary" matBadgeSize="small">shopping_cart</mat-icon>
              <span>Panier</span>
            </a>
          </div>
        </div>
      </div>

      <form class="tv-search-mobile" (submit)="search(searchMobile.value); $event.preventDefault()">
        <mat-icon>search</mat-icon>
        <input #searchMobile type="search" placeholder="ex : crème, sérum, parfum..." aria-label="Rechercher">
      </form>

      <nav class="tv-nav">
        <div class="tv-wrap tv-nav-inner" [class.open]="mobileOpen">
          <a routerLink="/collection" routerLinkActive="active" (click)="mobileOpen = false">Tous les produits</a>
          <button class="tv-nav-drop" [matMenuTriggerFor]="catMenu">Catégories <mat-icon>expand_more</mat-icon></button>
          <mat-menu #catMenu="matMenu">
            <button mat-menu-item *ngFor="let cat of navTree; trackBy: trackByName"
              [routerLink]="['/collection']" [queryParams]="{ cat: cat.name }" (click)="mobileOpen = false">
              {{ cat.name }}
            </button>
          </mat-menu>
          <a routerLink="/collection" [queryParams]="{ sort: 'newest' }" (click)="mobileOpen = false">Nouveautés</a>
          <a *ngFor="let cat of shortcutCats; trackBy: trackByName"
            routerLink="/collection" [queryParams]="{ cat: cat.name }" (click)="mobileOpen = false">{{ cat.name }}</a>
          <a routerLink="/contact" routerLinkActive="active" (click)="mobileOpen = false">Contact</a>
        </div>
      </nav>
    </header>
  `,
  styles: [`
    .tv-header { position: sticky; top: 0; z-index: 1000; background: #fff; }
    .tv-header.scrolled { box-shadow: 0 4px 18px rgba(0,0,0,0.08); }
    .tv-wrap { max-width: 1200px; margin: 0 auto; padding: 0 16px; }
    .tv-top { background: #fff; }
    .tv-top-inner {
      min-height: 86px; display: grid;
      grid-template-columns: auto 1fr auto; align-items: center; gap: 24px;
    }
    .tv-logo {
      display: inline-flex; align-items: center; gap: 10px;
      text-decoration: none; color: var(--luxe-black); font-weight: 800; font-size: 1.45rem;
    }
    .tv-logo img { width: 46px; height: 46px; object-fit: cover; border-radius: 50%; }
    .tv-logo em { font-style: normal; color: var(--luxe-gold); }
    .tv-search {
      display: flex; align-items: center; gap: 8px;
      background: #f4f4f4; border-radius: 999px; padding: 0 8px 0 16px; height: 46px;
    }
    .tv-search mat-icon { color: #999; }
    .tv-search input {
      flex: 1; border: none; outline: none; background: transparent;
      font-size: 0.92rem; color: #333; min-width: 0;
    }
    .tv-search button {
      border: none; background: var(--luxe-gold); color: #fff; cursor: pointer;
      height: 34px; padding: 0 16px; border-radius: 999px; font-weight: 600; font-size: 0.78rem;
    }
    .tv-tools { display: flex; align-items: center; gap: 8px; }
    .tv-phone, .tv-account, .tv-cart {
      display: inline-flex; align-items: center; gap: 6px;
      color: #444; text-decoration: none; background: none; border: none; cursor: pointer;
      font-size: 0.82rem; padding: 8px;
    }
    .tv-phone { color: var(--luxe-gold); font-weight: 700; }
    .tv-cart mat-icon, .tv-account mat-icon, .tv-phone mat-icon { font-size: 22px; width: 22px; height: 22px; }
    .tv-icon { border: none; background: none; cursor: pointer; color: #222; display: none; }
    .tv-search-mobile { display: none; }
    .tv-nav { background: #f7f7f7; border-top: 1px solid #eee; border-bottom: 1px solid #eee; }
    .tv-nav-inner {
      display: flex; align-items: center; justify-content: center; gap: 22px; flex-wrap: wrap;
      min-height: 48px;
    }
    .tv-nav a, .tv-nav-drop {
      background: none; border: none; cursor: pointer; text-decoration: none;
      color: #444; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.6px;
      text-transform: uppercase; display: inline-flex; align-items: center; gap: 2px;
    }
    .tv-nav a:hover, .tv-nav-drop:hover, .tv-nav a.active { color: var(--luxe-gold); }
    .tv-nav-drop mat-icon { font-size: 18px; width: 18px; height: 18px; }

    @media (max-width: 960px) {
      .tv-top-inner { grid-template-columns: auto 1fr auto; min-height: 64px; gap: 8px; }
      .tv-search, .tv-phone span, .tv-account span, .tv-cart span { display: none; }
      .tv-icon, .tv-burger { display: inline-flex; }
      .tv-logo { justify-self: center; font-size: 1.15rem; }
      .tv-search-mobile {
        display: flex; align-items: center; gap: 8px;
        margin: 0 12px 10px; background: #f4f4f4; border-radius: 999px; padding: 0 14px; height: 42px;
      }
      .tv-search-mobile input { flex: 1; border: none; outline: none; background: transparent; }
      .tv-nav-inner {
        display: none; flex-direction: column; align-items: stretch; gap: 0;
        padding: 8px 16px 16px;
      }
      .tv-nav-inner.open { display: flex; }
      .tv-nav a, .tv-nav-drop { padding: 12px 0; border-bottom: 1px solid #ececec; justify-content: space-between; }
    }
  `]
})
export class CatalogHeaderComponent implements OnInit {
  cartCount = 0;
  isLoggedIn = false;
  canAccessAdmin = false;
  navTree: { name: string }[] = [];
  scrolled = false;
  mobileOpen = false;
  private destroyRef = inject(DestroyRef);

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private catalog: CatalogService,
    private router: Router,
    public brand: BrandService
  ) {}

  get shortcutCats(): { name: string }[] {
    return this.navTree.slice(0, 3);
  }

  ngOnInit() {
    this.cartService.cartItems$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(items => {
      this.cartCount = items.reduce((acc, i) => acc + i.quantity, 0);
    });
    this.authService.refreshMe();
    this.authService.currentUser$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(user => {
      this.isLoggedIn = !!user;
      this.canAccessAdmin = this.authService.canAccessAdmin;
    });
    this.catalog.getMeta().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: meta => {
        this.navTree = (meta.categories || []).filter((c) => c.name).map((root) => ({ name: root.name }));
      },
      error: () => { this.navTree = []; }
    });
  }

  trackByName(_index: number, item: { name?: string }) {
    return item?.name || _index;
  }

  @HostListener('window:scroll', [])
  onScroll() {
    this.scrolled = window.scrollY > 10;
  }

  search(term: string) {
    const q = (term || '').trim();
    this.mobileOpen = false;
    this.router.navigate(['/collection'], q ? { queryParams: { q } } : {});
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
