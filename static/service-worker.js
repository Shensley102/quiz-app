/* -----------------------------------------------------------
   Nurse Success Study Hub - Service Worker
   - PWA offline support
   - Cache-first strategy for static assets
   - Network-first for API/dynamic content
   - Automatic cache refresh for new content
   - NCLEX Comprehensive System routes support
   - Question image caching support (NEW)
----------------------------------------------------------- */

const CACHE_VERSION = 'v2.9.0';
const CACHE_NAME = `study-guru-${CACHE_VERSION}`;
const DATA_CACHE_NAME = `study-guru-data-${CACHE_VERSION}`;
const ACT_SHELL_CACHE_PREFIX = 'act-protocol-shell-';
const ACT_SHELL_CACHE_NAME = `${ACT_SHELL_CACHE_PREFIX}${CACHE_VERSION}`;
const CEN_QUIZ_PATH = '/quiz/Nursing_Certifications/CEN_Question_Bank';

// Deployment cache resets and ordinary navigation never modify saved documents.
const ACT_SHELL_ASSETS = [
  '/act-protocols',
  '/act-protocols/viewer',
  '/act-protocols/dose-calculator',
  '/act-protocols/oxygen-calculator',
  '/static/style.css',
  '/static/home-style.css',
  '/static/act-protocols.css',
  '/static/act-protocol-viewer.css',
  '/static/act-oxygen-calculator.css',
  '/static/js/pwa-utils.js',
  '/static/js/progress-store.js',
  '/static/js/act-offline.js',
  '/static/js/act-protocols.js',
  '/static/js/act-protocol-viewer.js',
  '/static/js/act-dose-calculator.js',
  '/static/js/oxygen-calculations.js',
  '/static/js/act-oxygen-calculator.js',
  '/static/manifest-act-protocols.json',
  '/static/data/act-protocols.json',
  '/static/data/act-protocol-search.json',
  '/static/data/act-medication-aliases.json',
  '/static/data/act-medication-protocol-map.json',
  '/static/data/oxygen-calculator-config.json'
];

// Static assets to precache
const STATIC_ASSETS = [
  '/',
  '/static/style.css',
  '/static/category-style.css',
  '/static/quiz-style.css',
  '/static/home-style.css',
  '/static/act-protocols.css',
  '/static/act-oxygen-calculator.css',
  '/static/paper-prompt-builder.css',
  '/static/quiz-script.js',
  '/static/js/pwa-utils.js',
  '/static/js/progress-store.js',
  '/static/js/paper-prompt-builder.js',
  '/static/js/act-protocols.js',
  '/static/js/act-protocol-viewer.js',
  '/static/js/act-dose-calculator.js',
  '/static/js/oxygen-calculations.js',
  '/static/js/act-oxygen-calculator.js',
  '/static/manifest.json',
  '/static/manifest-study-guru.json',
  '/static/manifest-nurse-study.json',
  '/static/manifest-paper-builder.json',
  '/static/manifest-act-protocols.json',
  '/static/data/act-protocols.json',
  '/static/data/act-medication-protocol-map.json',
  '/static/data/act-protocol-search.json',
  '/static/data/act-medication-aliases.json',
  '/static/data/act-medication-alias-seed.json',
  '/static/data/act-protocol-search-report.json',
  '/static/data/oxygen-calculator-config.json',
  '/static/icons/study-guru/icon-48.png',
  '/static/icons/study-guru/icon-72.png',
  '/static/icons/study-guru/icon-96.png',
  '/static/icons/study-guru/icon-120.png',
  '/static/icons/study-guru/icon-144.png',
  '/static/icons/study-guru/icon-152.png',
  '/static/icons/study-guru/icon-167.png',
  '/static/icons/study-guru/icon-180.png',
  '/static/icons/study-guru/icon-192.png',
  '/static/icons/study-guru/icon-512.png',
  '/static/icons/study-guru/icon-1024.png',
  '/static/icons/nurse-study-guide/icon-48.png',
  '/static/icons/nurse-study-guide/icon-72.png',
  '/static/icons/nurse-study-guide/icon-96.png',
  '/static/icons/nurse-study-guide/icon-120.png',
  '/static/icons/nurse-study-guide/icon-144.png',
  '/static/icons/nurse-study-guide/icon-152.png',
  '/static/icons/nurse-study-guide/icon-167.png',
  '/static/icons/nurse-study-guide/icon-180.png',
  '/static/icons/nurse-study-guide/icon-192.png',
  '/static/icons/nurse-study-guide/icon-512.png',
  '/static/icons/nurse-study-guide/icon-1024.png',
  '/static/icons/ai-prompt-builder/icon-48.png',
  '/static/icons/ai-prompt-builder/icon-72.png',
  '/static/icons/ai-prompt-builder/icon-96.png',
  '/static/icons/ai-prompt-builder/icon-120.png',
  '/static/icons/ai-prompt-builder/icon-144.png',
  '/static/icons/ai-prompt-builder/icon-152.png',
  '/static/icons/ai-prompt-builder/icon-167.png',
  '/static/icons/ai-prompt-builder/icon-180.png',
  '/static/icons/ai-prompt-builder/icon-192.png',
  '/static/icons/ai-prompt-builder/icon-512.png',
  '/static/icons/ai-prompt-builder/icon-1024.png',
  '/static/icons/act-protocols/icon-48.png',
  '/static/icons/act-protocols/icon-72.png',
  '/static/icons/act-protocols/icon-96.png',
  '/static/icons/act-protocols/icon-120.png',
  '/static/icons/act-protocols/icon-144.png',
  '/static/icons/act-protocols/icon-152.png',
  '/static/icons/act-protocols/icon-167.png',
  '/static/icons/act-protocols/icon-180.png',
  '/static/icons/act-protocols/icon-192.png',
  '/static/icons/act-protocols/icon-512.png',
  '/static/icons/act-protocols/icon-1024.png',
  '/images/Nursing_Nclex_Exam_Prep_Image.png',
  '/images/Nursing_Lab_Values.png',
  '/images/Nursing_Leadership_Image.png',
  '/images/Nursing_Pharmacology_Image.png',
  '/images/Nursing_Advanced_Certifications.png',
  '/images/CEN_Header.webp',
];

