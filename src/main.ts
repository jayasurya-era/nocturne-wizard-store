import './styles.css';
import { PRODUCTS, type ArtifactId } from './data/products';
import { NocturneShowroom } from './three/showroom';
import { bakeProductThumbnails } from './three/thumbnailBaker';
import { MagicFXEngine } from './effects/magicFx';
import { StoreUI } from './ui/storeUI';

const HERO_PRODUCTS = PRODUCTS.filter((p) => p.featuredInHero);

function triggerWarpFlash(): void {
  const flash = document.createElement('div');
  flash.className = 'portal-warp-flash';
  document.body.appendChild(flash);
  window.setTimeout(() => flash.remove(), 650);
}

function bootstrap(): void {
  const heroSection = document.querySelector<HTMLElement>('#hero-section');
  const canvas = document.querySelector<HTMLCanvasElement>('#scene-canvas');
  const uiRoot = document.querySelector<HTMLElement>('#ui-root');
  const storeRoot = document.querySelector<HTMLElement>('#storefront-root');

  if (!heroSection || !canvas || !uiRoot || !storeRoot) {
    throw new Error('NOCTURNE mount elements not found.');
  }

  const magicFx = new MagicFXEngine();
  let showroom: NocturneShowroom | null = null;

  const ui = new StoreUI(uiRoot, storeRoot, {
    onEnterShop: () => {
      magicFx.triggerPortalBurst();
      showroom?.setIntroMode(false);
      showroom?.focusIndex(0, false);
    },
    onSelectCategory: (index, openDrawer) => {
      showroom?.focusIndex(index, openDrawer);
      const target = HERO_PRODUCTS[index];
      if (openDrawer && target) {
        ui.openInspect(target.id as ArtifactId);
      }
    },
    onStepPedestal: (dir) => {
      if (!showroom) return;
      const current = showroom.getActiveIndex();
      const next = (current + dir + HERO_PRODUCTS.length) % HERO_PRODUCTS.length;
      showroom.focusIndex(next, false);
      ui.setActiveIndex(next);
    },
    onCloseInspect: () => {
      showroom?.setInspecting(false);
    },
    onAddToTrunk: (product, sourceEl) => {
      if (product.featuredInHero) {
        showroom?.triggerAddToTrunkBurst(product.id as ArtifactId);
      }
      if (sourceEl) {
        magicFx.launchFlyingOrb(sourceEl, ui.getTrunkElement(), () => {
          ui.triggerTrunkPopExternal();
        });
      }
    },
    onJumpTo3D: (id) => {
      const idx = HERO_PRODUCTS.findIndex((p) => p.id === id);
      if (idx === -1) return;
      triggerWarpFlash();
      magicFx.triggerPortalBurst();
      showroom?.setPaused(false);
      showroom?.setIntroMode(false);
      showroom?.focusIndex(idx, true);
      // Force scroll all the way to the top of #hero-section across all browsers/scroll containers
      heroSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
      window.setTimeout(() => {
        if (window.scrollY > 4) {
          window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        }
        ui.openInspect(id);
      }, 360);
    },
    onOwlCheckout: () => {
      magicFx.triggerOwlShower();
    },
  });

  showroom = new NocturneShowroom(canvas, {
    onSelectArtifact: (id) => {
      if (ui.isOverlayBlocking()) return;
      ui.openInspect(id);
    },
    onIndexChange: (index) => {
      ui.setActiveIndex(index);
    },
  });

  // Bake crisp offscreen 3D studio PNG thumbnails once after initial paint (ZERO extra live WebGL contexts!)
  window.setTimeout(() => {
    void bakeProductThumbnails(PRODUCTS.map((p) => p.id)).then((map) => {
      if (map.size > 0) {
        ui.setProductThumbnails(map);
      }
    });
  }, 180);

  // Strict 60fps pause/resume: pause 3D hero when scrolled out of view (< 5%) OR tab hidden
  let heroVisible = true;
  const syncPaused = (): void => {
    showroom?.setPaused(!heroVisible || document.hidden);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      heroVisible = entries[0].intersectionRatio >= 0.05;
      syncPaused();
    },
    { threshold: [0, 0.05, 0.15] },
  );
  observer.observe(heroSection);

  document.addEventListener('visibilitychange', syncPaused);

  // Subtle header surface treatment when scrolling below hero
  window.addEventListener(
    'scroll',
    () => {
      document.body.classList.toggle('is-scrolled', window.scrollY > 40);
    },
    { passive: true },
  );

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (ui.isOverlayBlocking()) return;
    if (window.scrollY > window.innerHeight * 0.6) return;
    if (e.key === 'ArrowRight') {
      const next = Math.min(HERO_PRODUCTS.length - 1, showroom!.getActiveIndex() + 1);
      showroom?.focusIndex(next, false);
      ui.setActiveIndex(next);
    } else if (e.key === 'ArrowLeft') {
      const next = Math.max(0, showroom!.getActiveIndex() - 1);
      showroom?.focusIndex(next, false);
      ui.setActiveIndex(next);
    } else if (e.key === 'Escape') {
      ui.closeInspect();
    }
  });
}

bootstrap();
