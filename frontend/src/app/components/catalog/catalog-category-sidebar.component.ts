import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CategoryCount } from '../../services/catalog.types';

@Component({
  selector: 'app-catalog-category-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  template: `
    <aside class="tv-side">
      <div class="tv-side-head">
        <mat-icon>menu</mat-icon>
        <span>Top catégorie</span>
      </div>
      <nav class="tv-side-list">
        <a *ngFor="let cat of visible; trackBy: trackByName"
           [routerLink]="['/collection']"
           [queryParams]="{ cat: cat.name }"
           [class.active]="active === cat.name">
          {{ cat.name }}
        </a>
        <button type="button" class="tv-side-more" *ngIf="categories.length > limit" (click)="expanded = !expanded">
          {{ expanded ? 'Moins de catégorie' : 'Plus de catégorie' }}
          <mat-icon>{{ expanded ? 'expand_less' : 'expand_more' }}</mat-icon>
        </button>
      </nav>
    </aside>
  `,
  styles: [`
    .tv-side { background: #fff; border: 1px solid rgba(0,0,0,0.07); }
    .tv-side-head {
      display: flex; align-items: center; gap: 10px;
      background: var(--luxe-black); color: #fff;
      padding: 14px 16px; font-size: 0.82rem; font-weight: 700;
      letter-spacing: 1.2px; text-transform: uppercase;
    }
    .tv-side-head mat-icon { font-size: 20px; width: 20px; height: 20px; }
    .tv-side-list { display: flex; flex-direction: column; }
    .tv-side-list a {
      display: block; padding: 12px 16px;
      color: #333; text-decoration: none; font-size: 0.9rem;
      border-bottom: 1px solid #f3f3f3;
    }
    .tv-side-list a:hover, .tv-side-list a.active { color: var(--luxe-gold); background: var(--luxe-gold-soft); }
    .tv-side-more {
      display: flex; align-items: center; justify-content: space-between;
      width: 100%; border: none; background: #fff; cursor: pointer;
      padding: 12px 16px; color: #555; font-size: 0.88rem;
    }
    .tv-side-more mat-icon { font-size: 18px; width: 18px; height: 18px; }
  `]
})
export class CatalogCategorySidebarComponent {
  @Input() categories: CategoryCount[] = [];
  @Input() active = '';
  @Input() limit = 7;
  expanded = false;

  get visible(): CategoryCount[] {
    return this.expanded ? this.categories : this.categories.slice(0, this.limit);
  }

  trackByName(_index: number, item: { name?: string }) {
    return item?.name || _index;
  }
}
