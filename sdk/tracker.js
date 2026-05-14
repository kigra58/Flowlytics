/*!
 * Analytics Tracker SDK v1.0.0
 * Standalone browser script — include with <script src="tracker.js"></script>
 * Usage: analytics.init({ apiUrl: "http://localhost:5000/api/events" })
 */
(function (global) {
  'use strict';

  // ─── Session Management ─────────────────────────────────────────────────────

  var SESSION_KEY = '_analytics_session_id';
  var SESSION_TS_KEY = '_analytics_session_ts';
  var QUEUE_KEY = '_analytics_queue';
  var DEFAULT_TTL = 30 * 60 * 1000;

  function generateId() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function getOrCreateSessionId(ttl) {
    ttl = ttl || DEFAULT_TTL;
    try {
      var stored = localStorage.getItem(SESSION_KEY);
      var ts = parseInt(localStorage.getItem(SESSION_TS_KEY) || '0', 10);
      var now = Date.now();
      if (stored && now - ts < ttl) {
        localStorage.setItem(SESSION_TS_KEY, now.toString());
        return stored;
      }
      var id = generateId();
      localStorage.setItem(SESSION_KEY, id);
      localStorage.setItem(SESSION_TS_KEY, now.toString());
      return id;
    } catch (_) {
      return generateId();
    }
  }

  // ─── Event Queue ─────────────────────────────────────────────────────────────

  var MAX_QUEUE = 200;
  var MAX_RETRIES = 3;

  function loadQueue() {
    try {
      return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    } catch (_) { return []; }
  }

  function saveQueue(items) {
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(items)); } catch (_) {}
  }

  function enqueue(event) {
    var q = loadQueue();
    if (q.length < MAX_QUEUE) {
      q.push({ event: event, retries: 0, enqueuedAt: Date.now() });
      saveQueue(q);
    }
  }

  function flushQueue() {
    var q = loadQueue();
    saveQueue([]);
    return q;
  }

  function requeue(items) {
    var retryable = items
      .filter(function (i) { return i.retries < MAX_RETRIES; })
      .map(function (i) { return Object.assign({}, i, { retries: i.retries + 1 }); });
    var existing = loadQueue();
    saveQueue(retryable.concat(existing).slice(0, MAX_QUEUE));
  }

  // ─── Browser Detection ───────────────────────────────────────────────────────

  function getBrowser() {
    var ua = navigator.userAgent;
    if (ua.indexOf('Firefox') > -1) return 'Firefox';
    if (ua.indexOf('Edg') > -1) return 'Edge';
    if (ua.indexOf('Chrome') > -1) return 'Chrome';
    if (ua.indexOf('Safari') > -1) return 'Safari';
    return 'Unknown';
  }

  function getDeviceType() {
    if (/Mobi|Android/i.test(navigator.userAgent)) return 'mobile';
    if (/Tablet|iPad/i.test(navigator.userAgent)) return 'tablet';
    return 'desktop';
  }

  function buildMetadata() {
    return {
      viewport: { width: window.innerWidth, height: window.innerHeight },
      browser: getBrowser(),
      device_type: getDeviceType(),
      user_agent: navigator.userAgent,
      referrer: document.referrer || undefined
    };
  }

  // ─── Transport ──────────────────────────────────────────────────────────────

  function sendEvents(apiUrl, events) {
    var isBatch = events.length > 1;
    var url = isBatch ? apiUrl + '/batch' : apiUrl;
    var body = JSON.stringify(isBatch ? { events: events } : events[0]);

    if (!isBatch && typeof navigator.sendBeacon === 'function') {
      var blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(url, blob)) return Promise.resolve();
    }

    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body,
      keepalive: true
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
    });
  }

  // ─── Tracker ────────────────────────────────────────────────────────────────

  var config = null;
  var flushTimer = null;
  var initialized = false;

  function flush() {
    var batch = flushQueue();
    if (!batch.length) return;
    var events = batch.map(function (b) { return b.event; });
    sendEvents(config.apiUrl, events).catch(function () { requeue(batch); });
  }

  function buildEvent(type, coords) {
    var ev = {
      session_id: getOrCreateSessionId(config.sessionTtlMs),
      event_type: type,
      page_url: window.location.href,
      timestamp: new Date().toISOString(),
      metadata: buildMetadata()
    };
    if (coords) ev.coordinates = coords;
    return ev;
  }

  function track(type, extra) {
    if (!initialized) { console.warn('[Analytics] Not initialized'); return; }
    var ev = Object.assign(buildEvent(type), extra || {});
    enqueue(ev);
    if (loadQueue().length >= (config.batchSize || 10)) flush();
  }

  var analytics = {
    init: function (cfg) {
      if (initialized) { console.warn('[Analytics] Already initialized'); return; }
      if (!cfg || !cfg.apiUrl) { console.error('[Analytics] apiUrl required'); return; }

      config = Object.assign({
        sessionTtlMs: DEFAULT_TTL,
        batchSize: 10,
        batchIntervalMs: 3000,
        debug: false
      }, cfg);

      initialized = true;

      // Auto track current page view
      track('page_view');

      // Track all clicks
      document.addEventListener('click', function (e) {
        track('click', { coordinates: { x: e.clientX, y: e.clientY } });
      });

      // Periodic flush
      flushTimer = setInterval(function () {
        if (loadQueue().length > 0) flush();
      }, config.batchIntervalMs);

      // Flush on unload
      window.addEventListener('beforeunload', flush);

      if (config.debug) console.log('[Analytics] Initialized with session', getOrCreateSessionId());
    },

    track: function (type, extra) {
      track(type, extra);
    },

    trackPageView: function () {
      track('page_view');
    },

    flush: flush
  };

  // Expose globally
  global.analytics = analytics;

})(typeof window !== 'undefined' ? window : this);
