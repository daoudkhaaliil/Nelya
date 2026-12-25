import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CrudService } from '../services/crud.service';
import { CatalogService } from '../services/catalog.service';
import { CategoryCount } from '../services/catalog.types';
import { CatalogProductCardComponent } from '../components/catalog/catalog-product-card.component';
import { CatalogCategorySidebarComponent } from '../components/catalog/catalog-category-sidebar.component';
import { ImageUrlPipe } from '../pipes/image-url.pipe';
import { DEFAULT_HERO_IMAGE, SettingsService } from '../services/settings.service';
import { BrandService } from '../services/brand.service';

@Component({
  selector: 'app-catalog-home',
  standalone: true,
  imports: [CommonModule, RouterLink, CatalogProductCardComponent, CatalogCategorySidebarComponent, ImageUrlPipe],
  template: `
    <div class="tv-home">
      <div class="tv-wrap">
        <div class="tv-hero-row">
          <app-catalog-category-sidebar [categories]="categories"></app-catalog-category-sidebar>
          <div class="tv-hero-main">
            <a class="tv-hero" routerLink="/collection" [queryParams]="{ sort: 'newest' }">
              <img [src]="heroImage | imageUrl" [alt]="brand.copy.heroSubtitle || brand.name">
              <div class="tv-hero-copy">
                <span>{{ brand.copy.tagline }}</span>
                <h1>{{ brand.copy.heroTitle }}<br>{{ brand.copy.heroTitleEm }}</h1>
                <p>{{ brand.copy.heroSubtitle }}</p>
                <strong>Découvrir</strong>
              </div>
            </a>
            <div class="tv-banners" *ngIf="banners.length">
              <a *ngFor="let cat of banners; trackBy: trackByName" [routerLink]="['/collection']" [queryParams]="{ cat: cat.name }">
                <img [src]="(cat.image || heroImage) | imageUrl" [alt]="cat.name">
                <span>{{ cat.name }}</span>
              </a>
            </div>
          </div>
        </div>

        <div class="tv-mid">
          <aside class="tv-left-lists">
            <section>
              <h2>Nouveautés</h2>
              <app-catalog-product-card *ngFor="let product of newest; trackBy: trackById" [product]="product" layout="list"></app-catalog-product-card>
            </section>
            <section>
              <h2>Meilleures ventes</h2>
              <app-catalog-product-card *ngFor="let product of bestsellers; trackBy: trackById" [product]="product" layout="list"></app-catalog-product-card>
            </section>
          </aside>

          <div class="tv-right">
            <header class="tv-sec">
              <h2>Explorez notre univers</h2>
              <div class="tv-tabs">
                <button type="button" [class.active]="tab === 'featured'" (click)="tab = 'featured'">Produits à la une</button>
                <button type="button" [class.active]="tab === 'new'" (click)="tab = 'new'">Nouveautés</button>
                <button type="button" [class.active]="tab === 'best'" (click)="tab = 'best'">Meilleures ventes</button>
              </div>
            </header>
            <div class="tv-grid">
              <app-catalog-product-card *ngFor="let product of tabProducts; trackBy: trackById" [product]="product"></app-catalog-product-card>
            </div>

            <header class="tv-sec" *ngIf="categoryTabs.length">
              <h2>Catégories produits</h2>
              <div class="tv-tabs">
                <button type="button" *ngFor="let cat of categoryTabs; trackBy: trackByCatName"
                  [class.active]="activeCat === cat" (click)="activeCat = cat">{{ cat }}</button>
              </div>
            </header>
            <div class="tv-grid" *ngIf="categoryTabs.length">
              <app-catalog-product-card *ngFor="let product of categoryProducts; trackBy: trackById" [product]="product"></app-catalog-product-card>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tv-home { background: #f2f2f2; padding: 18px 0 28px; }
    .tv-wrap { max-width: 1200px; margin: 0 auto; padding: 0 16px; }
    .tv-hero-row, .tv-mid {
      display: grid;
      grid-template-columns: 260px minmax(0, 1fr);
      gap: 16px;
      align-items: start;
    }
    .tv-mid { margin-top: 18px; }
    .tv-hero {
      position: relative; display: block; overflow: hidden; background: #fff;
      min-height: 280px; text-decoration: none;
    }
    .tv-hero img { width: 100%; height: 320px; object-fit: cover; display: block; }
    .tv-hero-copy {
      position: absolute; inset: 0 auto 0 0; width: min(52%, 420px);
      padding: 36px 28px; display: flex; flex-direction: column; justify-content: center;
      background: linear-gradient(90deg, rgba(255,255,255,0.92), rgba(255,255,255,0.2));
      color: var(--luxe-black);
    }
    .tv-hero-copy span { font-size: 0.75rem; letter-spacing: 1.6px; text-transform: uppercase; font-weight: 700; color: var(--luxe-gold); }
    .tv-hero-copy h1 { margin: 8px 0; font-size: clamp(1.6rem, 3vw, 2.3rem); line-height: 1.15; color: var(--luxe-black); }
    .tv-hero-copy p { margin: 0 0 16px; color: #445; }
    .tv-hero-copy strong {
      align-self: flex-start; background: var(--luxe-gold); color: #fff;
      padding: 10px 18px; border-radius: 999px; font-size: 0.82rem; letter-spacing: 0.6px; text-transform: uppercase;
    }
    .tv-banners { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
    .tv-banners a { position: relative; display: block; overflow: hidden; min-height: 140px; background: #fff; }
    .tv-banners img { width: 100%; height: 150px; object-fit: cover; display: block; }
    .tv-banners span {
      position: absolute; left: 14px; bottom: 12px; background: rgba(0,0,0,0.72); color: #fff;
      padding: 6px 10px; font-size: 0.82rem; font-weight: 700;
    }
    .tv-left-lists section { background: #fff; border: 1px solid rgba(0,0,0,0.07); margin-bottom: 16px; }
    .tv-left-lists h2, .tv-sec h2 {
      margin: 0; padding: 14px 16px; font-size: 1rem; text-transform: uppercase; letter-spacing: 0.6px; color: #222;
    }
    .tv-sec {
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      background: #fff; border: 1px solid rgba(0,0,0,0.07); margin: 16px 0 12px;
    }
    .tv-tabs { display: flex; gap: 8px; flex-wrap: wrap; padding: 0 12px 12px; }
    .tv-tabs button {
      border: 1px solid #e5e5e5; background: #fff; cursor: pointer;
      padding: 6px 10px; font-size: 0.78rem; color: #444;
    }
    .tv-tabs button.active { background: var(--luxe-gold); border-color: var(--luxe-gold); color: #fff; }
    .tv-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
    @media (max-width: 1100px) { .tv-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    @media (max-width: 960px) {
      .tv-hero-row, .tv-mid { grid-template-columns: 1fr; }
      .tv-left-lists { display: none; }
      .tv-hero img { height: 220px; }
      .tv-hero-copy { width: 100%; background: linear-gradient(180deg, rgba(255,255,255,0.2), rgba(255,255,255,0.92)); }
    }
    @media (max-width: 640px) { .tv-grid, .tv-banners { grid-template-columns: 1fr 1fr; } }
  `]
})
export class CatalogHomeComponent implements OnInit {
  products: any[] = [];
  categories: CategoryCount[] = [];
  tab: 'featured' | 'new' | 'best' = 'featured';
  activeCat = '';
  heroImage = DEFAULT_HERO_IMAGE;
  private destroyRef = inject(DestroyRef);