// HTML pages to precache
const HTML_PAGES = [
  '/',
  '/nurse-study-hub',
  '/paper-prompt-builder',
  '/act-protocols',
  '/act-protocols/viewer',
  '/act-protocols/dose-calculator',
  '/act-protocols/oxygen-calculator',
  '/category/NCLEX',
  '/category/Lab_Values',
  '/category/Patient_Care_Management',
  '/category/Pharmacology',
  '/category/Pharmacology/Comprehensive',
  '/category/Pharmacology/Categories',
  '/category/Nursing_Certifications',
  '/category/Nursing_Certifications/CCRN',
  '/category/Nursing_Certifications/CFRN',
  '/category/Nursing_Certifications/CEN',
  CEN_QUIZ_PATH,
];

// NCLEX category routes
const NCLEX_CATEGORY_ROUTES = [
  '/category/NCLEX/category/Management%20of%20Care',
  '/category/NCLEX/category/Safety%20and%20Infection%20Control',
  '/category/NCLEX/category/Health%20Promotion%20and%20Maintenance',
  '/category/NCLEX/category/Psychosocial%20Integrity',
  '/category/NCLEX/category/Basic%20Care%20and%20Comfort',
  '/category/NCLEX/category/Pharmacological%20and%20Parenteral%20Therapies',
  '/category/NCLEX/category/Reduction%20of%20Risk%20Potential',
  '/category/NCLEX/category/Physiological%20Adaptation',
];

// CFRN category routes
const CFRN_CATEGORY_ROUTES = [
  '/category/Nursing_Certifications/CFRN/category/Trauma%2C%20Burns%2C%20and%20Transfusion',
  '/category/Nursing_Certifications/CFRN/category/Airway%2C%20Ventilation%2C%20and%20Respiratory%20Care',
  '/category/Nursing_Certifications/CFRN/category/Cardiac%20and%20Hemodynamic%20Care',
  '/category/Nursing_Certifications/CFRN/category/Obstetric%2C%20Neonatal%2C%20and%20Pediatric%20Special%20Populations',
  '/category/Nursing_Certifications/CFRN/category/Medical%20Emergencies%20and%20Critical%20Care',
  '/category/Nursing_Certifications/CFRN/category/Neurologic%20and%20Neurosurgical%20Care',
  '/category/Nursing_Certifications/CFRN/category/Operations%2C%20Safety%2C%20and%20Transport',
  '/category/Nursing_Certifications/CFRN/category/Flight%20Physiology%20and%20Environmental%20Factors',
  '/category/Nursing_Certifications/CFRN/category/Pediatric%20Assessment%20and%20Management',
  '/category/Nursing_Certifications/CFRN/category/Toxicology%20and%20Pharmacology',
];

