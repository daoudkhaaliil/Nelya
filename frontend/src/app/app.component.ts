import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule, ViewportScroller } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { CatalogHeaderComponent } from './components/catalog/catalog-header.component';
import { CatalogFooterComponent } from './components/catalog/catalog-footer.component';
import { BrandService } from './services/brand.service';

// Sections avec leur propre layout complet (sidebar admin, écrans d'auth plein écran...)
// Elles ne doivent pas hériter du header/footer de la boutique publique.
const STANDALONE_LAYOUT_PREFIXES = ['/admin', '/auth'];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, CatalogHeaderComponent, CatalogFooterComponent],
  template: `
    <app-catalog-header *ngIf="showShopChrome && brand.isCatalog"></app-catalog-header>
    <app-header *ngIf="showShopChrome && !brand.isCatalog"></app-header>
    <main [class.no-chrome]="!showShopChrome" [class.catalog]="brand.isCatalog">
      <router-outlet></router-outlet>
    </main>
    <app-catalog-footer *ngIf="showShopChrome && brand.isCatalog"></app-catalog-footer>
    <app-footer *ngIf="showShopChrome && !brand.isCatalog"></app-footer>
  `,
  styles: [`
    :host { display: block; }
    main { min-height: 70vh; }
    main.no-chrome { min-height: 100vh; }
  `]
})
export class AppComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  showShopChrome = true;

  constructor(private router: Router, private viewport: ViewportScroller, public brand: BrandService) {}

  ngOnInit() {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((e) => {
      const url = (e as NavigationEnd).urlAfterRedirects;
      this.showShopChrome = !STANDALONE_LAYOUT_PREFIXES.some(prefix => url.startsWith(prefix));
      this.scrollToTop();
    });
  }

  private scrollToTop() {
    this.viewport.scrollToPosition([0, 0]);
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
}
