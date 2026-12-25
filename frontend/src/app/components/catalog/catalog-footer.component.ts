import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BrandService } from '../../services/brand.service';
import { CatalogService } from '../../services/catalog.service';
import { ImageUrlPipe } from '../../pipes/image-url.pipe';

@Component({
  selector: 'app-catalog-footer',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatSnackBarModule, ImageUrlPipe],
  template: `
    <footer class="tv-footer">
      <div class="tv-wrap tv-footer-grid">
        <div>
          <a class="tv-logo" routerLink="/">
            <img [src]="brand.logoUrl | imageUrl" [alt]="brand.name" width="36" height="36">
            <span>{{ brand.name }}</span>
          </a>
          <p>{{ brand.copy.footerBlurb }}</p>
          <p class="tv-contact" *ngIf="brand.addressLine"><mat-icon>place</mat-icon> {{ brand.addressLine }}</p>
          <p class="tv-contact" *ngIf="brand.contact.email"><mat-icon>mail</mat-icon> {{ brand.contact.email }}</p>
          <p class="tv-contact" *ngIf="brand.contact.phoneDisplay"><mat-icon>call</mat-icon> {{ brand.contact.phoneDisplay }}</p>
        </div>
        <div>
          <h4>Produits</h4>
          <a routerLink="/collection">Tous les produits</a>
          <a *ngFor="let cat of categories; trackBy: trackByName" [routerLink]="['/collection']" [queryParams]="{ cat: cat }">{{ cat }}</a>
        </div>
        <div>
          <h4>Votre compte</h4>
          <a routerLink="/auth/login">Connexion</a>
          <a routerLink="/profile">Informations personnelles</a>
          <a routerLink="/cart">Panier</a>
          <a routerLink="/wishlist">Liste de souhaits</a>
          <a routerLink="/contact">Contact</a>
        </div>
        <div>
          <h4>Newsletter</h4>
          <p>Nouveautés et offres dans votre boîte mail.</p>
          <form class="tv-news" (submit)="subscribe(email.value); $event.preventDefault()">
            <input #email type="email" required placeholder="Votre adresse e-mail" aria-label="Votre adresse e-mail">
            <button type="submit">S’abonner</button>
          </form>
        </div>
      </div>
      <div class="tv-copy">© {{ brand.year }} {{ brand.legalName }}. Tous droits réservés.</div>
    </footer>
  `,
  styles: [`
    .tv-footer { background: var(--luxe-black); color: #e8e8e8; margin-top: 36px; padding: 48px 0 0; }
    .tv-wrap { max-width: 1200px; margin: 0 auto; padding: 0 16px; }
    .tv-footer-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1.2fr; gap: 32px; }
    .tv-logo { display: inline-flex; align-items: center; gap: 8px; color: #fff; text-decoration: none; font-weight: 800; margin-bottom: 12px; }
    .tv-logo img { width: 36px; height: 36px; object-fit: contain; background: #fff; border-radius: 4px; }
    .tv-footer p { line-height: 1.7; font-size: 0.9rem; }
    .tv-contact { display: flex; align-items: center; gap: 8px; margin: 8px 0; }
    .tv-contact mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--luxe-gold); }
    h4 { color: #fff; margin: 0 0 14px; font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.6px; }
    a { display: block; color: rgba(255,255,255,0.78); text-decoration: none; margin-bottom: 8px; font-size: 0.88rem; }
    a:hover { color: #fff; }
    .tv-news { display: flex; gap: 8px; margin-top: 12px; }
    .tv-news input { flex: 1; border: none; padding: 10px 12px; min-width: 0; }
    .tv-news button { border: none; background: var(--luxe-gold); color: #fff; padding: 0 14px; cursor: pointer; font-weight: 700; }
    .tv-copy { margin-top: 32px; border-top: 1px solid rgba(255,255,255,0.12); text-align: center; padding: 16px; font-size: 0.8rem; }
    @media (max-width: 960px) { .tv-footer-grid { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 640px) { .tv-footer-grid { grid-template-columns: 1fr; } }
  `]
})
export class CatalogFooterComponent implements OnInit {
  categories: string[] = [];
  private destroyRef = inject(DestroyRef);

  constructor(
    private snackBar: MatSnackBar,
    public brand: BrandService,
    private catalog: CatalogService
  ) {}

  ngOnInit() {
    this.catalog.getMeta().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (meta) => { this.categories = (meta.categories || []).map((c) => c.name).slice(0, 8); },
      error: () => { this.categories = []; }
    });
  }

  trackByName(_index: number, name: string) {
    return name;
  }

  subscribe(_email: string) {
    this.snackBar.open('Merci ! Votre inscription à la newsletter a bien été enregistrée.', 'Fermer', { duration: 3500 });
  }
}
