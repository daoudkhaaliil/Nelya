import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ImageUrlPipe } from '../../pipes/image-url.pipe';
import { FormatCurrencyPipe } from '../../pipes/format-currency.pipe';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-catalog-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatSnackBarModule, ImageUrlPipe, FormatCurrencyPipe],
  template: `
    <article class="pcard" [class.list]="layout === 'list'" [routerLink]="['/products', product.id]">
      <div class="pcard-media" (mouseenter)="loadAlt()">
        <img [src]="product.image_url | imageUrl" [alt]="product.name" loading="lazy" decoding="async">
        <img *ngIf="altLoaded && secondImage" class="pcard-alt" [src]="secondImage | imageUrl" [alt]="product.name" decoding="async">
        <span class="pcard-flag new" *ngIf="isNew">Nouveau</span>
        <span class="pcard-flag sale" *ngIf="onSale">Promo</span>
        <div class="pcard-hover" *ngIf="layout !== 'list'">
          <a class="pcard-ico" [routerLink]="['/products', product.id]" (click)="$event.stopPropagation()" aria-label="Aperçu">
            <mat-icon>search</mat-icon>
          </a>
          <button class="pcard-ico" (click)="$event.stopPropagation(); addToCart()" [attr.aria-label]="'Ajouter ' + product.name + ' au panier'">
            <mat-icon>add_shopping_cart</mat-icon>
          </button>
          <button class="pcard-ico" [class.active]="wishlisted" (click)="$event.stopPropagation(); toggleWish()"
            [attr.aria-label]="wishlisted ? 'Retirer des favoris' : 'Ajouter aux favoris'">
            <mat-icon>{{ wishlisted ? 'favorite' : 'favorite_border' }}</mat-icon>
          </button>
        </div>
      </div>
      <div class="pcard-body">
        <h3 class="pcard-name">{{ product.name }}</h3>
        <div class="pcard-price">
          <strong>{{ product.price | formatCurrency }}</strong>
          <s *ngIf="onSale">{{ product.compare_price | formatCurrency }}</s>
        </div>
      </div>
    </article>
  `,
  styles: [`
    .pcard {
      cursor: pointer; background: #fff; border: 1px solid rgba(0,0,0,0.07);
      display: flex; flex-direction: column; height: 100%;
      transition: box-shadow 0.25s ease;
    }
    .pcard:hover { box-shadow: 0 8px 22px rgba(0,0,0,0.08); }
    .pcard-media { position: relative; aspect-ratio: 1 / 1; overflow: hidden; background: #fff; }
    .pcard-media img { width: 100%; height: 100%; object-fit: contain; padding: 12px; }
    .pcard-media .pcard-alt { position: absolute; inset: 0; opacity: 0; background: #fff; }
    .pcard:hover .pcard-media .pcard-alt { opacity: 1; }
    .pcard-flag {
      position: absolute; top: 10px; left: 10px; z-index: 2;
      color: #fff; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.4px;
      text-transform: uppercase; padding: 4px 8px;
    }
    .pcard-flag.new { background: var(--luxe-gold); }
    .pcard-flag.sale { background: #c0392b; left: auto; right: 10px; }
    .pcard-hover {
      position: absolute; left: 0; right: 0; bottom: 12px;
      display: flex; justify-content: center; gap: 8px;
      opacity: 0; transform: translateY(8px); transition: 0.25s ease;
    }
    .pcard:hover .pcard-hover { opacity: 1; transform: none; }
    .pcard-ico {
      width: 36px; height: 36px; border: none; border-radius: 50%;
      background: #fff; color: #333; display: grid; place-items: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.12); cursor: pointer; text-decoration: none;
    }
    .pcard-ico mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .pcard-ico:hover, .pcard-ico.active { background: var(--luxe-gold); color: #fff; }
    .pcard-body { padding: 12px 12px 16px; text-align: center; }
    .pcard-name {
      margin: 0 0 8px; font-size: 0.92rem; font-weight: 500; color: #222;
      line-height: 1.35; min-height: 2.5em;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .pcard-price { display: flex; justify-content: center; align-items: baseline; gap: 8px; flex-wrap: wrap; }
    .pcard-price strong { color: var(--luxe-gold); font-size: 0.98rem; font-weight: 800; }
    .pcard-price s { color: #999; font-size: 0.8rem; }

    .pcard.list { flex-direction: row; align-items: center; border: none; border-bottom: 1px solid #f0f0f0; }
    .pcard.list .pcard-media { width: 78px; height: 78px; aspect-ratio: auto; flex-shrink: 0; }
    .pcard.list .pcard-media img { padding: 6px; }
    .pcard.list .pcard-body { text-align: left; padding: 8px 10px; }
    .pcard.list .pcard-name { min-height: 0; font-size: 0.84rem; margin-bottom: 4px; }
    .pcard.list .pcard-price { justify-content: flex-start; }
    .pcard.list .pcard-flag { display: none; }
  `]
})
export class CatalogProductCardComponent implements OnInit {
  @Input() product: any;
  @Input() layout: 'grid' | 'list' = 'grid';
  wishlisted = false;
  altLoaded = false;

  constructor(
    private cartService: CartService,
    private wishlistService: WishlistService,
    private snackBar: MatSnackBar
  ) {}

  get onSale(): boolean {
    const current = Number(this.product?.price);
    const was = Number(this.product?.compare_price);
    return Boolean(was) && was > current;
  }

  get isNew(): boolean {
    const created = this.product?.createdAt || this.product?.created_at;
    if (!created) return false;
    return Date.now() - new Date(created).getTime() < 1000 * 60 * 60 * 24 * 45;
  }

  get secondImage(): string {
    const gallery = this.product?.images;
    if (Array.isArray(gallery) && gallery.length > 1) return gallery[1];
    return '';
  }

  ngOnInit() {
    this.wishlisted = this.wishlistService.isWishlisted(this.product?.id);
  }

  loadAlt() {
    if (this.secondImage) this.altLoaded = true;
  }

  addToCart() {
    this.cartService.addToCart(this.product);
    this.snackBar.open('Produit ajouté au panier', 'Fermer', { duration: 2500 });
  }

  toggleWish() {
    this.wishlisted = this.wishlistService.toggle(this.product.id);
    this.snackBar.open(
      this.wishlisted ? 'Ajouté à vos favoris' : 'Retiré de vos favoris',
      'Fermer',
      { duration: 2000 }
    );
  }
}