// JSON files to precache (quiz data)
const JSON_PRECACHE = [
  // NCLEX Comprehensive
  '/modules/NCLEX/NCLEX_Comprehensive_Master_Categorized.json',

  // Lab Values
  '/modules/Lab_Values/NCLEX_Lab_Values.json',
  '/modules/Lab_Values/NCLEX_Lab_Values_Fill_In_The_Blank.json',

  // Patient Care Management
  '/modules/Patient_Care_Management/Learning_Questions_Module_1_2.json',
  '/modules/Patient_Care_Management/Learning_Questions_Module_3_4.json',
  '/modules/Patient_Care_Management/Module_1.json',
  '/modules/Patient_Care_Management/Module_2.json',
  '/modules/Patient_Care_Management/Module_3.json',
  '/modules/Patient_Care_Management/Module_4.json',

  // Pharmacology
  '/modules/Pharmacology/Comprehensive_Pharmacology.json',
  '/modules/Pharmacology/Pharm_Quiz_1.json',
  '/modules/Pharmacology/Pharm_Quiz_2.json',
  '/modules/Pharmacology/Pharm_Quiz_3.json',
  '/modules/Pharmacology/Pharm_Quiz_4.json',
  '/modules/Pharmacology/Anti_Infectives_Pharm.json',
  '/modules/Pharmacology/Cardiovascular_Pharm.json',
  '/modules/Pharmacology/CNS_Psychiatric_Pharm.json',
  '/modules/Pharmacology/Endocrine_Metabolic_Pharm.json',
  '/modules/Pharmacology/Gastrointestinal_Pharm.json',
  '/modules/Pharmacology/Hematologic_Oncology_Pharm.json',
  '/modules/Pharmacology/High_Alert_Medications_Pharm.json',
  '/modules/Pharmacology/Immunologic_Biologics_Pharm.json',
  '/modules/Pharmacology/Musculoskeletal_Pharm.json',
  '/modules/Pharmacology/Pain_Management_Pharm.json',
  '/modules/Pharmacology/Renal_Electrolytes_Pharm.json',
  '/modules/Pharmacology/Respiratory_Pharm.json',

  // Nursing Certifications
  '/modules/Nursing_Certifications/CCRN_Test_1_Combined_QA.json',
  '/modules/Nursing_Certifications/CCRN_Test_2_Combined_QA.json',
  '/modules/Nursing_Certifications/CCRN_Test_3_Combined_QA.json',
  '/modules/Nursing_Certifications/CFRN_Question_Bank.json',
];

// Install event - precache assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker version:', CACHE_VERSION);

  event.waitUntil(
    caches.open(ACT_SHELL_CACHE_NAME)
      .then(cache => Promise.allSettled(ACT_SHELL_ASSETS.map(url =>
        cache.add(new Request(url, { cache: 'reload' })))))
      .then(() => caches.open(CACHE_NAME))
      .then((cache) => {
        console.log('[SW] Caching static assets');
        return Promise.allSettled(
          STATIC_ASSETS.filter(url => !ACT_SHELL_ASSETS.includes(url)).map((url) =>
            cache.add(url).catch((err) => {
              console.warn(`[SW] Could not cache static asset ${url}:`, err.message);
              throw err;
            })
          )
        );
      })
      .then(() => {
        return caches.open(CACHE_NAME);
      })
      .then((cache) => {
        console.log('[SW] Caching HTML pages');
        // Cache HTML pages (allow failures for pages that may not exist yet)
        return Promise.allSettled(
          [...HTML_PAGES, ...NCLEX_CATEGORY_ROUTES, ...CFRN_CATEGORY_ROUTES]
            .filter(url => !ACT_SHELL_ASSETS.includes(url)).map(url =>
            cache.add(url).catch(err => console.log(`[SW] Could not cache ${url}:`, err.message))
          )
        );
      })
      .then(() => {
        return caches.open(DATA_CACHE_NAME);
      })
      .then((cache) => {
        console.log('[SW] Caching JSON data files');
        // Cache JSON files (allow failures for files that may not exist)
        return Promise.allSettled(
          JSON_PRECACHE.map(url =>
            cache.add(url).catch(err => console.log(`[SW] Could not cache ${url}:`, err.message))
          )
        );
      })
      .then(() => {
        console.log('[SW] Install complete');
        // Notify clients that offline mode is ready
        self.clients.matchAll().then(clients => {
          clients.forEach(client => {
            client.postMessage({
              type: 'OFFLINE_READY',
              version: CACHE_VERSION
            });
          });
        });
        return self.skipWaiting();
      })
      .catch((err) => {
        console.error('[SW] Install failed:', err);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker...');

  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => ((name.startsWith('nurse-study-hub-') || name.startsWith('study-guru-')) &&
                             name !== CACHE_NAME &&
                             name !== DATA_CACHE_NAME) ||
                             (name.startsWith(ACT_SHELL_CACHE_PREFIX) && name !== ACT_SHELL_CACHE_NAME))
            .map((name) => {
              console.log('[SW] Deleting old cache:', name);
              return caches.delete(name);
            })
        );
      })
      .then(() => {
        console.log('[SW] Claiming clients');
        return self.clients.claim();
      })
  );
});

