import {
  BRAND_CONFIG,
  CATEGORIES,
  COLLECTOR_REVIEWS,
  PRODUCTS,
  formatPrice,
  formatTotals,
  type ArtifactId,
  type CurrencyCode,
  type ProductCategory,
  type ProductId,
  type SortOption,
  type StoreProduct,
} from '../data/products';
import { nocturneAudio } from '../audio/sound';

export interface StoreCallbacks {
  onEnterShop: () => void;
  onSelectCategory: (index: number, openDrawer: boolean) => void;
  onStepPedestal: (dir: -1 | 1) => void;
  onCloseInspect: () => void;
  onAddToTrunk: (product: StoreProduct, sourceEl?: HTMLElement) => void;
  onJumpTo3D: (id: ArtifactId) => void;
  onOwlCheckout: () => void;
}

interface CartItem {
  product: StoreProduct;
  qty: number;
}

const HERO_PRODUCTS = PRODUCTS.filter((p) => p.featuredInHero);

export class StoreUI {
  private readonly heroUiRoot: HTMLElement;
  private readonly storeRoot: HTMLElement;
  private readonly callbacks: StoreCallbacks;

  private activeHeroIndex = 0;
  private inspectOpen = false;
  private cartOpen = false;
  private owlOpen = false;
  private quickViewOpen = false;
  private introVisible = true;

  private cart: CartItem[] = [];
  private wishlist = new Set<ProductId>();
  private selectedCategory: ProductCategory = 'All';
  private searchQuery = '';
  private sortBy: SortOption = 'featured';
  private currency: CurrencyCode = 'GAL';
  private winterOnly = false;
  private wishlistOnly = false;
  private bakedThumbnails = new Map<ProductId, string>();
  private revealObserver: IntersectionObserver | null = null;

  // Cached DOM references
  private introEl!: HTMLElement;
  private soundBtn!: HTMLButtonElement;
  private wishlistCountEl!: HTMLSpanElement;
  private wishlistBtn!: HTMLButtonElement;
  private trunkBtn!: HTMLButtonElement;
  private trunkBadge!: HTMLSpanElement;
  private chipButtons: HTMLButtonElement[] = [];
  private activeLabelEl!: HTMLElement;
  private drawerEl!: HTMLElement;
  private cartOverlayEl!: HTMLElement;
  private cartBodyEl!: HTMLElement;
  private cartSubtotalEl!: HTMLElement;
  private owlBtnEl!: HTMLButtonElement;
  private owlOverlayEl!: HTMLElement;
  private quickViewOverlayEl!: HTMLElement;
  private quickViewContentEl!: HTMLElement;

  private catalogGridEl!: HTMLElement;
  private catalogCountEl!: HTMLElement;
  private filterBtns: HTMLButtonElement[] = [];
  private currencyBtns: HTMLButtonElement[] = [];
  private searchInputEl!: HTMLInputElement;
  private sortSelectEl!: HTMLSelectElement;

  constructor(heroUiRoot: HTMLElement, storeRoot: HTMLElement, callbacks: StoreCallbacks) {
    this.heroUiRoot = heroUiRoot;
    this.storeRoot = storeRoot;
    this.callbacks = callbacks;

    this.renderHeroShell();
    this.renderStorefrontShell();
    this.bindEvents();
    this.syncChips();
    this.syncCartUI();
    this.syncWishlistBadge();
    this.renderCatalogGrid();
    this.setupScrollReveals();
  }

  public setProductThumbnails(map: Map<ProductId, string>): void {
    this.bakedThumbnails = map;
    this.renderCatalogGrid();
    this.updateWinterThumbnails();
    this.syncCartUI();
  }

  private renderProductMedia(p: StoreProduct, extraClass = ''): string {
    const png = this.bakedThumbnails.get(p.id);
    if (png) {
      return `<img src="${png}" alt="${p.name}" class="baked-3d-thumb ${extraClass}" loading="lazy" decoding="async" />`;
    }
    return p.artworkSvg;
  }

  private updateWinterThumbnails(): void {
    const winterProducts = PRODUCTS.filter((p) => p.winterEdit).slice(0, 4);
    const thumbEls = this.storeRoot.querySelectorAll('.winter-thumb');
    thumbEls.forEach((el, i) => {
      if (winterProducts[i]) {
        el.innerHTML = this.renderProductMedia(winterProducts[i]);
      }
    });
  }

  private setupScrollReveals(): void {
    if (this.revealObserver) {
      this.revealObserver.disconnect();
    }
    this.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            this.revealObserver?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );

