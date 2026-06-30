// Curated cinematic imagery (Unsplash CDN — keyless, permanent URLs).
// Sourced via the Unsplash API at build time. The base photo URLs below are
// public CDN endpoints; resolution/quality are requested on the fly so the
// hero renders crisp 4K without bundling any large assets.

const CDN = "https://images.unsplash.com";

// Build a sized, optimized Unsplash URL.
export function unsplash(photo, { w = 2400, q = 80 } = {}) {
  return `${CDN}/${photo}?auto=format&fit=crop&w=${w}&q=${q}`;
}

// Hand-picked cinematic data-center / network photographs.
export const IMAGES = {
  hero: {
    photo: "photo-1558494949-ef010cbdcc31",
    credit: { name: "Taylor Vick", url: "https://unsplash.com/@tvick" },
  },
  heroAlt: {
    photo: "photo-1667264501379-c1537934c7ab",
    credit: { name: "Unsplash", url: "https://unsplash.com" },
  },
  chaos: {
    photo: "photo-1604251806132-6b149e8e6730",
    credit: { name: "Unsplash", url: "https://unsplash.com" },
  },
  observe: {
    photo: "photo-1695668548342-c0c1ad479aee",
    credit: { name: "Unsplash", url: "https://unsplash.com" },
  },
  ai: {
    photo: "photo-1680992046626-418f7e910589",
    credit: { name: "Unsplash", url: "https://unsplash.com" },
  },
  cta: {
    photo: "photo-1578410169170-021c8c9c1554",
    credit: { name: "Unsplash", url: "https://unsplash.com" },
  },
};

// 4K hero source.
export const HERO_4K = unsplash(IMAGES.hero.photo, { w: 3840, q: 80 });
export const HERO_4K_ALT = unsplash(IMAGES.heroAlt.photo, { w: 3840, q: 80 });