// Helper function to determine if a request is for a static asset
function isStaticAsset(pathname) {
  const staticExtensions = ['.css', '.js', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.eot', '.webp', '.pdf'];
  return pathname.startsWith('/static/') || staticExtensions.some(ext => pathname.toLowerCase().endsWith(ext));
}

function isActProtocolPdf(pathname) {
  return pathname.startsWith('/static/protocols/act/') && pathname.toLowerCase().endsWith('.pdf');
}

function isActDocumentResource(pathname) {
  return isActProtocolPdf(pathname) || pathname.startsWith('/act-protocols/pdf-') ||
    pathname === '/act-protocols/versions';
}

async function actShellResponse(request, pathname) {
  const cache = await caches.open(ACT_SHELL_CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(pathname, response.clone()).catch(() => {});
    return response;
  } catch (error) {
    const cached = await cache.match(pathname);
    if (cached) return cached;
    throw error;
  }
}

// Helper function to determine if a request is for JSON data
function isJsonData(pathname) {
  return pathname.endsWith('.json') || pathname.startsWith('/modules/');
}

// Helper function to determine if a request is for a question image
function isQuestionImage(pathname) {
  const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp'];
  if (pathname.startsWith('/static/images/cfrn/') ||
      pathname.startsWith('/static/images/ccrn/') ||
      pathname.startsWith('/static/images/nclex/') ||
      pathname.startsWith('/static/images/quiz/')) {
    return imageExtensions.some(ext => pathname.toLowerCase().endsWith(ext));
  }
  return false;
}

// Network first strategy with cache fallback
async function networkFirstWithCache(request, cacheName, cacheKey = request) {
  try {
    const networkResponse = await fetch(request);

    // Cache successful responses
    if (networkResponse.ok) {
      const cache = await caches.open(cacheName);
      await cache.put(cacheKey, networkResponse.clone()).catch(() => {});
    }

    return networkResponse;
  } catch (error) {
    console.log('[SW] Network failed, trying cache:', request.url);

    const cachedResponse = await caches.match(cacheKey);
    if (cachedResponse) {
      return cachedResponse;
    }

    // Return offline fallback for navigation requests
    if (request.mode === 'navigate') {
      const offlinePage = await caches.match('/');
      if (offlinePage) {
        return offlinePage;
      }
    }

    throw error;
  }
}

// Cache first strategy with network fallback
async function cacheFirstWithNetwork(request, cacheName) {
  const cachedResponse = await caches.match(request);

  if (cachedResponse) {
    // Refresh cache in background (stale-while-revalidate)
    fetch(request)
      .then(async (networkResponse) => {
        if (networkResponse.ok) {
          const cache = await caches.open(cacheName);
          cache.put(request, networkResponse);
        }
      })
      .catch(() => {
        // Network failed, but we have cache - that's fine
      });

    return cachedResponse;
  }

  // Not in cache, fetch from network
  try {
    const networkResponse = await fetch(request);

    if (networkResponse.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, networkResponse.clone());
    }

    return networkResponse;
  } catch (error) {
    console.error('[SW] Both cache and network failed for:', request.url);
    throw error;
  }
}