    const targets = this.storeRoot.querySelectorAll('.store-section, .product-card, .review-card, .winter-mini-card');
    targets.forEach((el) => {
      el.classList.add('reveal-on-scroll');
      this.revealObserver?.observe(el);
    });
  }

  public triggerTrunkPopExternal(): void {
    this.triggerTrunkPop();
  }

  public getTrunkElement(): HTMLElement {
    return this.trunkBtn;
  }

  private renderHeroShell(): void {
    this.heroUiRoot.innerHTML = `
      <!-- Fixed luxury glass header (compact & safe on 390×844 mobile) -->
      <header class="site-header" aria-label="Store Header">
        <div class="header-left">
          <a href="#hero-section" class="brand-lockup" aria-label="NOCTURNE Home">
            <span class="brand-name">${BRAND_CONFIG.storeName}</span>
            <span class="brand-tagline">${BRAND_CONFIG.storeTagline}</span>
          </a>
          <span class="demo-pill" title="${BRAND_CONFIG.demoLabel}">
            <span class="demo-dot" aria-hidden="true"></span>
            <span class="demo-text-full">${BRAND_CONFIG.demoLabel}</span>
            <span class="demo-text-short">${BRAND_CONFIG.demoShortLabel}</span>
          </span>
        </div>

        <div class="header-actions">
          <button id="btn-sound" class="icon-pill" type="button" aria-pressed="false" aria-label="Toggle sound effects">
            <span class="sound-icon" aria-hidden="true">🔇</span>
            <span class="pill-label">Sound</span>
          </button>

          <button id="btn-wishlist" class="icon-pill wishlist-pill" type="button" aria-label="Saved wishlist items">
            <span aria-hidden="true">♡</span>
            <span id="wishlist-count" class="mini-count">0</span>
          </button>

          <button id="btn-trunk" class="trunk-pill" type="button" aria-label="Open Shopping Trunk">
            <span class="trunk-glyph" aria-hidden="true">✦</span>
            <span class="trunk-label">Trunk</span>
            <span id="trunk-count" class="trunk-count">0</span>
          </button>
        </div>
      </header>

      <!-- Subtle browse hint -->
      <div id="browse-hint" class="browse-hint">
        <span>Swipe or tap an artifact to inspect</span>
      </div>

      <!-- Bottom hero dock -->
      <div class="bottom-dock">
        <div class="dock-top-row">
          <button id="btn-prev" class="nav-arrow" type="button" aria-label="Previous artifact">‹</button>
          <div id="active-caption" class="active-caption">
            <span class="caption-index">01 / 05</span>
            <span class="caption-title">The Elder Wand</span>
          </div>
          <button id="btn-next" class="nav-arrow" type="button" aria-label="Next artifact">›</button>
        </div>

        <div class="chip-rail-wrap">
          <nav class="chip-rail" aria-label="Hero 3D artifacts">
            ${HERO_PRODUCTS.map(
              (p, idx) => `
              <button
                class="artifact-chip${idx === 0 ? ' is-active' : ''}"
                type="button"
                data-hero-index="${idx}"
              >
                <span class="chip-dot" style="background:${p.accentColor}"></span>
                <span>${p.shortName}</span>
              </button>
            `,
            ).join('')}
          </nav>
        </div>

        <a href="#catalog-section" class="scroll-cue" aria-label="Scroll to full catalog">
          <span>${BRAND_CONFIG.scrollCueText}</span>
          <span class="scroll-cue-arrow" aria-hidden="true">↓</span>
        </a>
      </div>

      <!-- Warm-glass Product Inspect Drawer (Hero 3D items) -->
      <aside id="inspect-drawer" class="inspect-drawer" aria-hidden="true" aria-label="Artifact details"></aside>

      <!-- Slide-out Shopping Trunk (Cart Drawer) -->
      <div id="cart-overlay" class="drawer-backdrop" aria-hidden="true">
        <aside class="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping Trunk">
          <div class="cart-header">
            <div>
              <p class="cart-eyebrow">NOCTURNE · SELECTION</p>
              <h2 class="cart-title">Your Trunk</h2>
            </div>
            <button id="btn-close-cart" class="close-btn" type="button" aria-label="Close Trunk">✕</button>
          </div>

          <div id="cart-body" class="cart-body"></div>

          <div class="cart-footer">
            <div id="cart-subtotal" class="cart-subtotal"></div>
            <button id="btn-owl-post" class="btn-primary btn-owl" type="button">
              Send by Owl Post (Demo Checkout)
            </button>
            <p class="cart-disclaimer">${BRAND_CONFIG.demoLabel}</p>
          </div>
        </aside>
      </div>

      <!-- Product Quick View Modal (Catalog cards) -->
      <div id="quickview-overlay" class="modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true">
        <div id="quickview-content" class="quickview-card"></div>
      </div>

      <!-- Owl Post Confirmation Overlay (orphan-free wrap) -->
      <div id="owl-overlay" class="owl-overlay" aria-hidden="true" role="dialog" aria-modal="true">
        <div class="owl-card">
          <div class="owl-seal" aria-hidden="true">✉</div>
          <h2 class="owl-title">${BRAND_CONFIG.owlPostTitle}</h2>
          <p class="owl-subtitle">${BRAND_CONFIG.owlPostSubtitle}</p>
          <p class="owl-note">${BRAND_CONFIG.owlPostNote}</p>
          <div class="owl-actions">
            <a
              href="${BRAND_CONFIG.whatsappUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-primary owl-build-btn"
            >
              <span>Want a 3D store like this?</span>
              <span class="nowrap">→ ${BRAND_CONFIG.buildWithMeCta}</span>
            </a>
            <div class="owl-sub-actions">
              <a
                href="${BRAND_CONFIG.portfolioUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-ghost"
              >
                @jayasurya.era ↗
              </a>
              <button id="btn-owl-close" class="btn-ghost" type="button">
                Back to Showroom
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Cinematic Landing Intro Overlay -->
      <section id="intro-overlay" class="intro-overlay" aria-label="Welcome to Nocturne">
        <div class="intro-content">
          <p class="intro-eyebrow">${BRAND_CONFIG.introEyebrow}</p>
          <h1 class="intro-title">${BRAND_CONFIG.introHeadline}</h1>
          <p class="intro-subtitle">${BRAND_CONFIG.introSubline}</p>
          <button id="btn-enter" class="btn-primary intro-cta" type="button">
            ${BRAND_CONFIG.introCta}
          </button>
          <div class="intro-meta">
            <span>${BRAND_CONFIG.demoLabel}</span>
            <span class="meta-sep">·</span>
            <a href="${BRAND_CONFIG.portfolioUrl}" target="_blank" rel="noopener noreferrer">
              ${BRAND_CONFIG.creatorPillText}
            </a>
          </div>
        </div>
      </section>
    `;

    this.introEl = this.heroUiRoot.querySelector('#intro-overlay')!;
    this.soundBtn = this.heroUiRoot.querySelector('#btn-sound')!;
    this.wishlistBtn = this.heroUiRoot.querySelector('#btn-wishlist')!;
    this.wishlistCountEl = this.heroUiRoot.querySelector('#wishlist-count')!;
    this.trunkBtn = this.heroUiRoot.querySelector('#btn-trunk')!;
    this.trunkBadge = this.heroUiRoot.querySelector('#trunk-count')!;
    this.chipButtons = Array.from(this.heroUiRoot.querySelectorAll('.artifact-chip'));
    this.activeLabelEl = this.heroUiRoot.querySelector('#active-caption')!;
    this.drawerEl = this.heroUiRoot.querySelector('#inspect-drawer')!;
    this.cartOverlayEl = this.heroUiRoot.querySelector('#cart-overlay')!;
    this.cartBodyEl = this.heroUiRoot.querySelector('#cart-body')!;
    this.cartSubtotalEl = this.heroUiRoot.querySelector('#cart-subtotal')!;
    this.owlBtnEl = this.heroUiRoot.querySelector('#btn-owl-post')!;
    this.owlOverlayEl = this.heroUiRoot.querySelector('#owl-overlay')!;
    this.quickViewOverlayEl = this.heroUiRoot.querySelector('#quickview-overlay')!;
    this.quickViewContentEl = this.heroUiRoot.querySelector('#quickview-content')!;
  }

  private renderStorefrontShell(): void {
    const marqueeTrack = [...BRAND_CONFIG.marqueeItems, ...BRAND_CONFIG.marqueeItems]
      .map((item) => `<span class="marquee-item"><span class="m-star">✦</span>${item}</span>`)
      .join('');

    const winterProducts = PRODUCTS.filter((p) => p.winterEdit).slice(0, 4);

    this.storeRoot.innerHTML = `
      <!-- 1. Antique-Gold Marquee Trust Ribbon -->
      <div class="marquee-band" aria-label="Store highlights">
        <div class="marquee-track">${marqueeTrack}</div>
      </div>

      <!-- 2. Full Shop Catalog -->
      <section id="catalog-section" class="store-section catalog-section">
        <div class="section-head">
          <p class="section-eyebrow">CURATED ARCHIVE · 16 ARTIFACTS</p>
          <h2 class="section-title">The Nocturne Atelier</h2>
          <p class="section-sub">Tap any piece for details, toggle currencies seamlessly, or launch the live 3D pedestal viewer on signature relics.</p>
        </div>

        <!-- Sticky Refined Glass Filter Bar -->
        <div class="filter-bar">
          <div class="filter-pills-wrap">
            <div class="filter-pills" role="tablist" aria-label="Product categories">
              ${CATEGORIES.map(
                (cat) => `
                <button
                  type="button"
                  class="filter-pill${cat === 'All' ? ' is-active' : ''}"
                  data-cat="${cat}"
                >${cat}</button>
              `,
              ).join('')}
            </div>
          </div>

          <div class="filter-controls">
            <label class="search-wrap" aria-label="Search artifacts">
              <span class="search-icon" aria-hidden="true">⌕</span>
              <input id="catalog-search" type="search" placeholder="Search relics..." autocomplete="off" />
            </label>

            <select id="catalog-sort" class="sort-select" aria-label="Sort products">
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low–High</option>
              <option value="rating-desc">Top Rated</option>
            </select>

            <div class="currency-toggle" role="group" aria-label="Display currency">
              <button type="button" class="curr-btn is-active" data-curr="GAL">G</button>
              <button type="button" class="curr-btn" data-curr="USD">$</button>
              <button type="button" class="curr-btn" data-curr="INR">₹</button>
            </div>
          </div>
        </div>

        <div class="catalog-meta-row">
          <span id="catalog-count" class="catalog-count">Showing 16 artifacts</span>
          <button id="btn-reset-filters" class="reset-filter-btn" type="button" hidden>Clear filters ×</button>
        </div>

        <div id="catalog-grid" class="catalog-grid"></div>
      </section>

      <!-- 3. Editorial Brand Story Band -->
      <section id="story-section" class="store-section story-band">
        <div class="story-inner">
          <div class="story-visual" aria-hidden="true">
            <div class="story-orb"></div>
            <div class="story-ring story-ring-a"></div>
            <div class="story-ring story-ring-b"></div>
            <div class="story-monogram">N</div>
          </div>
          <div class="story-copy">
            <p class="section-eyebrow">ATELIER PHILOSOPHY</p>
            <h2 class="story-title">Forged in Shadow.<br />Finished in Gold.</h2>
            <p class="story-text">
              Every great brand deserves more than a generic white grid. Nocturne blends candlelit storytelling with Apple-grade precision—proving how real-time 3D and responsive design turn casual Instagram visitors into high-intent buyers.
            </p>
            <div class="story-pillars">
              <div class="pillar-item">
                <span class="pillar-num">01</span>
                <h3>Pure Procedural 3D</h3>
                <p>Zero heavy .glb models or slow downloads. Custom GLSL shaders built straight in Three.js.</p>
              </div>
              <div class="pillar-item">
                <span class="pillar-num">02</span>
                <h3>Lightning Mobile UX</h3>
                <p>Tuned for locked 60fps inside Instagram’s in-app browser with smart scroll throttling.</p>
              </div>
              <div class="pillar-item">
                <span class="pillar-num">03</span>
                <h3>Zero-Friction Checkout</h3>
                <p>Instant inspect drawers, live currency switching, wishlist saves, and spring-animated Trunk cart.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. Seasonal Feature Banner: The Yule Ball Winter Edit -->
      <section id="winter-section" class="store-section winter-band">
        <div class="winter-card">
          <div class="winter-head">
            <div>
              <p class="section-eyebrow">LIMITED SEASONAL CURATION</p>
              <h2 class="winter-title">The Yule Ball Winter Edit</h2>
              <p class="winter-sub">Candlelit giftables, brushed velvet drapes, and heirloom keepsakes wrapped for winter nights.</p>
            </div>
            <button id="btn-explore-winter" class="btn-primary winter-cta" type="button">
              Explore Winter Edit →
            </button>
          </div>

          <div class="winter-grid">
            ${winterProducts
              .map(
                (p) => `
                <button type="button" class="winter-mini-card" data-quickview="${p.id}">
                  <div class="winter-thumb">${p.artworkSvg}</div>
                  <div class="winter-mini-info">
                    <span class="winter-mini-cat">${p.category}</span>
                    <span class="winter-mini-name">${p.name}</span>
                    <span class="winter-mini-price">${formatPrice(p, this.currency)}</span>
                  </div>
                </button>
              `,
              )
              .join('')}
          </div>
        </div>
      </section>

      <!-- 5. Collector Reviews / Social Proof -->
      <section id="reviews-section" class="store-section reviews-section">
        <div class="section-head">
          <p class="section-eyebrow">SOCIAL PROOF · DEMO TESTIMONIALS</p>
          <h2 class="section-title">Loved by Collectors & Founders</h2>
        </div>

        <div class="reviews-grid">
          ${COLLECTOR_REVIEWS.map(
            (r) => `
            <article class="review-card">
              <div class="review-stars" aria-label="${r.rating} out of 5 stars">★★★★★</div>
              <p class="review-quote">“${r.quote}”</p>
              <div class="review-foot">
                <div>
                  <strong class="review-name">${r.name}</strong>
                  <span class="review-loc">${r.location} · ${r.productName}</span>
                </div>
                <span class="review-tag">${r.tag}</span>
              </div>
            </article>
          `,
          ).join('')}
        </div>
      </section>

      <!-- 6. Owl Post Newsletter Strip -->
      <section id="newsletter-section" class="store-section newsletter-section">
        <div class="newsletter-card">
          <div>
            <p class="section-eyebrow">EARLY ACCESS DISPATCH</p>
            <h2 class="newsletter-title">Join the Midnight Dispatch</h2>
            <p class="newsletter-sub">Receive vault drop alerts and new 3D storefront concept releases. (Interactive demo — no spam.)</p>
          </div>
          <form id="newsletter-form" class="newsletter-form" novalidate>
            <input id="newsletter-email" type="email" placeholder="wizard@owlpost.com" required />
            <button type="submit" class="btn-primary">Join Dispatch</button>
            <p id="newsletter-feedback" class="newsletter-feedback" aria-live="polite"></p>
          </form>
        </div>
      </section>

      <!-- 7. Client Conversion Banner -->
      <section class="store-section conversion-section">
        <div class="conversion-card">
          <p class="section-eyebrow">${BRAND_CONFIG.creatorHandle} · ${BRAND_CONFIG.creatorRole.toUpperCase()}</p>
          <h2 class="conversion-title">${BRAND_CONFIG.buildWithMeBannerTitle}</h2>
          <p class="conversion-sub">${BRAND_CONFIG.buildWithMeBannerSub}</p>
          <div class="conversion-actions">
            <a
              href="${BRAND_CONFIG.whatsappUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-primary conversion-wa-btn"
            >
              Build With Me on WhatsApp →
            </a>
            <a
              href="${BRAND_CONFIG.portfolioUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-ghost"
            >
              View 3D Portfolio ↗
            </a>
          </div>
          <p class="conversion-handle">Direct WhatsApp: ${BRAND_CONFIG.whatsappNumber} · Instagram: ${BRAND_CONFIG.creatorHandle}</p>
        </div>
      </section>

      <!-- 8. Luxury 4-Column Footer -->
      <footer class="site-footer">
        <div class="footer-grid">
          <div class="footer-col footer-brand">
            <span class="footer-logo">${BRAND_CONFIG.storeName}</span>
            <p class="footer-tagline">${BRAND_CONFIG.storeTagline}</p>
            <p class="footer-desc">A candlelit 3D interactive e-commerce concept demo crafted with pure Three.js, GLSL shaders, and zero external 3D models.</p>
          </div>

          <div class="footer-col">
            <h4>Shop</h4>
            <ul>
              <li><a href="#catalog-section" data-footer-cat="Wands">Wands</a></li>
              <li><a href="#catalog-section" data-footer-cat="Potions">Potions</a></li>
              <li><a href="#catalog-section" data-footer-cat="Relics">Relics</a></li>
              <li><a href="#catalog-section" data-footer-cat="Spellbooks">Spellbooks</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>Collections</h4>
            <ul>
              <li><a href="#hero-section">3D Hero Showroom</a></li>
              <li><a href="#winter-section">Yule Ball Winter Edit</a></li>
              <li><a href="#catalog-section" data-footer-cat="Apparel">Apparel & Scarves</a></li>
              <li><a href="#catalog-section" data-footer-cat="Decor">Decor & Gifts</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>Follow & Enquiries</h4>
            <ul>
              <li><a href="${BRAND_CONFIG.portfolioUrl}" target="_blank" rel="noopener noreferrer">Portfolio ↗</a></li>
              <li><a href="${BRAND_CONFIG.whatsappUrl}" target="_blank" rel="noopener noreferrer">WhatsApp ${BRAND_CONFIG.whatsappNumber}</a></li>
              <li><a href="#story-section">Atelier Philosophy</a></li>
              <li><a href="#reviews-section">Collector Reviews</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>${BRAND_CONFIG.demoLabel}</span>
          <a href="${BRAND_CONFIG.portfolioUrl}" target="_blank" rel="noopener noreferrer" class="creator-pill">
            ${BRAND_CONFIG.creatorPillText}
          </a>
        </div>
      </footer>
    `;

    this.catalogGridEl = this.storeRoot.querySelector('#catalog-grid')!;
    this.catalogCountEl = this.storeRoot.querySelector('#catalog-count')!;
    this.filterBtns = Array.from(this.storeRoot.querySelectorAll('.filter-pill'));
    this.currencyBtns = Array.from(this.storeRoot.querySelectorAll('.curr-btn'));
    this.searchInputEl = this.storeRoot.querySelector('#catalog-search')!;
    this.sortSelectEl = this.storeRoot.querySelector('#catalog-sort')!;
  }

  private bindEvents(): void {
    // Intro Enter
    this.heroUiRoot.querySelector('#btn-enter')!.addEventListener('click', () => {
      this.introVisible = false;
      this.introEl.classList.add('is-hidden');
      this.heroUiRoot.classList.add('has-entered');
      document.body.classList.add('has-entered');
      this.callbacks.onEnterShop();
    });

    // Sound toggle
    this.soundBtn.addEventListener('click', () => {
      const enabled = nocturneAudio.toggle();
      this.soundBtn.setAttribute('aria-pressed', String(enabled));
      this.soundBtn.querySelector('.sound-icon')!.textContent = enabled ? '🔔' : '🔇';
      this.soundBtn.classList.toggle('is-on', enabled);
    });

    // Wishlist header button toggles live Wishlist-only filter (UX fix #2)
    this.wishlistBtn.addEventListener('click', () => {
      this.wishlistOnly = !this.wishlistOnly;
      this.winterOnly = false;
      this.selectedCategory = 'All';
      this.wishlistBtn.classList.toggle('is-filtering', this.wishlistOnly);
      this.syncFilterButtons();
      this.renderCatalogGrid();
      document.querySelector('#catalog-section')?.scrollIntoView({ behavior: 'smooth' });
    });

    // Trunk open/close (auto-closes Artifact Detail drawer!)
    this.trunkBtn.addEventListener('click', () => this.openCart());
    this.heroUiRoot.querySelector('#btn-close-cart')!.addEventListener('click', () => this.closeCart());
    this.cartOverlayEl.addEventListener('click', (e) => {
      if (e.target === this.cartOverlayEl) this.closeCart();
    });

    // Hero arrows & chips
    this.heroUiRoot.querySelector('#btn-prev')!.addEventListener('click', () => {
      nocturneAudio.playInspectChime();
      this.callbacks.onStepPedestal(-1);
    });
    this.heroUiRoot.querySelector('#btn-next')!.addEventListener('click', () => {
      nocturneAudio.playInspectChime();
      this.callbacks.onStepPedestal(1);
    });
    this.chipButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.heroIndex);
        nocturneAudio.playInspectChime();
        this.callbacks.onSelectCategory(idx, true);
      });
    });

    // Owl Post dispatch & reset Trunk on "Back to Showroom"
    this.owlBtnEl.addEventListener('click', () => {
      if (this.cart.length === 0) return;
      nocturneAudio.playOwlDispatch();
      this.callbacks.onOwlCheckout();
      this.closeCart();
      this.openOwlOverlay();
    });
    this.heroUiRoot.querySelector('#btn-owl-close')!.addEventListener('click', () => {
      this.cart = [];
      this.syncCartUI();
      this.closeOwlOverlay();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    this.owlOverlayEl.addEventListener('click', (e) => {
      if (e.target === this.owlOverlayEl) this.closeOwlOverlay();
    });

    // Quick View close
    this.quickViewOverlayEl.addEventListener('click', (e) => {
      if (e.target === this.quickViewOverlayEl) this.closeQuickView();
    });

    // Catalog filters
    this.filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedCategory = btn.dataset.cat as ProductCategory;
        this.winterOnly = false;
        this.syncFilterButtons();
        this.renderCatalogGrid();
      });
    });

    // Search & sort
    this.searchInputEl.addEventListener('input', () => {
      this.searchQuery = this.searchInputEl.value.trim().toLowerCase();
      this.renderCatalogGrid();
    });
    this.sortSelectEl.addEventListener('change', () => {
      this.sortBy = this.sortSelectEl.value as SortOption;
      this.renderCatalogGrid();
    });

    // Reset filters
    this.storeRoot.querySelector('#btn-reset-filters')!.addEventListener('click', () => {
      this.selectedCategory = 'All';
      this.searchQuery = '';
      this.winterOnly = false;
      this.wishlistOnly = false;
      this.wishlistBtn.classList.remove('is-filtering');
      this.searchInputEl.value = '';
      this.syncFilterButtons();
      this.renderCatalogGrid();
    });

    // Currency toggle (G / $ / ₹)
    this.currencyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.currency = btn.dataset.curr as CurrencyCode;
        this.currencyBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        this.renderCatalogGrid();
        this.updateWinterPrices();
        if (this.inspectOpen && HERO_PRODUCTS[this.activeHeroIndex]) {
          this.renderInspectDrawer(HERO_PRODUCTS[this.activeHeroIndex]);
        }
      });
    });

    // Winter edit jump
    this.storeRoot.querySelector('#btn-explore-winter')!.addEventListener('click', () => {
      this.selectedCategory = 'All';
      this.winterOnly = true;
      this.syncFilterButtons();
      this.renderCatalogGrid();
      document.querySelector('#catalog-section')?.scrollIntoView({ behavior: 'smooth' });
    });

    // Winter mini cards quickview
    this.storeRoot.querySelectorAll<HTMLButtonElement>('[data-quickview]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.quickview as ProductId;
        this.openQuickView(id);
      });
    });

    // Footer category jumps
    this.storeRoot.querySelectorAll<HTMLAnchorElement>('[data-footer-cat]').forEach((link) => {
      link.addEventListener('click', () => {
        this.selectedCategory = link.dataset.footerCat as ProductCategory;
        this.winterOnly = false;
        this.syncFilterButtons();
        this.renderCatalogGrid();
      });
    });

    // Newsletter validation & glowing confirmation
    const nlForm = this.storeRoot.querySelector<HTMLFormElement>('#newsletter-form')!;
    const nlInput = this.storeRoot.querySelector<HTMLInputElement>('#newsletter-email')!;
    const nlFeedback = this.storeRoot.querySelector<HTMLElement>('#newsletter-feedback')!;
    nlForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = nlInput.value.trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        nlFeedback.textContent = 'Please enter a valid owl-post email address.';
        nlFeedback.className = 'newsletter-feedback is-error';
        return;
      }
      nocturneAudio.playAddToTrunk();
      nlInput.value = '';
      nlFeedback.textContent = `Enchanted! ${email} has been added to the Midnight Dispatch (demo). ✨`;
      nlFeedback.className = 'newsletter-feedback is-success';
    });
  }

  private syncFilterButtons(): void {
    this.filterBtns.forEach((btn) => {
      btn.classList.toggle('is-active', !this.winterOnly && btn.dataset.cat === this.selectedCategory);
    });
  }

  private updateWinterPrices(): void {
    const winterProducts = PRODUCTS.filter((p) => p.winterEdit).slice(0, 4);
    const priceEls = this.storeRoot.querySelectorAll('.winter-mini-price');
    priceEls.forEach((el, i) => {
      if (winterProducts[i]) {
        el.textContent = formatPrice(winterProducts[i], this.currency);
      }
    });
  }

  private getFilteredProducts(): StoreProduct[] {
    let list = PRODUCTS.slice();
    if (this.wishlistOnly) {
      list = list.filter((p) => this.wishlist.has(p.id));
    } else if (this.winterOnly) {
      list = list.filter((p) => p.winterEdit);
    } else if (this.selectedCategory !== 'All') {
      list = list.filter((p) => p.category === this.selectedCategory);
    }
    if (this.searchQuery) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(this.searchQuery) ||
          p.category.toLowerCase().includes(this.searchQuery) ||
          p.lore.toLowerCase().includes(this.searchQuery),
      );
    }
    if (this.sortBy === 'price-asc') {
      list.sort((a, b) => a.priceGalleons - b.priceGalleons);
    } else if (this.sortBy === 'rating-desc') {
      list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    }
    return list;
  }

  private renderCatalogGrid(): void {
    const list = this.getFilteredProducts();
    const resetBtn = this.storeRoot.querySelector<HTMLButtonElement>('#btn-reset-filters')!;
    const hasFilter = this.wishlistOnly || this.winterOnly || this.selectedCategory !== 'All' || Boolean(this.searchQuery);
    resetBtn.hidden = !hasFilter;

    this.catalogCountEl.textContent = this.wishlistOnly
      ? `Saved Wishlist · ${list.length} artifacts`
      : this.winterOnly
      ? `Yule Ball Winter Edit · ${list.length} artifacts`
      : `Showing ${list.length} of ${PRODUCTS.length} artifacts`;

    if (list.length === 0) {
      this.catalogGridEl.innerHTML = `
        <div class="catalog-empty">
          <p>${this.wishlistOnly ? 'Your wishlist is empty yet — tap ♡ on any artifact to save it!' : 'No artifacts matched your search.'}</p>
        </div>
      `;
      return;
    }

    this.catalogGridEl.innerHTML = list
      .map((p, idx) => {
        const wished = this.wishlist.has(p.id);
        return `
        <article
          class="product-card card-enter"
          data-product-id="${p.id}"
          style="--card-glow:${p.accentColor}; animation-delay:${Math.min(idx * 35, 320)}ms"
        >
          <span class="corner-tick corner-tl" aria-hidden="true"></span>
          <span class="corner-tick corner-tr" aria-hidden="true"></span>
          <span class="corner-tick corner-bl" aria-hidden="true"></span>
          <span class="corner-tick corner-br" aria-hidden="true"></span>
          <div class="card-glare" aria-hidden="true"></div>
          <div class="card-sheen" aria-hidden="true"></div>

          <div class="card-media" data-action="quickview" data-id="${p.id}">
            <div class="card-ambient-glow" aria-hidden="true"></div>
            <div class="card-top-badges">
              ${p.featuredInHero ? `<button type="button" class="badge-3d" data-action="view-3d" data-id="${p.id}">✦ 3D View</button>` : `<span class="badge-edition">${p.category}</span>`}
              <button type="button" class="wish-btn${wished ? ' is-wished' : ''}" data-action="wish" data-id="${p.id}" aria-label="Save ${p.name} to wishlist">
                ${wished ? '♥' : '♡'}
              </button>
            </div>
            <div class="card-svg-wrap">${this.renderProductMedia(p)}</div>
          </div>

          <div class="card-body">
            <div class="card-rating">
              <span class="star-icon">★</span>
              <span>${p.rating.toFixed(1)}</span>
              <span class="rating-count">(${p.reviewCount})</span>
            </div>
            <h3 class="card-title" data-action="quickview" data-id="${p.id}">${p.name}</h3>
            <p class="card-lore">${p.lore}</p>
            <div class="card-foot">
              <div class="card-price-block">
                <span class="card-price">${formatPrice(p, this.currency)}</span>
              </div>
              <button type="button" class="card-add-btn" data-action="add" data-id="${p.id}">
                + Add
              </button>
            </div>
          </div>
        </article>
      `;
      })
      .join('');

    // Wire smooth rAF-throttled 3D magnetic tilt + specular glare on each card (zero thrash)
    this.catalogGridEl.querySelectorAll<HTMLElement>('.product-card').forEach((card) => {
      const glare = card.querySelector<HTMLElement>('.card-glare');
      let tiltRaf = 0;
      let nextRx = 0;
      let nextRy = 0;
      let nextPx = 50;
      let nextPy = 50;
      card.addEventListener('pointermove', (e) => {
        if (window.matchMedia('(hover: none)').matches) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        nextRx = (0.5 - py) * 8;
        nextRy = (px - 0.5) * 10;
        nextPx = px * 100;
        nextPy = py * 100;
        if (tiltRaf !== 0) return;
        tiltRaf = requestAnimationFrame(() => {
          tiltRaf = 0;
          card.style.transform = `perspective(900px) rotateX(${nextRx.toFixed(2)}deg) rotateY(${nextRy.toFixed(2)}deg) translateY(-4px)`;
          if (glare) {
            glare.style.background = `radial-gradient(circle at ${nextPx}% ${nextPy}%, rgba(255, 224, 152, 0.18), transparent 58%)`;
            glare.style.opacity = '1';
          }
        });
      });
      card.addEventListener('pointerleave', () => {
        if (tiltRaf !== 0) {
          cancelAnimationFrame(tiltRaf);
          tiltRaf = 0;
        }
        card.style.transform = '';
        if (glare) glare.style.opacity = '0';
      });
    });

    // Wire card actions
    this.catalogGridEl.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = el.dataset.action;
        const id = el.dataset.id as ProductId;
        const product = PRODUCTS.find((p) => p.id === id);
        if (!product) return;

        if (action === 'add') {
          this.addToCart(product);
          this.callbacks.onAddToTrunk(product, el);
          nocturneAudio.playAddToTrunk();
          const btn = el as HTMLButtonElement;
          btn.textContent = '✓ Added';
          btn.classList.add('is-added');
          window.setTimeout(() => {
            if (!btn.isConnected) return;
            btn.textContent = '+ Add';
            btn.classList.remove('is-added');
          }, 850);
        } else if (action === 'wish') {
          if (this.wishlist.has(id)) {
            this.wishlist.delete(id);
            el.classList.remove('is-wished');
            el.textContent = '♡';
            if (this.wishlistOnly) {
              this.renderCatalogGrid();
            }
          } else {
            this.wishlist.add(id);
            el.classList.add('is-wished');
            el.textContent = '♥';
            nocturneAudio.playInspectChime();
          }
          this.syncWishlistBadge();
        } else if (action === 'view-3d' && product.featuredInHero) {
          this.callbacks.onJumpTo3D(id as ArtifactId);
        } else if (action === 'quickview') {
          this.openQuickView(id);
        }
      });
    });
  }

  private openQuickView(id: ProductId): void {
    const p = PRODUCTS.find((item) => item.id === id);
    if (!p) return;
    this.quickViewOpen = true;
    this.quickViewContentEl.innerHTML = `
      <button type="button" class="close-btn qv-close" data-action="close-qv" aria-label="Close quick view">✕</button>
      <div class="qv-media">${this.renderProductMedia(p)}</div>
      <div class="qv-body">
        <div class="inspect-badges">
          <span class="category-badge">${p.category}</span>
          <span class="edition-label">${p.edition}</span>
        </div>
        <h2 class="inspect-title">${p.name}</h2>
        <p class="inspect-lore">${p.lore}</p>
        <div class="inspect-specs">
          ${p.specs
            .map(
              (s) => `
              <div class="spec-item">
                <span class="spec-label">${s.label}</span>
                <span class="spec-value">${s.value}</span>
              </div>`,
            )
            .join('')}
        </div>
        <div class="qv-actions">
          <div class="price-stack">
            <span class="price-primary">${formatPrice(p, this.currency)}</span>
            <span class="price-secondary">${p.priceGalleons} G · $${p.priceUsd.toLocaleString('en-US')} · ₹${p.priceInr.toLocaleString('en-IN')}</span>
          </div>
          <div class="qv-btns">
            ${
              p.featuredInHero
                ? `<button type="button" class="btn-ghost" data-action="qv-3d">✦ View in 3D</button>`
                : ''
            }
            <button type="button" class="btn-primary" data-action="qv-add">Add to Trunk ✦</button>
          </div>
        </div>
      </div>
    `;
    this.quickViewOverlayEl.classList.add('is-open');
    this.quickViewOverlayEl.setAttribute('aria-hidden', 'false');

    this.quickViewContentEl.querySelector('[data-action="close-qv"]')?.addEventListener('click', () => {
      this.closeQuickView();
    });
    this.quickViewContentEl.querySelector('[data-action="qv-3d"]')?.addEventListener('click', () => {
      this.closeQuickView();
      this.callbacks.onJumpTo3D(p.id as ArtifactId);
    });
    this.quickViewContentEl.querySelector('[data-action="qv-add"]')?.addEventListener('click', () => {
      this.addToCart(p);
      this.callbacks.onAddToTrunk(p);
      nocturneAudio.playAddToTrunk();
      this.closeQuickView();
      this.openCart();
    });
  }

  private closeQuickView(): void {
    this.quickViewOpen = false;
    this.quickViewOverlayEl.classList.remove('is-open');
    this.quickViewOverlayEl.setAttribute('aria-hidden', 'true');
  }

  private syncWishlistBadge(): void {
    const count = this.wishlist.size;
    this.wishlistCountEl.textContent = String(count);
    this.wishlistBtn.classList.toggle('has-items', count > 0);
  }

  public setActiveIndex(index: number): void {
    this.activeHeroIndex = index;
    this.syncChips();
    if (this.inspectOpen && HERO_PRODUCTS[index]) {
      this.renderInspectDrawer(HERO_PRODUCTS[index]);
    }
  }

  private syncChips(): void {
    const product = HERO_PRODUCTS[this.activeHeroIndex];
    if (!product) return;
    this.chipButtons.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === this.activeHeroIndex);
    });
    this.activeLabelEl.innerHTML = `
      <span class="caption-index">0${this.activeHeroIndex + 1} / 0${HERO_PRODUCTS.length}</span>
      <span class="caption-title">${product.name}</span>
    `;
    this.chipButtons[this.activeHeroIndex]?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }

  public openInspect(id: ArtifactId): void {
    const product = HERO_PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    this.activeHeroIndex = product.heroIndex ?? 0;
    this.inspectOpen = true;
    this.syncChips();
    this.renderInspectDrawer(product);
    this.drawerEl.classList.add('is-open');
    this.drawerEl.setAttribute('aria-hidden', 'false');
    this.heroUiRoot.classList.add('inspect-open');
    nocturneAudio.playInspectChime();
  }

  public closeInspect(): void {
    if (!this.inspectOpen) return;
    this.inspectOpen = false;
    this.drawerEl.classList.remove('is-open');
    this.drawerEl.setAttribute('aria-hidden', 'true');
    this.heroUiRoot.classList.remove('inspect-open');
    this.callbacks.onCloseInspect();
  }

  private renderInspectDrawer(product: StoreProduct): void {
    this.drawerEl.innerHTML = `
      <div class="inspect-card">
        <div class="inspect-top-row">
          <div class="inspect-badges">
            <span class="category-badge">${product.category}</span>
            <span class="edition-label">${product.edition}</span>
          </div>
          <button class="close-btn" type="button" data-action="close-inspect" aria-label="Close artifact details">✕</button>
        </div>

        <h2 class="inspect-title">${product.name}</h2>
        <p class="inspect-lore">${product.lore}</p>

        <div class="inspect-specs">
          ${product.specs
            .map(
              (s) => `
            <div class="spec-item">
              <span class="spec-label">${s.label}</span>
              <span class="spec-value">${s.value}</span>
            </div>
          `,
            )
            .join('')}
        </div>

        <div class="inspect-buy-row">
          <div class="price-stack">
            <span class="price-primary">${formatPrice(product, this.currency)}</span>
            <span class="price-secondary">${product.priceGalleons} G · $${product.priceUsd.toLocaleString('en-US')} · ₹${product.priceInr.toLocaleString('en-IN')}</span>
          </div>

          <button class="btn-primary btn-add" type="button" data-action="add-to-trunk">
            <span>Add to Trunk</span>
            <span class="btn-spark" aria-hidden="true">✦</span>
          </button>
        </div>
      </div>
    `;

    this.drawerEl.querySelector('[data-action="close-inspect"]')?.addEventListener('click', () => {
      this.closeInspect();
    });

    const addBtn = this.drawerEl.querySelector<HTMLButtonElement>('[data-action="add-to-trunk"]');
    addBtn?.addEventListener('click', () => {
      this.addToCart(product);
      this.callbacks.onAddToTrunk(product, addBtn);
      nocturneAudio.playAddToTrunk();
      addBtn.classList.add('is-added');
      addBtn.innerHTML = `<span>Added to Trunk</span><span aria-hidden="true">✓</span>`;
      window.setTimeout(() => {
        if (!addBtn.isConnected) return;
        addBtn.classList.remove('is-added');
        addBtn.innerHTML = `<span>Add to Trunk</span><span class="btn-spark" aria-hidden="true">✦</span>`;
      }, 950);
    });
  }

  private addToCart(product: StoreProduct): void {
    const existing = this.cart.find((item) => item.product.id === product.id);
    if (existing) {
      existing.qty += 1;
    } else {
      this.cart.push({ product, qty: 1 });
    }
    this.syncCartUI();
    this.triggerTrunkPop();
  }

  private updateQty(id: ProductId, delta: number): void {
    const item = this.cart.find((c) => c.product.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      this.cart = this.cart.filter((c) => c.product.id !== id);
    }
    this.syncCartUI();
  }

  private removeItem(id: ProductId): void {
    this.cart = this.cart.filter((c) => c.product.id !== id);
    this.syncCartUI();
  }

  private triggerTrunkPop(): void {
    this.trunkBtn.classList.remove('is-popping');
    void this.trunkBtn.offsetWidth;
    this.trunkBtn.classList.add('is-popping');
  }

  private syncCartUI(): void {
    const totalCount = this.cart.reduce((sum, item) => sum + item.qty, 0);
    this.trunkBadge.textContent = String(totalCount);
    this.trunkBtn.classList.toggle('has-items', totalCount > 0);

    if (this.cart.length === 0) {
      this.cartBodyEl.innerHTML = `
        <div class="cart-empty">
          <p class="cart-empty-glyph" aria-hidden="true">✦</p>
          <p class="cart-empty-title">Your trunk is empty.</p>
          <p class="cart-empty-sub">Tap any 3D relic or browse the Atelier below to add items to your selection.</p>
        </div>
      `;
      this.cartSubtotalEl.innerHTML = `
        <div class="subtotal-row">
          <span>Demo Subtotal</span>
          <span class="subtotal-primary">0 G</span>
        </div>
      `;
      this.owlBtnEl.disabled = true;
      return;
    }

    const totalG = this.cart.reduce((s, i) => s + i.product.priceGalleons * i.qty, 0);
    const totalUsd = this.cart.reduce((s, i) => s + i.product.priceUsd * i.qty, 0);
    const totalInr = this.cart.reduce((s, i) => s + i.product.priceInr * i.qty, 0);
    const totals = formatTotals(totalG, totalUsd, totalInr);

    this.cartBodyEl.innerHTML = this.cart
      .map(
        ({ product, qty }) => `
        <div class="cart-item" data-id="${product.id}">
          <div class="cart-thumb">${this.renderProductMedia(product)}</div>
          <div class="cart-item-info">
            <div class="cart-item-head">
              <h3 class="cart-item-name">${product.name}</h3>
              <button class="cart-remove" type="button" data-action="remove" data-id="${product.id}" aria-label="Remove ${product.name}">Remove</button>
            </div>
            <p class="cart-item-price">${product.priceGalleons} G · $${product.priceUsd.toLocaleString('en-US')} · ₹${product.priceInr.toLocaleString('en-IN')}</p>
            <div class="qty-control">
              <button class="qty-btn" type="button" data-action="dec" data-id="${product.id}" aria-label="Decrease quantity">−</button>
              <span class="qty-val">${qty}</span>
              <button class="qty-btn" type="button" data-action="inc" data-id="${product.id}" aria-label="Increase quantity">+</button>
            </div>
          </div>
        </div>
      `,
      )
      .join('');

    this.cartBodyEl.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((btn) => {
      const id = btn.dataset.id as ProductId;
      const action = btn.dataset.action;
      btn.addEventListener('click', () => {
        if (action === 'inc') this.updateQty(id, 1);
        else if (action === 'dec') this.updateQty(id, -1);
        else if (action === 'remove') this.removeItem(id);
      });
    });

    this.cartSubtotalEl.innerHTML = `
      <div class="subtotal-row">
        <span>Demo Subtotal</span>
        <span class="subtotal-primary">${totals.galleons}</span>
      </div>
      <div class="subtotal-alts">
        <span>${totals.usd} USD</span>
        <span>·</span>
        <span>${totals.inr} INR</span>
      </div>
    `;
    this.owlBtnEl.disabled = false;
  }

  public openCart(): void {
    // Bug fix #5: Always auto-close the Artifact Detail drawer when opening Trunk
    if (this.inspectOpen) {
      this.closeInspect();
    }
    this.cartOpen = true;
    this.cartOverlayEl.classList.add('is-open');
    this.cartOverlayEl.setAttribute('aria-hidden', 'false');
  }

  public closeCart(): void {
    this.cartOpen = false;
    this.cartOverlayEl.classList.remove('is-open');
    this.cartOverlayEl.setAttribute('aria-hidden', 'true');
  }

  private openOwlOverlay(): void {
    this.owlOpen = true;
    this.owlOverlayEl.classList.add('is-open');
    this.owlOverlayEl.setAttribute('aria-hidden', 'false');
  }

  private closeOwlOverlay(): void {
    this.owlOpen = false;
    this.owlOverlayEl.classList.remove('is-open');
    this.owlOverlayEl.setAttribute('aria-hidden', 'true');
  }

  public isOverlayBlocking(): boolean {
    return this.introVisible || this.cartOpen || this.owlOpen || this.quickViewOpen;
  }
}
