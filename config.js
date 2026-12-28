/* Jamwaihai AI — Shared Frontend Configuration & Runtime Helpers (ZERO SECRETS) */
(function (global) {
  'use strict';

  var STORAGE_KEYS = Object.freeze({
    RUNTIME_SETTINGS: 'jamwaihai_runtime_settings_v1',
    ADMIN_SESSION: 'jamwaihai_admin_session_v1',
    WEB_SESSION: 'jamwaihai_web_session_v1',
    SHARED_SNAPSHOT: 'jamwaihai_shared_snapshot_v1',
    MAIN_APP: 'jamwaihai_v3',
    LIFF_FULL: 'jamwaihai_customer_liff_v2',
    GROWTH: 'jamwaihai_growth_studio_v1',
    ADMIN: 'jamwaihai_owner_admin_v1',
    TRUST_THEME: 'jamwaihai_trust_theme',
    LANDING_PREFS: 'jamwaihai_landing_prefs_v1',
  });

  var CATEGORIES = Object.freeze([
    Object.freeze({ id: 'finance_slip', labelTh: 'การเงิน/สลิป', shortTh: 'การเงิน' }),
    Object.freeze({ id: 'document_id', labelTh: 'เอกสารสำคัญ (Vault)', shortTh: 'เอกสาร' }),
    Object.freeze({ id: 'note_idea', labelTh: 'โน้ต/ไอเดีย', shortTh: 'โน้ต' }),
    Object.freeze({ id: 'bookmark_link', labelTh: 'ลิงก์ที่บันทึก', shortTh: 'ลิงก์' }),
    Object.freeze({ id: 'screenshot_visual', labelTh: 'ภาพแคปหน้าจอ', shortTh: 'รูปภาพ' }),
    Object.freeze({ id: 'schedule_event', labelTh: 'นัดหมาย/กำหนดการ', shortTh: 'นัดหมาย' }),
    Object.freeze({ id: 'contact_place', labelTh: 'รายชื่อ/สถานที่', shortTh: 'พิกัด/เบอร์' }),
    Object.freeze({ id: 'health_personal', labelTh: 'สุขภาพ/ส่วนตัว', shortTh: 'สุขภาพ' }),
  ]);

  var DEMO_WEB_LOGIN = Object.freeze({
    identifier: 'demo@jamwaihai.in.th',
    passcode: '123456',
  });

  var CONFIG = Object.freeze({
    APP_NAME: 'จำไว้ให้ AI',
    APP_VERSION: '3.0.0',
    API_BASE_URL: '',
    LIFF_ID: '',
    LINE_OA_HANDLE: '@jamwaihai',
    LINE_OA_URL: 'https://line.me/R/ti/p/@jamwaihai',
    PROMPTPAY_TARGET: '',
    PRO_PRICE_THB: 590,
    FREE_QUOTA_LIMIT: 150,
    PRO_QUOTA_LIMIT: 5000,
    DPO_EMAIL: 'privacy@jamwaihai.in.th',
    SUPPORT_HOURS: '09:00–20:00 น. (เวลาประเทศไทย)',
    PDPA_SLA_TEXT: 'ตอบรับภายใน 7 วันทำการ (ดำเนินการเสร็จสิ้นไม่เกิน 30 วันตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562)',
    STORAGE_BACKEND_NAME: 'Supabase (PostgreSQL + Private Storage Bucket: jamwaihai-media)',
    VAULT_SECURITY_SUMMARY: 'เข้ารหัส AES-256-GCM พร้อมแยกกุญแจรายผู้ใช้และยืนยันรหัส PIN ฝั่งเซิร์ฟเวอร์ (โหมดเชื่อมต่อจริง) หรือ PBKDF2-SHA256 + AES-256-GCM บนเบราว์เซอร์ (โหมดพรีวิวออฟไลน์)',
    DEMO_MODE: false,
    DEMO_WEB_LOGIN: DEMO_WEB_LOGIN,
    STORAGE_KEYS: STORAGE_KEYS,
    CATEGORIES: CATEGORIES,
  });

  function getLocalStorage() {
    try {
      if (global.localStorage) return global.localStorage;
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (_e) {}
    return null;
  }

  function getLocation() {
    try {
      if (global.location) return global.location;
      if (typeof location !== 'undefined') return location;
    } catch (_e) {}
    return null;
  }

  function getDocument() {
    try {
      if (global.document) return global.document;
      if (typeof document !== 'undefined') return document;
    } catch (_e) {}
    return null;
  }

  function getNavigator() {
    try {
      if (global.navigator) return global.navigator;
      if (typeof navigator !== 'undefined') return navigator;
    } catch (_e) {}
    return null;
  }

  function normalizeApiBaseUrl(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    try {
      var u = new URL(s);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
      return (u.origin + u.pathname).replace(/\/+$/, '');
    } catch (_e) {
      return '';
    }
  }

  function getBangkokMonthKey(dateObj) {
    var d = dateObj instanceof Date ? dateObj : new Date();
    try {
      var parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Bangkok',
        year: 'numeric',
        month: '2-digit',
      }).formatToParts(d);
      var y = '';
      var m = '';
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === 'year') y = parts[i].value;
        if (parts[i].type === 'month') m = parts[i].value;
      }
      if (y && m) return y + '-' + m;
    } catch (_e) {}
    var bkk = new Date(d.getTime() + 7 * 60 * 60 * 1000);
    return bkk.getUTCFullYear() + '-' + String(bkk.getUTCMonth() + 1).padStart(2, '0');
  }

  function readUrlOverrides() {
    var out = {};
    try {
      var loc = getLocation();
      var search = loc && typeof loc.search === 'string' ? loc.search : '';
      if (!search) return out;
      var params = new URLSearchParams(search);
      if (params.has('api')) {
        var norm = normalizeApiBaseUrl(params.get('api'));
        if (norm) out.apiBaseUrl = norm;
      }
      if (params.has('liffId')) {
        var lid = String(params.get('liffId') || '').trim();
        if (lid && /^[A-Za-z0-9_-]{4,64}$/.test(lid)) out.liffId = lid;
      }
    } catch (_e) {}
    return out;
  }

  function readStoredSettings() {
    try {
      var ls = getLocalStorage();
      if (!ls) return {};
      var raw = ls.getItem(STORAGE_KEYS.RUNTIME_SETTINGS);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_e) {
      return {};
    }
  }

  function getSettings() {
    var stored = readStoredSettings();
    var urlOv = readUrlOverrides();
    var apiBaseUrl = normalizeApiBaseUrl(
      urlOv.apiBaseUrl !== undefined
        ? urlOv.apiBaseUrl
        : stored.apiBaseUrl !== undefined
          ? stored.apiBaseUrl
          : CONFIG.API_BASE_URL
    );
    var liffId = String(
      urlOv.liffId !== undefined
        ? urlOv.liffId
        : stored.liffId !== undefined
          ? stored.liffId
          : CONFIG.LIFF_ID
    ).trim();
    var demoMode = stored.demoMode !== undefined ? Boolean(stored.demoMode) : Boolean(CONFIG.DEMO_MODE);
    var devToken = String(stored.devToken || '').trim();
    return {
      apiBaseUrl: apiBaseUrl,
      liffId: liffId,
      demoMode: demoMode,
      devToken: devToken,
    };
  }

  function safeSaveStorage(key, value) {
    try {
      var ls = getLocalStorage();
      if (!ls) return { ok: false, quotaExceeded: false };
      var serialized = typeof value === 'string' ? value : JSON.stringify(value);
      ls.setItem(key, serialized);
      return { ok: true, quotaExceeded: false };
    } catch (err) {
      var isQuota = Boolean(
        err &&
          (err.name === 'QuotaExceededError' ||
            err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
            err.code === 22 ||
            err.code === 1014)
      );
      return { ok: false, quotaExceeded: isQuota };
    }
  }

  var publicConfigCache = null;
  var publicConfigCacheKey = '';

  function invalidatePublicConfigCache() {
    publicConfigCache = null;
    publicConfigCacheKey = '';
  }

  function saveSettings(patch) {
    var current = getSettings();
    var p = patch && typeof patch === 'object' ? patch : {};
    var nextApi = current.apiBaseUrl;
    if (Object.prototype.hasOwnProperty.call(p, 'apiBaseUrl')) {
      var rawApi = String(p.apiBaseUrl == null ? '' : p.apiBaseUrl).trim();
      nextApi = rawApi ? normalizeApiBaseUrl(rawApi) : '';
    }
    var next = {
      apiBaseUrl: nextApi,
      liffId: Object.prototype.hasOwnProperty.call(p, 'liffId')
        ? String(p.liffId == null ? '' : p.liffId).trim()
        : current.liffId,
      demoMode: Object.prototype.hasOwnProperty.call(p, 'demoMode')
        ? Boolean(p.demoMode)
        : current.demoMode,
      devToken: Object.prototype.hasOwnProperty.call(p, 'devToken')
        ? String(p.devToken == null ? '' : p.devToken).trim()
        : current.devToken,
    };
    safeSaveStorage(STORAGE_KEYS.RUNTIME_SETTINGS, next);
    invalidatePublicConfigCache();
    refreshRegisteredBanners();
    return getSettings();
  }

  function clearSettings() {
    try {
      var ls = getLocalStorage();
      if (ls) ls.removeItem(STORAGE_KEYS.RUNTIME_SETTINGS);
    } catch (_e) {}
    invalidatePublicConfigCache();
    refreshRegisteredBanners();
  }

  function getApiBaseUrl() {
    return getSettings().apiBaseUrl;
  }

  function getLiffId() {
    return getSettings().liffId;
  }

  function isLiveApiConfigured() {
    var s = getSettings();
    return Boolean(s.apiBaseUrl) && !s.demoMode;
  }

  function isDemoMode() {
    return !isLiveApiConfigured();
  }

  function isLineClient() {
    try {
      if (global.liff && typeof global.liff.isInClient === 'function' && global.liff.isInClient()) {
        return true;
      }
    } catch (_e) {}
    try {
      var nav = getNavigator();
      var ua = nav && typeof nav.userAgent === 'string' ? nav.userAgent : '';
      return /Line\//i.test(ua);
    } catch (_e2) {
      return false;
    }
  }

  function normalizeWebIdentifier(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    if (s.indexOf('@') !== -1) {
      var email = s.toLowerCase();
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '';
    }
    var cleaned = s.replace(/[\s\-().]/g, '');
    if (cleaned.indexOf('+66') === 0) {
      cleaned = '0' + cleaned.slice(3);
    } else if (cleaned.indexOf('66') === 0 && cleaned.length === 11) {
      cleaned = '0' + cleaned.slice(2);
    }
    if (/^0[0-9]{8,9}$/.test(cleaned)) {
      return cleaned;
    }
    return '';
  }

  function clearWebSession() {
    try {
      var ls = getLocalStorage();
      if (ls) ls.removeItem(STORAGE_KEYS.WEB_SESSION);
    } catch (_e) {}
    refreshRegisteredBanners();
  }

  function saveWebSession(session) {
    if (!session || typeof session !== 'object') return null;
    var token = String(session.token == null ? '' : session.token).trim();
    if (!token) return null;
    var expRaw = session.expiresAt;
    var expiresAt = '';
    if (typeof expRaw === 'number' && Number.isFinite(expRaw)) {
      expiresAt = new Date(expRaw).toISOString();
    } else if (typeof expRaw === 'string' && expRaw.trim()) {
      var parsedMs = Date.parse(expRaw.trim());
      if (Number.isFinite(parsedMs)) {
        expiresAt = new Date(parsedMs).toISOString();
      }
    }
    var payload = {
      token: token,
      expiresAt: expiresAt,
      user: session.user && typeof session.user === 'object' ? session.user : null,
      mode: session.mode === 'live' ? 'live' : 'demo',
      savedAt: new Date().toISOString(),
    };
    safeSaveStorage(STORAGE_KEYS.WEB_SESSION, payload);
    refreshRegisteredBanners();
    return payload;
  }

  function getWebSession() {
    try {
      var ls = getLocalStorage();
      if (!ls) return null;
      var raw = ls.getItem(STORAGE_KEYS.WEB_SESSION);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        clearWebSession();
        return null;
      }
      var token = String(parsed.token == null ? '' : parsed.token).trim();
      if (!token) {
        clearWebSession();
        return null;
      }
      if (parsed.expiresAt) {
        var expMs =
          typeof parsed.expiresAt === 'number'
            ? parsed.expiresAt
            : Date.parse(String(parsed.expiresAt));
        if (!Number.isFinite(expMs) || expMs <= Date.now()) {
          clearWebSession();
          return null;
        }
      }
      return {
        token: token,
        expiresAt: parsed.expiresAt || '',
        user: parsed.user && typeof parsed.user === 'object' ? parsed.user : null,
        mode: parsed.mode === 'live' ? 'live' : 'demo',
        savedAt: parsed.savedAt || '',
      };
    } catch (_e) {
      return null;
    }
  }

  function getAuthToken(liffIdToken) {
    var liffTok = String(liffIdToken == null ? '' : liffIdToken).trim();
    var ws = getWebSession();
    if (isLineClient() && liffTok) return liffTok;
    if (ws && ws.mode === 'live' && ws.token) return ws.token;
    if (liffTok) return liffTok;
    return getSettings().devToken;
  }

  function getDefaultPublicConfig() {
    return {
      promptpayTarget: CONFIG.PROMPTPAY_TARGET || '',
      proPriceThb: CONFIG.PRO_PRICE_THB || 590,
      freeQuotaLimit: CONFIG.FREE_QUOTA_LIMIT || 150,
      proQuotaLimit: CONFIG.PRO_QUOTA_LIMIT || 5000,
      lineOaHandle: CONFIG.LINE_OA_HANDLE || '@jamwaihai',
      lineOaUrl: CONFIG.LINE_OA_URL || 'https://line.me/R/ti/p/@jamwaihai',
      dpoEmail: CONFIG.DPO_EMAIL || 'privacy@jamwaihai.in.th',
      features: {
        webLogin: true,
        manualSlipReview: true,
        aiProvider: 'demo',
        aiConfigured: false,
      },
      source: 'defaults',
    };
  }

  function clonePublicConfig(cfg) {
    return {
      promptpayTarget: cfg.promptpayTarget,
      proPriceThb: cfg.proPriceThb,
      freeQuotaLimit: cfg.freeQuotaLimit,
      proQuotaLimit: cfg.proQuotaLimit,
      lineOaHandle: cfg.lineOaHandle,
      lineOaUrl: cfg.lineOaUrl,
      dpoEmail: cfg.dpoEmail,
      features: cfg.features ? Object.assign({}, cfg.features) : {},
      source: cfg.source || 'defaults',
    };
  }

  async function loadPublicConfig(force) {
    var defaults = getDefaultPublicConfig();
    if (!isLiveApiConfigured()) {
      return defaults;
    }
    var cacheKey = getApiBaseUrl();
    if (!force && publicConfigCache && publicConfigCacheKey === cacheKey) {
      return clonePublicConfig(publicConfigCache);
    }
    try {
      var data = await apiFetch('/api/config/public', {
        method: 'GET',
        timeoutMs: 8000,
      });
      if (!data || typeof data !== 'object') {
        return defaults;
      }
      var merged = {
        promptpayTarget:
          typeof data.promptpayTarget === 'string' ? data.promptpayTarget.trim() : defaults.promptpayTarget,
        proPriceThb:
          Number.isFinite(Number(data.proPriceThb)) && Number(data.proPriceThb) > 0
            ? Number(data.proPriceThb)
            : defaults.proPriceThb,
        freeQuotaLimit:
          Number.isFinite(Number(data.freeQuotaLimit)) && Number(data.freeQuotaLimit) > 0
            ? Number(data.freeQuotaLimit)
            : defaults.freeQuotaLimit,
        proQuotaLimit:
          Number.isFinite(Number(data.proQuotaLimit)) && Number(data.proQuotaLimit) > 0
            ? Number(data.proQuotaLimit)
            : defaults.proQuotaLimit,
        lineOaHandle:
          typeof data.lineOaHandle === 'string' && data.lineOaHandle.trim()
            ? data.lineOaHandle.trim()
            : defaults.lineOaHandle,
        lineOaUrl:
          typeof data.lineOaUrl === 'string' && data.lineOaUrl.trim()
            ? data.lineOaUrl.trim()
            : defaults.lineOaUrl,
        dpoEmail:
          typeof data.dpoEmail === 'string' && data.dpoEmail.trim()
            ? data.dpoEmail.trim()
            : defaults.dpoEmail,
        features:
          data.features && typeof data.features === 'object'
            ? Object.assign({}, defaults.features, data.features)
            : defaults.features,
        source: 'live',
      };
      publicConfigCache = merged;
      publicConfigCacheKey = cacheKey;
      return clonePublicConfig(merged);
    } catch (_err) {
      return defaults;
    }
  }

  function crc16CcittFalse(str) {
    var crc = 0xffff;
    for (var i = 0; i < str.length; i++) {
      crc ^= (str.charCodeAt(i) & 0xff) << 8;
      for (var j = 0; j < 8; j++) {
        if (crc & 0x8000) {
          crc = ((crc << 1) ^ 0x1021) & 0xffff;
        } else {
          crc = (crc << 1) & 0xffff;
        }
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  function emvTlv(id, value) {
    var v = String(value);
    return id + String(v.length).padStart(2, '0') + v;
  }

  function buildPromptPayPayload(target, amount) {
    var raw = String(target == null ? '' : target).trim();
    if (!raw) return '';
    var compact = raw.replace(/[\s\-().]/g, '');
    if (compact.indexOf('+66') === 0) {
      compact = '0' + compact.slice(3);
    }
    var digits = compact.replace(/\D/g, '');
    if (digits.length === 11 && digits.slice(0, 2) === '66') {
      digits = '0' + digits.slice(2);
    }

    var accountTag = '';
    var accountVal = '';
    if (/^0[0-9]{9}$/.test(digits)) {
      accountTag = '01';
      accountVal = '0066' + digits.slice(1);
    } else if (/^[0-9]{13}$/.test(digits)) {
      accountTag = '02';
      accountVal = digits;
    } else {
      return '';
    }

    var hasAmount = false;
    var amountStr = '';
    if (amount !== undefined && amount !== null && amount !== '') {
      var amtNum = Number(amount);
      if (Number.isFinite(amtNum) && amtNum > 0) {
        hasAmount = true;
        amountStr = amtNum.toFixed(2);
      }
    }

    var merchantInfo = emvTlv('00', 'A000000677010111') + emvTlv(accountTag, accountVal);
    var parts = [
      emvTlv('00', '01'),
      emvTlv('01', hasAmount ? '12' : '11'),
      emvTlv('29', merchantInfo),
      emvTlv('53', '764'),
    ];
    if (hasAmount) {
      parts.push(emvTlv('54', amountStr));
    }
    parts.push(emvTlv('58', 'TH'));

    var payloadNoCrc = parts.join('') + '6304';
    return payloadNoCrc + crc16CcittFalse(payloadNoCrc);
  }

  async function webLogin(credentials) {
    var creds = credentials && typeof credentials === 'object' ? credentials : {};
    var rawId = String(creds.identifier == null ? '' : creds.identifier).trim();
    var rawPass = String(creds.passcode == null ? '' : creds.passcode).trim();
    if (!rawId || !rawPass) {
      return {
        ok: false,
        mode: isLiveApiConfigured() ? 'live' : 'demo',
        code: 'MISSING_FIELDS',
        error: 'กรุณากรอกเบอร์มือถือ/อีเมล และรหัสผ่านให้ครบถ้วน',
      };
    }

    if (isLiveApiConfigured()) {
      try {
        var data = await apiFetch('/api/auth/web-login', {
          method: 'POST',
          body: { identifier: rawId, passcode: rawPass },
          timeoutMs: 12000,
        });
        if (!data || !data.token) {
          return {
            ok: false,
            mode: 'live',
            code: 'INVALID_RESPONSE',
            error: 'เซิร์ฟเวอร์ตอบกลับข้อมูลการเข้าสู่ระบบไม่สมบูรณ์',
          };
        }
        saveWebSession({
          token: data.token,
          expiresAt: data.expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          user: data.user || { displayName: rawId, plan: 'free', webLoginId: rawId },
          mode: 'live',
        });
        return {
          ok: true,
          mode: 'live',
          token: data.token,
          expiresAt: data.expiresAt || '',
          user: data.user || null,
        };
      } catch (err) {
        return {
          ok: false,
          mode: 'live',
          status: err && err.status ? err.status : 0,
          code: (err && err.code) || 'LOGIN_FAILED',
          error: (err && err.message) || 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบเบอร์/อีเมลและรหัสผ่าน',
          details: err && err.details ? err.details : null,
        };
      }
    }

    var normalized = normalizeWebIdentifier(rawId);
    var demoEmail = normalizeWebIdentifier(DEMO_WEB_LOGIN.identifier);
    var demoPhone = normalizeWebIdentifier('0812345678');
    if (
      normalized &&
      (normalized === demoEmail || normalized === demoPhone) &&
      rawPass === DEMO_WEB_LOGIN.passcode
    ) {
      var exp = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      var demoUser = {
        id: 'demo-web-user',
        displayName: 'คุณผู้ใช้ (โหมดทดลอง)',
        plan: 'free',
        webLoginId: normalized,
      };
      saveWebSession({
        token: 'demo-web-session',
        expiresAt: exp,
        user: demoUser,
        mode: 'demo',
      });
      return {
        ok: true,
        mode: 'demo',
        token: 'demo-web-session',
        expiresAt: exp,
        user: demoUser,
      };
    }

    return {
      ok: false,
      mode: 'demo',
      code: 'INVALID_CREDENTIALS',
      error: 'เบอร์/อีเมล หรือรหัสผ่านไม่ถูกต้อง (โหมดทดลองใช้ demo@jamwaihai.in.th / 123456)',
    };
  }

  function createApiError(status, code, message, details) {
    var err = new Error(message || code || 'API Error');
    err.name = 'ApiError';
    err.status = status;
    err.code = code || 'API_ERROR';
    err.details = details !== undefined ? details : null;
    return err;
  }

  async function apiFetch(path, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var base = normalizeApiBaseUrl(o.baseUrl !== undefined ? o.baseUrl : getApiBaseUrl());
    if (!base) {
      throw createApiError(0, 'API_NOT_CONFIGURED', 'ยังไม่ได้ตั้งค่า Backend API Base URL');
    }
    var rel = String(path || '');
    var url = base + (rel.charAt(0) === '/' ? rel : '/' + rel);
    var method = String(o.method || 'GET').toUpperCase();
    var headers = { Accept: 'application/json' };
    if (o.headers && typeof o.headers === 'object') {
      Object.keys(o.headers).forEach(function (k) {
        headers[k] = o.headers[k];
      });
    }
    var reqBody;
    if (o.body !== undefined && o.body !== null) {
      if (typeof FormData !== 'undefined' && o.body instanceof FormData) {
        reqBody = o.body;
      } else if (typeof o.body === 'string') {
        headers['Content-Type'] = headers['Content-Type'] || 'application/json';
        reqBody = o.body;
      } else {
        headers['Content-Type'] = headers['Content-Type'] || 'application/json';
        reqBody = JSON.stringify(o.body);
      }
    }
    if (o.token) {
      headers['Authorization'] = 'Bearer ' + String(o.token).trim();
    }
    if (o.adminSecret) {
      headers['x-admin-secret'] = String(o.adminSecret);
    }

    var timeoutMs = typeof o.timeoutMs === 'number' && o.timeoutMs > 0 ? o.timeoutMs : 15000;
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timerId = controller
      ? setTimeout(function () {
          controller.abort();
        }, timeoutMs)
      : null;

    try {
      var res = await fetch(url, {
        method: method,
        headers: headers,
        body: reqBody,
        signal: controller ? controller.signal : undefined,
      });
      var text = await res.text();
      var data = null;
      if (text) {
        try {
          data = JSON.parse(text);
        } catch (_parseErr) {
          data = { raw: text };
        }
      }
      if (!res.ok) {
        var errCode = (data && data.code) || 'HTTP_' + res.status;
        var errMsg =
          (data && (data.error || data.message)) ||
          'เซิร์ฟเวอร์ตอบกลับข้อผิดพลาด (HTTP ' + res.status + ')';
        throw createApiError(res.status, errCode, errMsg, data && data.details !== undefined ? data.details : data);
      }
      return data;
    } catch (err) {
      if (err && err.name === 'ApiError') throw err;
      if (err && err.name === 'AbortError') {
        throw createApiError(0, 'TIMEOUT', 'หมดเวลาเชื่อมต่อเซิร์ฟเวอร์ (' + timeoutMs + ' ms)');
      }
      throw createApiError(0, 'NETWORK_ERROR', (err && err.message) || 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      if (timerId) clearTimeout(timerId);
    }
  }

  async function checkHealth(baseUrl) {
    var data = await apiFetch('/health', {
      method: 'GET',
      baseUrl: baseUrl !== undefined ? baseUrl : getApiBaseUrl(),
      timeoutMs: 8000,
    });
    if (!data || data.status !== 'ok') {
      throw createApiError(502, 'INVALID_HEALTH_PAYLOAD', 'รูปแบบข้อมูล /health ไม่ถูกต้อง', data);
    }
    return data;
  }

  function buildReferralUrl(code, fallbackBaseHref) {
    var cleanCode = String(code || '').trim();
    var liffId = getLiffId();
    if (liffId) {
      return {
        url: 'https://liff.line.me/' + encodeURIComponent(liffId) + '?ref=' + encodeURIComponent(cleanCode),
        isLiff: true,
      };
    }
    var loc = getLocation();
    var baseHref =
      fallbackBaseHref ||
      (loc && loc.href ? loc.href : 'https://example.com/');
    try {
      var target = new URL('index.html', baseHref);
      if (cleanCode) target.searchParams.set('ref', cleanCode);
      return { url: target.href, isLiff: false };
    } catch (_e) {
      return { url: 'index.html?ref=' + encodeURIComponent(cleanCode), isLiff: false };
    }
  }

  function normalizeSnapshot(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var u = raw.user && typeof raw.user === 'object' ? raw.user : {};
    var st = raw.stats && typeof raw.stats === 'object' ? raw.stats : {};
    var cats = Array.isArray(raw.expenseByCategory) ? raw.expenseByCategory : [];
    return {
      version: 1,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
      sourcePage: raw.sourcePage === 'liff-full' ? 'liff-full' : 'line-app-index',
      user: {
        id: String(u.id || 'local-user'),
        lineUserId: String(u.lineUserId || 'U_LOCAL_DEMO'),
        displayName: String(u.displayName || 'คุณผู้ใช้ (@jamwaihai)'),
        plan: u.plan === 'pro' ? 'pro' : 'free',
        quotaUsed: Number(u.quotaUsed) || 0,
        quotaLimit: Number(u.quotaLimit) || (u.plan === 'pro' ? CONFIG.PRO_QUOTA_LIMIT : CONFIG.FREE_QUOTA_LIMIT),
        referralCode: String(u.referralCode || 'JAM-K9P2X'),
        autoDeleteImage: Boolean(u.autoDeleteImage),
        vaultLocked: Boolean(u.vaultLocked),
      },
      stats: {
        memoryCount: Number(st.memoryCount) || 0,
        vaultedCount: Number(st.vaultedCount) || 0,
        slipCount: Number(st.slipCount) || 0,
        totalIncome: Number(st.totalIncome) || 0,
        totalExpense: Number(st.totalExpense) || 0,
        balance: Number(st.balance) || 0,
        monthKey: typeof st.monthKey === 'string' && st.monthKey ? st.monthKey : getBangkokMonthKey(),
      },
      expenseByCategory: cats.map(function (c) {
        return {
          name: String((c && c.name) || 'อื่นๆ'),
          amount: Math.max(0, Number(c && c.amount) || 0),
          count: Math.max(0, Number(c && c.count) || 0),
        };
      }),
    };
  }

  function publishSharedSnapshot(snapshot) {
    var normalized = normalizeSnapshot(snapshot);
    if (!normalized) return false;
    return safeSaveStorage(STORAGE_KEYS.SHARED_SNAPSHOT, normalized).ok;
  }

  function synthesizeFromMainApp(rawStr) {
    try {
      var s = JSON.parse(rawStr);
      if (!s || typeof s !== 'object') return null;
      var txs = Array.isArray(s.txs) ? s.txs : [];
      var wallets = Array.isArray(s.wallets) ? s.wallets : [];
      var memos = Array.isArray(s.memos) ? s.memos : [];
      var vaultItems = s.vault && Array.isArray(s.vault.items) ? s.vault.items : [];
      var totalIn = 0;
      var totalOut = 0;
      var slipCount = 0;
      var byCat = {};
      txs.forEach(function (t) {
        if (!t || t.tr) return;
        var amt = Number(t.amt) || 0;
        if (t.type === 'in') totalIn += amt;
        else if (t.type === 'out') {
          totalOut += amt;
          slipCount += 1;
          var cat = String(t.cat || 'อื่นๆ');
          if (!byCat[cat]) byCat[cat] = { name: cat, amount: 0, count: 0 };
          byCat[cat].amount += amt;
          byCat[cat].count += 1;
        }
      });
      var initSum = wallets.reduce(function (acc, w) {
        return acc + (Number(w && w.init) || 0);
      }, 0);
      var isPro = Boolean(s.plan && s.plan.pro);
      var lockedUntil = s.vault && s.vault.lockUntil ? Number(s.vault.lockUntil) : 0;
      return normalizeSnapshot({
        version: 1,
        updatedAt: new Date().toISOString(),
        sourcePage: 'line-app-index',
        user: {
          id: 'local-main-user',
          lineUserId: 'U_LOCAL_DEMO',
          displayName: (s.user && s.user.displayName) || 'คุณผู้ใช้ (@jamwaihai)',
          plan: isPro ? 'pro' : 'free',
          quotaUsed: memos.length + txs.length,
          quotaLimit: isPro ? CONFIG.PRO_QUOTA_LIMIT : CONFIG.FREE_QUOTA_LIMIT,
          referralCode: (s.ref && s.ref.code) || 'JAM-K9P2X',
          autoDeleteImage: Boolean(s.set && s.set.del),
          vaultLocked: lockedUntil > Date.now(),
        },
        stats: {
          memoryCount: memos.length,
          vaultedCount: vaultItems.length,
          slipCount: slipCount,
          totalIncome: Math.round(totalIn * 100) / 100,
          totalExpense: Math.round(totalOut * 100) / 100,
          balance: Math.round((initSum + totalIn - totalOut) * 100) / 100,
          monthKey: getBangkokMonthKey(),
        },
        expenseByCategory: Object.keys(byCat)
          .map(function (k) { return byCat[k]; })
          .sort(function (a, b) { return b.amount - a.amount; }),
      });
    } catch (_e) {
      return null;
    }
  }

  function synthesizeFromLiffFull(rawStr) {
    try {
      var s = JSON.parse(rawStr);
      if (!s || typeof s !== 'object') return null;
      var txs = Array.isArray(s.transactions) ? s.transactions : [];
      var wallets = Array.isArray(s.wallets) ? s.wallets : [];
      var cards = Array.isArray(s.cards) ? s.cards.filter(function (c) { return c && !c.is_archived; }) : [];
      var totalIn = 0;
      var totalOut = 0;
      var slipCount = 0;
      var byCat = {};
      txs.forEach(function (t) {
        if (!t || t.status !== 'confirmed') return;
        var amt = Number(t.amount) || 0;
        if (t.type === 'income') totalIn += amt;
        else if (t.type === 'expense') {
          totalOut += amt;
          slipCount += 1;
          var cat = String(t.sub_category || 'อื่นๆ');
          if (!byCat[cat]) byCat[cat] = { name: cat, amount: 0, count: 0 };
          byCat[cat].amount += amt;
          byCat[cat].count += 1;
        }
      });
      var initSum = wallets.reduce(function (acc, w) {
        return acc + (Number(w && w.initial_balance) || 0);
      }, 0);
      var u = s.user || {};
      var isPro = u.plan && u.plan !== 'free';
      var lockedUntil = s.vaultSecurity && s.vaultSecurity.lockedUntil ? Number(s.vaultSecurity.lockedUntil) : 0;
      return normalizeSnapshot({
        version: 1,
        updatedAt: new Date().toISOString(),
        sourcePage: 'liff-full',
        user: {
          id: String(u.id || 'u_customer_01'),
          lineUserId: String(u.line_user_id || 'U_LOCAL_DEMO'),
          displayName: String(u.display_name || 'คุณผู้ใช้ (@jamwaihai)'),
          plan: isPro ? 'pro' : 'free',
          quotaUsed: Number(u.monthly_quota_used) || 0,
          quotaLimit: isPro ? CONFIG.PRO_QUOTA_LIMIT : CONFIG.FREE_QUOTA_LIMIT,
          referralCode: String(u.referral_code || 'JAM-K9P2X'),
          autoDeleteImage: Boolean(u.auto_delete_image),
          vaultLocked: lockedUntil > Date.now(),
        },
        stats: {
          memoryCount: cards.length,
          vaultedCount: cards.filter(function (c) { return Boolean(c.is_sensitive); }).length,
          slipCount: slipCount,
          totalIncome: Math.round(totalIn * 100) / 100,
          totalExpense: Math.round(totalOut * 100) / 100,
          balance: Math.round((initSum + totalIn - totalOut) * 100) / 100,
          monthKey: getBangkokMonthKey(),
        },
        expenseByCategory: Object.keys(byCat)
          .map(function (k) { return byCat[k]; })
          .sort(function (a, b) { return b.amount - a.amount; }),
      });
    } catch (_e) {
      return null;
    }
  }

  function readSharedSnapshot() {
    try {
      var ls = getLocalStorage();
      if (!ls) return null;
      var raw = ls.getItem(STORAGE_KEYS.SHARED_SNAPSHOT);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1) return normalizeSnapshot(parsed);
      }
      var mainRaw = ls.getItem(STORAGE_KEYS.MAIN_APP);
      if (mainRaw) return synthesizeFromMainApp(mainRaw);
      var liffRaw = ls.getItem(STORAGE_KEYS.LIFF_FULL);
      if (liffRaw) return synthesizeFromLiffFull(liffRaw);
      return null;
    } catch (_e) {
      return null;
    }
  }

  async function safeCopyText(text) {
    var str = String(text == null ? '' : text);
    var nav = getNavigator();
    try {
      if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
        await nav.clipboard.writeText(str);
        return true;
      }
    } catch (_clipErr) {}
    try {
      var doc = getDocument();
      if (!doc || !doc.body) return false;
      var ta = doc.createElement('textarea');
      ta.value = str;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.focus();
      ta.select();
      if (typeof ta.setSelectionRange === 'function') {
        ta.setSelectionRange(0, str.length);
      }
      var ok = Boolean(doc.execCommand && doc.execCommand('copy'));
      doc.body.removeChild(ta);
      return ok;
    } catch (_fallbackErr) {
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function csvSafeCell(val) {
    var s = String(val == null ? '' : val);
    if (/^[=+\-@\t\r]/.test(s)) {
      s = "'" + s;
    }
    if (/[",\r\n]/.test(s) || /^\s|\s$/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  /* ===== Mode Banner & Connection Modal UI ===== */
  var registeredBanners = [];
  var activeModalKeyHandler = null;

  function resolveTarget(containerOrSelector) {
    var doc = getDocument();
    if (!containerOrSelector || !doc) return null;
    if (typeof containerOrSelector === 'string') {
      return doc.querySelector(containerOrSelector);
    }
    return containerOrSelector;
  }

  function renderSingleBanner(el, opts) {
    if (!el) return;
    var o = opts && typeof opts === 'object' ? opts : {};
    var live = isLiveApiConfigured();
    var apiUrl = getApiBaseUrl();
    var hostLabel = '';
    if (apiUrl) {
      try {
        hostLabel = new URL(apiUrl).host;
      } catch (_e) {
        hostLabel = apiUrl;
      }
    }
    var bg = live ? '#ECFDF5' : '#FFFBEB';
    var bd = live ? '#A7F3D0' : '#FDE68A';
    var fg = live ? '#065F46' : '#92400E';
    var dot = live ? '#10B981' : '#F59E0B';
    var text = live
      ? 'โหมดเชื่อมต่อจริง (' + hostLabel + ')'
      : 'โหมดพรีวิวตัวอย่าง (Demo Preview — ข้อมูลเก็บในเครื่องเท่านั้น)';
    var btnText = live ? 'ตั้งค่า API' : 'เชื่อมต่อ API จริง';

    el.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:' +
      (o.compact ? '6px 10px' : '8px 12px') +
      ';border-radius:10px;background:' +
      bg +
      ';border:1px solid ' +
      bd +
      ';color:' +
      fg +
      ';font-size:12px;line-height:1.4;font-family:inherit;">' +
      '<span style="display:inline-flex;align-items:center;gap:6px;font-weight:700;min-width:0;">' +
      '<span style="width:8px;height:8px;border-radius:999px;background:' +
      dot +
      ';flex:none;"></span>' +
      '<span style="overflow-wrap:anywhere;">' +
      escapeHtml(text) +
      '</span></span>' +
      '<button type="button" data-jw-open-conn="1" style="appearance:none;border:1px solid ' +
      bd +
      ';background:#FFFFFF;color:' +
      fg +
      ';font:inherit;font-size:11.5px;font-weight:700;padding:4px 10px;border-radius:8px;cursor:pointer;white-space:nowrap;">' +
      escapeHtml(btnText) +
      '</button></div>';

    var btn = el.querySelector('[data-jw-open-conn="1"]');
    if (btn) {
      btn.addEventListener('click', function () {
        openConnectionModal({ onSaved: o.onSaved });
      });
    }
  }

  function refreshRegisteredBanners() {
    registeredBanners = registeredBanners.filter(function (entry) {
      var el = resolveTarget(entry.target);
      if (!el || (el.isConnected === false)) return false;
      renderSingleBanner(el, entry.opts);
      return true;
    });
  }

  function renderModeBanner(containerOrSelector, opts) {
    var el = resolveTarget(containerOrSelector);
    if (!el) return;
    var existing = null;
    for (var i = 0; i < registeredBanners.length; i++) {
      if (resolveTarget(registeredBanners[i].target) === el) {
        existing = registeredBanners[i];
        break;
      }
    }
    if (existing) {
      existing.opts = opts || {};
    } else {
      registeredBanners.push({ target: containerOrSelector, opts: opts || {} });
    }
    renderSingleBanner(el, opts || {});
  }

  function closeConnectionModal() {
    var doc = getDocument();
    if (activeModalKeyHandler && global.removeEventListener) {
      global.removeEventListener('keydown', activeModalKeyHandler);
      activeModalKeyHandler = null;
    }
    if (!doc) return;
    var existing = doc.getElementById('jw-conn-modal-backdrop');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }

  function openConnectionModal(opts) {
    var doc = getDocument();
    if (!doc || !doc.body) return;
    closeConnectionModal();
    var o = opts && typeof opts === 'object' ? opts : {};
    var cur = getSettings();

    var wrap = doc.createElement('div');
    wrap.id = 'jw-conn-modal-backdrop';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'ตั้งค่าการเชื่อมต่อ API และ LINE LIFF');
    wrap.style.cssText =
      'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:16px;font-family:-apple-system,BlinkMacSystemFont,"Noto Sans Thai",sans-serif;';

    wrap.innerHTML =
      '<div style="background:#FFFFFF;color:#0F172A;width:100%;max-width:440px;max-height:90vh;overflow:auto;border-radius:16px;border:1px solid #E2E8F0;box-shadow:0 24px 48px rgba(15,23,42,0.28);">' +
      '<div style="padding:14px 18px;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
      '<strong style="font-size:15px;color:#115B42;">ตั้งค่าเชื่อมต่อ Backend API &amp; LINE LIFF</strong>' +
      '<button type="button" id="jw-conn-close" aria-label="ปิด" style="border:1px solid #E2E8F0;background:#F8FAFC;color:#334155;border-radius:8px;padding:4px 10px;cursor:pointer;font-weight:700;">✕</button>' +
      '</div>' +
      '<div style="padding:16px 18px;display:flex;flex-direction:column;gap:12px;font-size:13px;">' +
      '<p style="margin:0;color:#475569;font-size:12px;line-height:1.5;">ค่านี้บันทึกเฉพาะในเบราว์เซอร์ของคุณ (ไม่มีการเก็บความลับฝั่งเซิร์ฟเวอร์ในหน้าเว็บ) ปล่อยว่างเพื่อใช้โหมดพรีวิวออฟไลน์</p>' +
      '<label style="display:flex;flex-direction:column;gap:4px;">' +
      '<span style="font-weight:700;font-size:12px;">Backend API Base URL (http/https)</span>' +
      '<input id="jw-conn-api" type="url" placeholder="https://api.example.com" value="' +
      escapeHtml(cur.apiBaseUrl) +
      '" style="width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #CBD5E1;border-radius:10px;font-family:monospace;font-size:12.5px;" />' +
      '</label>' +
      '<label style="display:flex;flex-direction:column;gap:4px;">' +
      '<span style="font-weight:700;font-size:12px;">LINE LIFF ID (ไม่บังคับ)</span>' +
      '<input id="jw-conn-liff" type="text" placeholder="เช่น 2006xxxxxx-xxxxxxxx" value="' +
      escapeHtml(cur.liffId) +
      '" style="width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #CBD5E1;border-radius:10px;font-family:monospace;font-size:12.5px;" />' +
      '</label>' +
      '<label style="display:flex;flex-direction:column;gap:4px;">' +
      '<span style="font-weight:700;font-size:12px;">Dev Test Token (เฉพาะเซิร์ฟเวอร์ทดสอบ STORAGE_MODE=memory)</span>' +
      '<input id="jw-conn-devtoken" type="password" autocomplete="off" placeholder="ปล่อยว่างเมื่อใช้ LINE Login จริง" value="' +
      escapeHtml(cur.devToken) +
      '" style="width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #CBD5E1;border-radius:10px;font-family:monospace;font-size:12.5px;" />' +
      '</label>' +
      '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:12.5px;padding:8px 10px;border-radius:10px;background:#F8FAFC;border:1px solid #E2E8F0;">' +
      '<input id="jw-conn-demo" type="checkbox"' +
      (cur.demoMode ? ' checked' : '') +
      ' style="width:16px;height:16px;" />' +
      '<span>บังคับใช้โหมดพรีวิวออฟไลน์ (Demo Preview Mode)</span>' +
      '</label>' +
      '<div id="jw-conn-status" style="display:none;padding:9px 11px;border-radius:10px;font-size:12px;font-family:monospace;line-height:1.45;word-break:break-word;"></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;padding-top:4px;">' +
      '<button type="button" id="jw-conn-test" style="flex:1;min-width:110px;padding:9px 12px;border-radius:10px;border:1px solid #CBD5E1;background:#F8FAFC;color:#0F172A;font-weight:700;cursor:pointer;">ทดสอบ /health</button>' +
      '<button type="button" id="jw-conn-reset" style="padding:9px 12px;border-radius:10px;border:1px solid #FECACA;background:#FEF2F2;color:#B91C1C;font-weight:700;cursor:pointer;">ล้างค่า</button>' +
      '<button type="button" id="jw-conn-save" style="flex:1;min-width:110px;padding:9px 12px;border-radius:10px;border:0;background:#115B42;color:#FFFFFF;font-weight:700;cursor:pointer;">บันทึก</button>' +
      '</div></div></div>';

    doc.body.appendChild(wrap);

    var apiInput = wrap.querySelector('#jw-conn-api');
    var liffInput = wrap.querySelector('#jw-conn-liff');
    var devInput = wrap.querySelector('#jw-conn-devtoken');
    var demoInput = wrap.querySelector('#jw-conn-demo');
    var statusEl = wrap.querySelector('#jw-conn-status');

    function setStatus(ok, msg) {
      statusEl.style.display = 'block';
      statusEl.style.background = ok ? '#ECFDF5' : '#FEF2F2';
      statusEl.style.color = ok ? '#065F46' : '#991B1B';
      statusEl.style.border = ok ? '1px solid #A7F3D0' : '1px solid #FECACA';
      statusEl.textContent = msg;
    }

    wrap.addEventListener('click', function (ev) {
      if (ev.target === wrap) closeConnectionModal();
    });
    wrap.querySelector('#jw-conn-close').addEventListener('click', closeConnectionModal);

    activeModalKeyHandler = function (ev) {
      if (ev.key === 'Escape') closeConnectionModal();
    };
    if (global.addEventListener) global.addEventListener('keydown', activeModalKeyHandler);

    wrap.querySelector('#jw-conn-test').addEventListener('click', async function () {
      var raw = apiInput.value.trim();
      var norm = normalizeApiBaseUrl(raw);
      if (!norm) {
        setStatus(false, 'กรุณากรอก URL ที่ขึ้นต้นด้วย http:// หรือ https://');
        return;
      }
      setStatus(true, 'กำลังทดสอบ GET ' + norm + '/health ...');
      try {
        var data = await checkHealth(norm);
        var feats = data.features
          ? Object.keys(data.features)
              .filter(function (k) { return data.features[k]; })
              .join(', ')
          : '';
        setStatus(
          true,
          'HTTP 200 OK · storageMode=' + (data.storageMode || 'unknown') + (feats ? ' · features=' + feats : '')
        );
      } catch (err) {
        setStatus(false, 'เชื่อมต่อไม่สำเร็จ (' + (err.status || err.code || 'ERR') + '): ' + (err.message || 'Unknown error'));
      }
    });

    wrap.querySelector('#jw-conn-reset').addEventListener('click', function () {
      clearSettings();
      closeConnectionModal();
      if (typeof o.onSaved === 'function') o.onSaved(getSettings());
    });

    wrap.querySelector('#jw-conn-save').addEventListener('click', function () {
      var rawApi = apiInput.value.trim();
      if (rawApi && !normalizeApiBaseUrl(rawApi)) {
        setStatus(false, 'URL ไม่ถูกต้อง — ต้องขึ้นต้นด้วย http:// หรือ https://');
        return;
      }
      var saved = saveSettings({
        apiBaseUrl: rawApi,
        liffId: liffInput.value.trim(),
        devToken: devInput.value.trim(),
        demoMode: demoInput.checked,
      });
      closeConnectionModal();
      if (typeof o.onSaved === 'function') o.onSaved(saved);
    });
  }

  var Runtime = Object.freeze({
    getSettings: getSettings,
    saveSettings: saveSettings,
    clearSettings: clearSettings,
    getApiBaseUrl: getApiBaseUrl,
    getLiffId: getLiffId,
    isLiveApiConfigured: isLiveApiConfigured,
    isDemoMode: isDemoMode,
    isLineClient: isLineClient,
    normalizeWebIdentifier: normalizeWebIdentifier,
    getWebSession: getWebSession,
    saveWebSession: saveWebSession,
    clearWebSession: clearWebSession,
    getAuthToken: getAuthToken,
    loadPublicConfig: loadPublicConfig,
    buildPromptPayPayload: buildPromptPayPayload,
    webLogin: webLogin,
    apiFetch: apiFetch,
    checkHealth: checkHealth,
    buildReferralUrl: buildReferralUrl,
    publishSharedSnapshot: publishSharedSnapshot,
    readSharedSnapshot: readSharedSnapshot,
    safeSaveStorage: safeSaveStorage,
    safeCopyText: safeCopyText,
    escapeHtml: escapeHtml,
    csvSafeCell: csvSafeCell,
    openConnectionModal: openConnectionModal,
    renderModeBanner: renderModeBanner,
  });

  global.JAMWAIHAI_CONFIG = CONFIG;
  global.JamwaihaiRuntime = Runtime;
})(typeof window !== 'undefined' ? window : globalThis);