// Fetch event - handle requests
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // Skip external requests
  if (url.origin !== self.location.origin) {
    return;
  }

  // Skip API requests (let them go to network)
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  const pathname = url.pathname;

  // Strategy based on resource type
  if (isActDocumentResource(pathname)) {
    // Only the download coordinator can publish or replace offline document bytes.
    return;
  } else if (ACT_SHELL_ASSETS.includes(pathname)) {
    event.respondWith(actShellResponse(event.request, pathname));
  } else if (isStaticAsset(pathname)) {
    // Static assets: Cache first
    event.respondWith(cacheFirstWithNetwork(event.request, CACHE_NAME));
  } else if (isQuestionImage(pathname)) {
    // Question images: Cache first (they don't change often)
    event.respondWith(cacheFirstWithNetwork(event.request, CACHE_NAME));
  } else if (isJsonData(pathname)) {
    // JSON data: Cache first (quiz questions don't change often)
    event.respondWith(cacheFirstWithNetwork(event.request, DATA_CACHE_NAME));
  } else if (pathname === CEN_QUIZ_PATH) {
    // The HTML contains the entire bank. Length, domain and filters are applied by the runner.
    event.respondWith(networkFirstWithCache(event.request, CACHE_NAME, pathname));
  } else {
    // HTML pages and dynamic content: Network first
    event.respondWith(networkFirstWithCache(event.request, CACHE_NAME));
  }
});

// Listen for messages from the main thread
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data && event.data.type === 'CACHE_URLS') {
    const urls = (event.data.urls || []).filter(url => {
      const pathname = new URL(url, self.location.origin).pathname;
      return !isActDocumentResource(pathname) && !ACT_SHELL_ASSETS.includes(pathname);
    });
    caches.open(DATA_CACHE_NAME)
      .then((cache) => Promise.allSettled(
        urls.map((url) => cache.add(url).catch((err) => {
          console.warn(`[SW] Could not cache requested URL ${url}:`, err.message);
          throw err;
        }))
      ))
      .then((results) => {
        const cachedCount = results.filter((result) => result.status === 'fulfilled').length;
        console.log(`[SW] Cached ${cachedCount}/${urls.length} additional URLs`);
      })
      .catch((err) => {
        console.error('[SW] Failed to cache additional URLs:', err);
      });
  }

  // Cache question images on demand
  if (event.data && event.data.type === 'CACHE_IMAGES') {
    const urls = event.data.urls || [];
    caches.open(CACHE_NAME)
      .then((cache) => {
        return Promise.allSettled(
          urls.map(url =>
            cache.add(url).catch(err => console.log(`[SW] Could not cache image ${url}:`, err.message))
          )
        );
      })
      .then(() => {
        console.log('[SW] Cached question images:', urls.length);
      })
      .catch((err) => {
        console.error('[SW] Failed to cache question images:', err);
      });
  }

  if (event.data && event.data.type === 'GET_VERSION') {
    event.source.postMessage({
      type: 'VERSION',
      version: CACHE_VERSION
    });
  }

  if (event.data && event.data.type === 'CLEAR_APP_CACHES') {
    event.waitUntil(
      caches.keys()
        .then((cacheNames) => Promise.all(
          cacheNames
            .filter((name) => name.startsWith('study-guru-') || name.startsWith('nurse-study-hub-'))
            .map((name) => caches.delete(name))
        ))
        .then(() => {
          event.source.postMessage({ type: 'APP_CACHES_CLEARED' });
        })
    );
  }
});

// Background sync for offline quiz submissions (future feature)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-quiz-results') {
    console.log('[SW] Background sync triggered');
    // Future: sync quiz results when back online
  }
});

// Push notification handler (future feature)
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    console.log('[SW] Push received:', data);

    event.waitUntil(
      self.registration.showNotification(data.title || 'Study Guru', {
        body: data.body || 'You have a new notification',
        icon: '/static/icons/nurse-study-guide/icon-192.png',
        badge: '/static/icons/nurse-study-guide/icon-192.png',
        data: data.url || '/'
      })
    );
  }
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url === event.notification.data && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(event.notification.data || '/');
        }
      })
  );
});

console.log('[SW] Service worker loaded, version:', CACHE_VERSION);