  constructor(
    private crud: CrudService,
    private catalog: CatalogService,
    private settings: SettingsService,
    public brand: BrandService
  ) {}

  get banners(): CategoryCount[] {
    return this.categories.slice(0, 2);
  }

  get newest(): any[] {
    return [...this.products].slice(0, 4);
  }

  get newestGrid(): any[] {
    return this.products.slice(0, 8);
  }

  get bestsellers(): any[] {
    return [...this.products].sort((a, b) => Number(b.stock || 0) - Number(a.stock || 0)).slice(0, 4);
  }

  get featured(): any[] {
    const sale = this.products.filter((p) => Number(p.compare_price) > Number(p.price));
    return (sale.length ? sale : this.products).slice(0, 8);
  }

  get tabProducts(): any[] {
    if (this.tab === 'new') return this.newestGrid;
    if (this.tab === 'best') return this.bestsellers.concat(this.products).slice(0, 8);
    return this.featured;
  }

  get categoryTabs(): string[] {
    return this.categories.slice(0, 6).map((c) => c.name);
  }

  get categoryProducts(): any[] {
    const name = this.activeCat || this.categoryTabs[0];
    return this.products.filter((p) => p.category === name).slice(0, 8);
  }

  ngOnInit() {
    this.heroImage = this.settings.heroImage || DEFAULT_HERO_IMAGE;
    this.settings.heroImage$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((url) => {
      this.heroImage = url || DEFAULT_HERO_IMAGE;
    });
    this.crud.getPage<any>('products', { limit: 48, sort: 'newest:desc' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: page => { this.products = page.data || []; },
        error: () => {}
      });
    this.catalog.getMeta().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (meta) => {
        this.categories = meta.categories || [];
        this.activeCat = this.categories[0]?.name || '';
      },
      error: () => {}
    });
  }

  trackById(_index: number, item: { id?: string }) {
    return item?.id || _index;
  }

  trackByName(_index: number, item: { name?: string }) {
    return item?.name || _index;
  }

  trackByCatName(_index: number, item: string) {
    return item || _index;
  }
}
