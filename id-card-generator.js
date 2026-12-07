/**
 * ID Card Auto-Generator & Full Template Coordinate Studio Engine
 * Default calibration: 638 x 1011 CR80 Portrait (300 DPI) Odisha Govt School ID Card.
 * Supports full per-field coordinates, font size/weight/italic/color/family/align,
 * photo shape/size/position/zoom/pan, custom templates, JSON presets, ZIP & A4 9-up sheets.
 */
(function (global) {
    'use strict';

    const STORAGE_CONFIG_KEY = 'id_card_portal_studio_config_v2';

    const FONT_OPTIONS = [
        { label: 'Barlow (Clean Modern)', value: "'Barlow', 'Segoe UI', 'Inter', sans-serif" },
        { label: 'Barlow Condensed (Tall Header)', value: "'Barlow Condensed', 'Bahnschrift SemiCondensed', 'Arial Narrow', sans-serif" },
        { label: 'Inter (UI Sans)', value: "'Inter', 'Segoe UI', sans-serif" },
        { label: 'Calibri / Segoe UI (Classic)', value: "'Calibri', 'Barlow', 'Segoe UI', sans-serif" },
        { label: 'Roboto (Neutral)', value: "'Roboto', 'Inter', sans-serif" },
        { label: 'Montserrat (Geometric)', value: "'Montserrat', 'Inter', sans-serif" },
        { label: 'Poppins (Rounded)', value: "'Poppins', 'Inter', sans-serif" },
        { label: 'Oswald (Bold Condensed)', value: "'Oswald', 'Arial Narrow', sans-serif" },
        { label: 'Georgia (Classic Serif)', value: "'Georgia', serif" }
    ];

    function createDefaultConfig() {
        return {
            cardWidth: 638,
            cardHeight: 1011,
            udise: {
                visible: true,
                prefix: 'UDISE CODE- ',
                x: 454,
                y: 50.5,
                maxWidth: 286,
                fontSize: 22,
                minFontSize: 12,
                color: '#FFFFFF',
                weight: '700',
                italic: false,
                uppercase: true,
                align: 'center',
                family: "'Barlow', 'Calibri', 'Segoe UI', 'Inter', sans-serif"
            },
            schoolLine1: {
                visible: true,
                x: 396,
                y: 112,
                singleLineY: 132,
                maxWidth: 436,
                fontSize: 36,
                minFontSize: 16,
                color: '#093678',
                weight: '800',
                italic: false,
                uppercase: true,
                align: 'center',
                family: "'Barlow Condensed', 'Bahnschrift SemiCondensed', 'Arial Narrow', 'Inter', sans-serif"
            },
            schoolLine2: {
                visible: true,
                x: 386,
                y: 152,
                maxWidth: 430,
                fontSize: 37,
                minFontSize: 16,
                color: '#b81219',
                weight: '800',
                italic: false,
                uppercase: true,
                align: 'center',
                family: "'Barlow', 'Segoe UI', 'Inter', sans-serif"
            },
            location: {
                visible: true,
                x: 244,
                y: 189,
                maxWidth: 372,
                fontSize: 22,
                minFontSize: 12,
                color: '#1c376b',
                weight: '600',
                italic: false,
                uppercase: true,
                align: 'left',
                family: "'Barlow', 'Calibri', 'Segoe UI', 'Inter', sans-serif"
            },
            photo: {
                visible: true,
                shape: 'ellipse', // 'ellipse' | 'rect'
                cx: 324.5,
                cy: 409.0,
                rx: 130.5,
                ry: 133.5,
                cornerRadius: 16,
                clearBackground: true,
                clearPad: 3,
                borderWidth: 0,
                borderColor: '#093678',
                zoom: 1.0,
                offsetX: 0,
                offsetY: 0,
                faceBias: 0.22
            },
            teacherName: {
                visible: true,
                x: 319,
                y: 585,
                maxWidth: 540,
                fontSize: 37,
                minFontSize: 16,
                color: '#0b3683',
                weight: '800',
                italic: false,
                uppercase: true,
                align: 'center',
                family: "'Barlow', 'Segoe UI', 'Inter', sans-serif"
            },
            designation: {
                visible: true,
                x: 317,
                y: 637,
                maxWidth: 316,
                fontSize: 25,
                minFontSize: 12,
                color: '#FFFFFF',
                weight: '600',
                italic: false,
                uppercase: true,
                align: 'center',
                family: "'Barlow', 'Calibri', 'Segoe UI', 'Inter', sans-serif"
            },
            details: {
                visible: true,
                showLabels: true,
                showColons: true,
                labelX: 123,
                colonX: 322,
                valueX: 342,
                fontSize: 25,
                minFontSize: 12,
                labelColor: '#0a0a0a',
                valueColor: '#0a0a0a',
                labelWeight: '500',
                valueWeight: '500',
                italic: false,
                uppercase: false,
                family: "'Calibri', 'Barlow', 'Segoe UI', 'Inter', sans-serif",
                rows: [
                    { key: 'qualification', label: 'Qualification', visible: true, y: 705, maxValueWidth: 238 },
                    { key: 'mobileNo',      label: 'Mobile Number', visible: true, y: 751, maxValueWidth: 225 },
                    { key: 'teacherCode',   label: 'Teacher Code',  visible: true, y: 797, maxValueWidth: 212 },
                    { key: 'bloodGroup',    label: 'Blood Group',   visible: true, y: 844, maxValueWidth: 198 }
                ]
            },
            signatureImg: {
                visible: true,
                centerX: 314,
                bottomY: 942,
                maxWidth: 170,
                maxHeight: 54
            },
            signatureText: {
                visible: true,
                text: 'Authorized Signature',
                x: 314,
                y: 963,
                maxWidth: 240,
                fontSize: 17,
                minFontSize: 11,
                color: '#301f4d',
                weight: '600',
                italic: false,
                uppercase: false,
                align: 'center',
                family: "'Barlow', 'Calibri', 'Segoe UI', 'Inter', sans-serif"
            }
        };
    }

    function deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function deepMerge(target, source) {
        if (!source || typeof source !== 'object') return target;
        const out = Array.isArray(target) ? target.slice() : { ...target };
        for (const key of Object.keys(source)) {
            if (Array.isArray(source[key])) {
                out[key] = source[key].map((item, idx) =>
                    typeof item === 'object' && item !== null
                        ? deepMerge((Array.isArray(target[key]) && target[key][idx]) || {}, item)
                        : item
                );
            } else if (source[key] && typeof source[key] === 'object') {
                out[key] = deepMerge(target[key] || {}, source[key]);
            } else if (source[key] !== undefined) {
                out[key] = source[key];
            }
        }
        return out;
    }

    const state = {
        config: createDefaultConfig(),
        templateSrc: global.DEFAULT_BLANK_TEMPLATE_DATA_URI || '',
        templateImage: null,
        isCustomTemplate: false,
        signatureImage: null,
        signatureDataUrl: null,
        removeSigBg: true,
        outputFormat: 'png', // 'png' | 'jpeg'
        renderScale: 2,      // 1 = 1x (300 DPI), 2 = 2x (600 DPI)
        schoolOverrides: {}  // { [udiseCode]: { line1, line2 } }
    };

    function loadSavedConfig() {
        try {
            const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (parsed && parsed.config) {
                state.config = deepMerge(createDefaultConfig(), parsed.config);
            }
            if (parsed && parsed.outputFormat) state.outputFormat = parsed.outputFormat;
            if (parsed && parsed.renderScale) state.renderScale = Number(parsed.renderScale) || 2;
            if (parsed && parsed.schoolOverrides) state.schoolOverrides = parsed.schoolOverrides;
        } catch (_) {}
    }

    function saveConfigToStorage() {
        try {
            localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify({
                config: state.config,
                outputFormat: state.outputFormat,
                renderScale: state.renderScale,
                schoolOverrides: state.schoolOverrides
            }));
        } catch (_) {}
    }

    function resetConfigToDefault() {
        const w = state.templateImage ? (state.templateImage.naturalWidth || 638) : 638;
        const h = state.templateImage ? (state.templateImage.naturalHeight || 1011) : 1011;
        state.config = createDefaultConfig();
        if (state.isCustomTemplate && (w !== 638 || h !== 1011)) {
            scaleConfigProportionally(w / 638, h / 1011);
            state.config.cardWidth = w;
            state.config.cardHeight = h;
        }
        saveConfigToStorage();
    }

    function scaleConfigProportionally(sx, sy) {
        const c = state.config;
        const sf = Math.min(sx, sy);
        const scaleText = (f) => {
            f.x = Math.round(f.x * sx * 10) / 10;
            f.y = Math.round(f.y * sy * 10) / 10;
            if (f.singleLineY !== undefined) f.singleLineY = Math.round(f.singleLineY * sy * 10) / 10;
            f.maxWidth = Math.round(f.maxWidth * sx);
            f.fontSize = Math.max(10, Math.round(f.fontSize * sf * 10) / 10);
        };
        ['udise', 'schoolLine1', 'schoolLine2', 'location', 'teacherName', 'designation', 'signatureText'].forEach(k => scaleText(c[k]));
        c.photo.cx = Math.round(c.photo.cx * sx * 10) / 10;
        c.photo.cy = Math.round(c.photo.cy * sy * 10) / 10;
        c.photo.rx = Math.round(c.photo.rx * sx * 10) / 10;
        c.photo.ry = Math.round(c.photo.ry * sy * 10) / 10;
        c.details.labelX = Math.round(c.details.labelX * sx);
        c.details.colonX = Math.round(c.details.colonX * sx);
        c.details.valueX = Math.round(c.details.valueX * sx);
        c.details.fontSize = Math.max(10, Math.round(c.details.fontSize * sf * 10) / 10);
        c.details.rows.forEach(r => {
            r.y = Math.round(r.y * sy);
            r.maxValueWidth = Math.round(r.maxValueWidth * sx);
        });
        c.signatureImg.centerX = Math.round(c.signatureImg.centerX * sx);
        c.signatureImg.bottomY = Math.round(c.signatureImg.bottomY * sy);
        c.signatureImg.maxWidth = Math.round(c.signatureImg.maxWidth * sx);
        c.signatureImg.maxHeight = Math.round(c.signatureImg.maxHeight * sy);
    }

    function exportPresetJSON() {
        return JSON.stringify({
            version: 2,
            exportedAt: new Date().toISOString(),
            config: state.config,
            outputFormat: state.outputFormat,
            renderScale: state.renderScale,
            schoolOverrides: state.schoolOverrides
        }, null, 2);
    }

    function importPresetJSON(jsonStr) {
        const parsed = JSON.parse(jsonStr);
        if (!parsed || !parsed.config) throw new Error('Invalid preset file format.');
        state.config = deepMerge(createDefaultConfig(), parsed.config);
        if (parsed.outputFormat) state.outputFormat = parsed.outputFormat;
        if (parsed.renderScale) state.renderScale = Number(parsed.renderScale) || 2;
        if (parsed.schoolOverrides) state.schoolOverrides = parsed.schoolOverrides;
        saveConfigToStorage();
        return state.config;
    }

    function sanitizeFilename(str, fallback) {
        const cleaned = String(str || '')
            .trim()
            .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
            .replace(/\s+/g, '_')
            .replace(/_+/g, '_')
            .replace(/^_|_$/g, '');
        return cleaned || fallback || 'file';
    }

    function splitSchoolName(rawName, udiseCode) {
        if (udiseCode && state.schoolOverrides[udiseCode]) {
            const ov = state.schoolOverrides[udiseCode];
            if (ov.line1 || ov.line2) {
                return {
                    line1: (ov.line1 || '').trim(),
                    line2: (ov.line2 || '').trim()
                };
            }
        }

        const clean = String(rawName || '').trim().replace(/\s+/g, ' ');
        if (!clean) return { line1: '', line2: '' };

        const commaIdx = clean.lastIndexOf(',');
        if (commaIdx > 0 && commaIdx < clean.length - 1) {
            return {
                line1: clean.slice(0, commaIdx).trim(),
                line2: clean.slice(commaIdx + 1).trim()
            };
        }

        const dashMatch = clean.match(/^(.+?)\s+[-–—]\s+(.+)$/);
        if (dashMatch) {
            return {
                line1: dashMatch[1].trim(),
                line2: dashMatch[2].trim()
            };
        }

        const schoolTypeRegex = /^(.+?\b(?:UPPER PRIMARY SCHOOL|PRIMARY SCHOOL|HIGH SCHOOL|MIDDLE SCHOOL|SECONDARY SCHOOL|NODAL SCHOOL|ASHRAM SCHOOL|PUBLIC SCHOOL|MODEL SCHOOL|SEVASHRAM SCHOOL|VIDYALAYA|VIDYAPEETH|SCHOOL|UGHS|UGME|UPS|PS|HS|ME))\s+(.+)$/i;
        const typeMatch = clean.match(schoolTypeRegex);
        if (typeMatch && typeMatch[2].trim().length > 0) {
            return {
                line1: typeMatch[1].trim(),
                line2: typeMatch[2].trim()
            };
        }

        if (clean.length <= 28) {
            return { line1: clean, line2: '' };
        }

        const words = clean.split(' ');
        if (words.length >= 2) {
            const target = clean.length * 0.6;
            let line1 = '';
            let idx = 0;
            while (idx < words.length - 1) {
                const candidate = line1 ? `${line1} ${words[idx]}` : words[idx];
                if (line1 && candidate.length > target) break;
                line1 = candidate;
                idx++;
            }
            return { line1, line2: words.slice(idx).join(' ') };
        }

        return { line1: clean, line2: '' };
    }

    function loadImageElement(src, crossOrigin) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            if (crossOrigin) img.crossOrigin = crossOrigin;
            img.onload = () => resolve(img);
            img.onerror = (err) => reject(err || new Error('Failed to load image'));
            img.src = src;
        });
    }

    async function ensureTemplateLoaded() {
        if (state.templateImage) return state.templateImage;
        if (!state.templateSrc) throw new Error('Blank ID card template is not loaded.');
        state.templateImage = await loadImageElement(state.templateSrc);
        return state.templateImage;
    }

    async function loadTeacherPhoto(teacher) {
        // Local cropped data URL takes highest priority (instant edits without waiting on network)
        const src = (teacher && teacher._localPhotoDataUrl) || (teacher && teacher.photoUrl) || '';
        if (!src || typeof src !== 'string' || !src.trim()) {
            return { img: null, warning: null };
        }

        const trimmed = src.trim();
        if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
            try {
                const img = await loadImageElement(trimmed);
                return { img, warning: null };
            } catch (_) {
                return { img: null, warning: 'Invalid local photo data' };
            }
        }

        try {
            const res = await fetch(trimmed, { mode: 'cors', credentials: 'omit' });
            if (res.ok) {
                const blob = await res.blob();
                const objUrl = URL.createObjectURL(blob);
                try {
                    const img = await loadImageElement(objUrl);
                    return { img, objectUrl: objUrl, warning: null };
                } catch (_) {
                    URL.revokeObjectURL(objUrl);
                }
            }
        } catch (_) {}

        try {
            const cacheBustUrl = trimmed + (trimmed.includes('?') ? '&' : '?') + '_cb=' + Date.now();
            const img = await loadImageElement(cacheBustUrl, 'anonymous');
            return { img, warning: null };
        } catch (_) {
            return { img: null, warning: 'CORS blocked remote photo' };
        }
    }

    async function setSignatureFromFile(file, removeBg) {
        state.removeSigBg = removeBg !== undefined ? removeBg : state.removeSigBg;
        if (!file) {
            state.signatureImage = null;
            state.signatureDataUrl = null;
            return null;
        }
        const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
        return setSignatureFromDataUrl(dataUrl, state.removeSigBg);
    }

    async function setSignatureFromDataUrl(dataUrl, removeBg) {
        state.signatureDataUrl = dataUrl;
        const rawImg = await loadImageElement(dataUrl);
        if (!removeBg) {
            state.signatureImage = rawImg;
            return rawImg;
        }
        const off = document.createElement('canvas');
        off.width = rawImg.naturalWidth || rawImg.width;
        off.height = rawImg.naturalHeight || rawImg.height;
        const octx = off.getContext('2d');
        octx.drawImage(rawImg, 0, 0);
        const imgData = octx.getImageData(0, 0, off.width, off.height);
        const d = imgData.data;

        let minX = off.width, minY = off.height, maxX = 0, maxY = 0;
        for (let y = 0; y < off.height; y++) {
            for (let x = 0; x < off.width; x++) {
                const i = (y * off.width + x) * 4;
                const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
                if (lum > 225) {
                    d[i + 3] = 0;
                } else if (lum > 185) {
                    d[i + 3] = Math.round(d[i + 3] * ((225 - lum) / 40));
                }
                if (d[i + 3] > 20) {
                    if (x < minX) minX = x;
                    if (y < minY) minY = y;
                    if (x > maxX) maxX = x;
                    if (y > maxY) maxY = y;
                }
            }
        }
        octx.putImageData(imgData, 0, 0);

        if (maxX >= minX && maxY >= minY) {
            const pad = 4;
            const sx = Math.max(0, minX - pad);
            const sy = Math.max(0, minY - pad);
            const sw = Math.min(off.width - sx, maxX - minX + 1 + pad * 2);
            const sh = Math.min(off.height - sy, maxY - minY + 1 + pad * 2);
            const trimmed = document.createElement('canvas');
            trimmed.width = sw;
            trimmed.height = sh;
            trimmed.getContext('2d').drawImage(off, sx, sy, sw, sh, 0, 0, sw, sh);
            state.signatureImage = await loadImageElement(trimmed.toDataURL('image/png'));
        } else {
            state.signatureImage = rawImg;
        }
        return state.signatureImage;
    }

    async function setTemplateFromFile(file, autoScaleCoords = true) {
        if (!file) return null;
        const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
        const img = await loadImageElement(dataUrl);
        const oldW = state.config.cardWidth || 638;
        const oldH = state.config.cardHeight || 1011;
        const newW = img.naturalWidth || 638;
        const newH = img.naturalHeight || 1011;

        state.templateSrc = dataUrl;
        state.templateImage = img;
        state.isCustomTemplate = true;

        if (autoScaleCoords && (newW !== oldW || newH !== oldH)) {
            scaleConfigProportionally(newW / oldW, newH / oldH);
        }
        state.config.cardWidth = newW;
        state.config.cardHeight = newH;
        saveConfigToStorage();
        return img;
    }

    async function resetTemplate() {
        state.templateSrc = global.DEFAULT_BLANK_TEMPLATE_DATA_URI || '';
        state.templateImage = null;
        state.isCustomTemplate = false;
        state.config = createDefaultConfig();
        saveConfigToStorage();
        return ensureTemplateLoaded();
    }

    function buildFontString(weight, italic, size, family) {
        return `${italic ? 'italic ' : ''}${weight || '600'} ${size}px ${family || "'Inter', sans-serif"}`;
    }

    function drawFittedText(ctx, text, x, y, opts) {
        let str = String(text || '').trim();
        if (!str) return null;
        if (opts.uppercase) str = str.toUpperCase();

        let fontSize = Number(opts.fontSize) || 20;
        const minSize = Number(opts.minFontSize) || 10;
        const maxWidth = Math.max(20, Number(opts.maxWidth) || 300);
        const weight = opts.weight || '600';
        const italic = Boolean(opts.italic);
        const family = opts.family || "'Inter', sans-serif";
        const align = opts.align || 'center';

        ctx.save();
        ctx.fillStyle = opts.color || '#000000';
        ctx.textAlign = align;
        ctx.textBaseline = opts.baseline || 'middle';

        while (fontSize > minSize) {
            ctx.font = buildFontString(weight, italic, fontSize, family);
            if (ctx.measureText(str).width <= maxWidth) break;
            fontSize -= 0.5;
        }
        ctx.font = buildFontString(weight, italic, fontSize, family);
        const measuredW = Math.min(ctx.measureText(str).width, maxWidth);
        ctx.fillText(str, x, y, maxWidth);
        ctx.restore();

        let left = x;
        if (align === 'center') left = x - measuredW / 2;
        else if (align === 'right') left = x - measuredW;
        return { x: left, y: y - fontSize * 0.6, w: Math.max(measuredW, 24), h: fontSize * 1.2 };
    }

    function drawRoundedRectPath(ctx, x, y, w, h, r) {
        const rad = Math.max(0, Math.min(r, w / 2, h / 2));
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.lineTo(x + w - rad, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
        ctx.lineTo(x + w, y + h - rad);
        ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
        ctx.lineTo(x + rad, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
        ctx.lineTo(x, y + rad);
        ctx.quadraticCurveTo(x, y, x + rad, y);
        ctx.closePath();
    }

    function tracePhotoPath(ctx, p, rx, ry) {
        if (p.shape === 'rect') {
            drawRoundedRectPath(ctx, p.cx - rx, p.cy - ry, rx * 2, ry * 2, Number(p.cornerRadius) || 0);
        } else {
            ctx.beginPath();
            ctx.ellipse(p.cx, p.cy, rx, ry, 0, 0, Math.PI * 2);
            ctx.closePath();
        }
    }

    /**
     * Renders a single teacher's ID card onto a Canvas element.
     * options: { scaleOverride, showGuides, selectedField }
     * Returns { canvas, photoWarning, hitBoxes }
     */
    async function renderIDCardCanvas(teacher, school, options = {}) {
        if (document.fonts && document.fonts.ready) {
            try { await document.fonts.ready; } catch (_) {}
        }

        const templateImg = await ensureTemplateLoaded();
        const c = state.config;
        const cardW = c.cardWidth || templateImg.naturalWidth || 638;
        const cardH = c.cardHeight || templateImg.naturalHeight || 1011;
        const scale = options.scaleOverride || state.renderScale || 2;

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(cardW * scale);
        canvas.height = Math.round(cardH * scale);

        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.scale(scale, scale);

        const hitBoxes = {};

        // 1. Blank Template Background
        ctx.drawImage(templateImg, 0, 0, cardW, cardH);

        const udise = String(teacher.udiseCode || (school && school.udiseCode) || '').trim();
        const schoolNameRaw = teacher.schoolName || (school && school.schoolName) || '';
        const block = String(teacher.block || (school && school.block) || '').trim();
        const district = String(teacher.district || (school && school.district) || '').trim();
        const pin = String(teacher.pin || (school && school.pin) || '').trim();

        // 2. UDISE Code
        if (c.udise.visible && udise) {
            const txt = `${c.udise.prefix || ''}${udise}`;
            hitBoxes.udise = drawFittedText(ctx, txt, c.udise.x, c.udise.y, c.udise);
        }

        // 3. School Name (Line 1 + Line 2)
        const { line1, line2 } = splitSchoolName(schoolNameRaw, udise);
        if (c.schoolLine1.visible && line1) {
            const y1 = (line2 && c.schoolLine2.visible) ? c.schoolLine1.y : (c.schoolLine1.singleLineY || c.schoolLine1.y);
            hitBoxes.schoolLine1 = drawFittedText(ctx, line1, c.schoolLine1.x, y1, c.schoolLine1);
        }
        if (c.schoolLine2.visible && line2) {
            hitBoxes.schoolLine2 = drawFittedText(ctx, line2, c.schoolLine2.x, c.schoolLine2.y, c.schoolLine2);
        }

        // 4. Location
        const locationStr = [block, district, pin].filter(Boolean).join(', ');
        if (c.location.visible && locationStr) {
            hitBoxes.location = drawFittedText(ctx, locationStr, c.location.x, c.location.y, c.location);
        }

        // 5. Teacher Photo
        const photoResult = await loadTeacherPhoto(teacher);
        if (c.photo.visible) {
            const p = c.photo;
            hitBoxes.photo = { x: p.cx - p.rx, y: p.cy - p.ry, w: p.rx * 2, h: p.ry * 2 };

            if (photoResult.img) {
                try {
                    const pad = Number(p.clearPad) || 0;
                    if (p.clearBackground) {
                        ctx.save();
                        tracePhotoPath(ctx, p, p.rx + pad, p.ry + pad);
                        ctx.fillStyle = '#FFFFFF';
                        ctx.fill();
                        ctx.restore();
                    }

                    ctx.save();
                    tracePhotoPath(ctx, p, p.rx, p.ry);
                    ctx.clip();

                    const img = photoResult.img;
                    const iw = img.naturalWidth || img.width;
                    const ih = img.naturalHeight || img.height;
                    const boxW = p.rx * 2;
                    const boxH = p.ry * 2;
                    const baseZoom = Number(p.zoom) || 1;
                    const teacherZoom = Number(teacher.photoZoom) || 1;
                    const coverScale = Math.max(boxW / iw, boxH / ih) * baseZoom * teacherZoom;
                    const drawW = iw * coverScale;
                    const drawH = ih * coverScale;

                    const panX = (Number(p.offsetX) || 0) + (Number(teacher.photoOffsetX) || 0);
                    const panY = (Number(p.offsetY) || 0) + (Number(teacher.photoOffsetY) || 0);

                    const drawX = p.cx - drawW / 2 + panX;
                    const extraH = drawH - boxH;
                    const drawY = (p.cy - p.ry) - extraH * (Number(p.faceBias ?? 0.22)) + panY;

                    ctx.drawImage(img, drawX, drawY, drawW, drawH);
                    ctx.restore();

                    if (Number(p.borderWidth) > 0) {
                        ctx.save();
                        tracePhotoPath(ctx, p, p.rx, p.ry);
                        ctx.lineWidth = Number(p.borderWidth);
                        ctx.strokeStyle = p.borderColor || '#093678';
                        ctx.stroke();
                        ctx.restore();
                    }
                } finally {
                    if (photoResult.objectUrl) URL.revokeObjectURL(photoResult.objectUrl);
                }
            }
        }

        // 6. Teacher Name
        const tName = String(teacher.teacherName || '').trim();
        if (c.teacherName.visible && tName) {
            hitBoxes.teacherName = drawFittedText(ctx, tName, c.teacherName.x, c.teacherName.y, c.teacherName);
        }

        // 7. Designation
        const desig = String(teacher.designation || '').trim();
        if (c.designation.visible && desig) {
            hitBoxes.designation = drawFittedText(ctx, desig, c.designation.x, c.designation.y, c.designation);
        }

        // 8. Four Detail Rows
        if (c.details.visible) {
            const det = c.details;
            let minY = Infinity, maxY = -Infinity, maxRight = det.valueX + 100;
            for (const row of det.rows) {
                if (row.visible === false) continue;
                const ry = Number(row.y);
                if (ry < minY) minY = ry;
                if (ry > maxY) maxY = ry;
                if (det.valueX + (Number(row.maxValueWidth) || 200) > maxRight) {
                    maxRight = det.valueX + (Number(row.maxValueWidth) || 200);
                }

                if (det.showLabels) {
                    drawFittedText(ctx, row.label, det.labelX, ry, {
                        fontSize: det.fontSize,
                        minFontSize: det.minFontSize,
                        weight: det.labelWeight || '500',
                        italic: det.italic,
                        uppercase: det.uppercase,
                        family: det.family,
                        color: det.labelColor || '#0a0a0a',
                        maxWidth: Math.max(40, det.colonX - det.labelX - 10),
                        align: 'left'
                    });
                }
                if (det.showColons) {
                    drawFittedText(ctx, ':', det.colonX, ry - 1, {
                        fontSize: det.fontSize,
                        minFontSize: det.fontSize,
                        weight: '600',
                        italic: false,
                        uppercase: false,
                        family: det.family,
                        color: det.labelColor || '#0a0a0a',
                        maxWidth: 20,
                        align: 'center'
                    });
                }
                const rawVal = teacher[row.key];
                const valStr = rawVal !== undefined && rawVal !== null && String(rawVal).trim() !== ''
                    ? String(rawVal).trim()
                    : 'N/A';
                drawFittedText(ctx, valStr, det.valueX, ry, {
                    fontSize: det.fontSize,
                    minFontSize: det.minFontSize,
                    weight: det.valueWeight || '500',
                    italic: det.italic,
                    uppercase: det.uppercase,
                    family: det.family,
                    color: det.valueColor || '#0a0a0a',
                    maxWidth: Number(row.maxValueWidth) || 220,
                    align: 'left'
                });
            }
            if (minY !== Infinity) {
                const startX = det.showLabels ? det.labelX : det.valueX;
                hitBoxes.details = {
                    x: startX - 4,
                    y: minY - det.fontSize * 0.7,
                    w: maxRight - startX + 8,
                    h: (maxY - minY) + det.fontSize * 1.4
                };
            }
        }

        // 9. Signature Image
        if (c.signatureImg.visible) {
            const si = c.signatureImg;
            if (state.signatureImage) {
                const sImg = state.signatureImage;
                const sw = sImg.naturalWidth || sImg.width;
                const sh = sImg.naturalHeight || sImg.height;
                const sScale = Math.min(si.maxWidth / sw, si.maxHeight / sh);
                const dw = sw * sScale;
                const dh = sh * sScale;
                const dx = si.centerX - dw / 2;
                const dy = si.bottomY - dh;
                ctx.drawImage(sImg, dx, dy, dw, dh);
                hitBoxes.signatureImg = { x: dx, y: dy, w: dw, h: dh };
            } else if (options.showGuides) {
                hitBoxes.signatureImg = {
                    x: si.centerX - si.maxWidth / 2,
                    y: si.bottomY - si.maxHeight,
                    w: si.maxWidth,
                    h: si.maxHeight
                };
            }
        }

        // 10. Signature Text
        if (c.signatureText.visible && c.signatureText.text) {
            hitBoxes.signatureText = drawFittedText(
                ctx,
                c.signatureText.text,
                c.signatureText.x,
                c.signatureText.y,
                c.signatureText
            );
        }

        // Optional Designer Selection Guides (only in Designer Studio preview!)
        if (options.showGuides && options.selectedField && hitBoxes[options.selectedField]) {
            const b = hitBoxes[options.selectedField];
            ctx.save();
            ctx.strokeStyle = '#2563eb';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]);
            ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
            ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
            ctx.fillRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);

            // Corner handles
            ctx.setLineDash([]);
            ctx.fillStyle = '#2563eb';
            const hs = 7;
            [[b.x - 4, b.y - 4], [b.x + b.w + 4, b.y - 4], [b.x - 4, b.y + b.h + 4], [b.x + b.w + 4, b.y + b.h + 4]].forEach(([hx, hy]) => {
                ctx.fillRect(hx - hs / 2, hy - hs / 2, hs, hs);
            });
            ctx.restore();
        }

        return { canvas, photoWarning: photoResult.warning, hitBoxes, cardW, cardH };
    }

    function canvasToBlob(canvas) {
        const mime = state.outputFormat === 'jpeg' ? 'image/jpeg' : 'image/png';
        const quality = state.outputFormat === 'jpeg' ? 0.95 : undefined;
        return new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
                if (blob) resolve(blob);
                else reject(new Error('Failed to export canvas image'));
            }, mime, quality);
        });
    }

    function getFileExtension() {
        return state.outputFormat === 'jpeg' ? 'jpg' : 'png';
    }

    function getTeacherCardFilename(teacher, index) {
        const namePart = sanitizeFilename(teacher.teacherName, `Teacher_${index + 1}`);
        const codePart = sanitizeFilename(teacher.teacherCode, '');
        const base = codePart && codePart !== 'NA' && codePart !== 'N_A' ? `${namePart}_${codePart}` : `${namePart}_${index + 1}`;
        return `${base}.${getFileExtension()}`;
    }

    function triggerBlobDownload(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
    }

    async function downloadSingleIDCard(teacher, school) {
        const { canvas, photoWarning } = await renderIDCardCanvas(teacher, school);
        const blob = await canvasToBlob(canvas);
        const filename = getTeacherCardFilename(teacher, 0);
        triggerBlobDownload(blob, filename);
        return { filename, photoWarning };
    }

    async function downloadSchoolZip(school, onProgress) {
        if (!global.JSZip) throw new Error('JSZip library not loaded.');
        const teachers = school.teachers || [];
        if (teachers.length === 0) throw new Error('No teachers found in this school.');

        const zip = new global.JSZip();
        const folderName = `${sanitizeFilename(school.schoolName, 'School')}_${sanitizeFilename(school.udiseCode, 'UDISE')}`;
        const folder = zip.folder(folderName);

        let corsSkippedCount = 0;
        const usedNames = new Set();

        for (let i = 0; i < teachers.length; i++) {
            const teacher = teachers[i];
            if (onProgress) {
                onProgress({
                    current: i + 1,
                    total: teachers.length,
                    schoolName: school.schoolName,
                    teacherName: teacher.teacherName || `Teacher ${i + 1}`,
                    phase: 'rendering'
                });
            }
            const { canvas, photoWarning } = await renderIDCardCanvas(teacher, school);
            if (photoWarning) corsSkippedCount++;

            const blob = await canvasToBlob(canvas);
            let filename = getTeacherCardFilename(teacher, i);
            if (usedNames.has(filename.toLowerCase())) {
                const ext = getFileExtension();
                filename = filename.replace(new RegExp(`\\.${ext}$`, 'i'), `_${i + 1}.${ext}`);
            }
            usedNames.add(filename.toLowerCase());
            folder.file(filename, blob);
        }

        if (onProgress) {
            onProgress({ current: teachers.length, total: teachers.length, schoolName: school.schoolName, teacherName: 'Compressing ZIP...', phase: 'zipping' });
        }

        const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
        const zipFilename = `${folderName}_ID_Cards.zip`;
        triggerBlobDownload(zipBlob, zipFilename);
        return { zipFilename, count: teachers.length, corsSkippedCount };
    }

    async function downloadAllSchoolsZip(dashboardData, onProgress) {
        if (!global.JSZip) throw new Error('JSZip library not loaded.');
        const schools = Object.values(dashboardData || {}).filter(s => s.teachers && s.teachers.length > 0);
        if (schools.length === 0) throw new Error('No schools with teachers found.');

        const totalTeachers = schools.reduce((sum, s) => sum + s.teachers.length, 0);
        const zip = new global.JSZip();
        let processed = 0;
        let corsSkippedCount = 0;
        const usedFolderNames = new Set();

        for (const school of schools) {
            let folderName = `${sanitizeFilename(school.schoolName, 'School')}_${sanitizeFilename(school.udiseCode, 'UDISE')}`;
            if (usedFolderNames.has(folderName.toLowerCase())) {
                folderName = `${folderName}_${usedFolderNames.size + 1}`;
            }
            usedFolderNames.add(folderName.toLowerCase());
            const folder = zip.folder(folderName);
            const usedNames = new Set();

            for (let i = 0; i < school.teachers.length; i++) {
                const teacher = school.teachers[i];
                processed++;
                if (onProgress) {
                    onProgress({
                        current: processed,
                        total: totalTeachers,
                        schoolName: school.schoolName,
                        teacherName: teacher.teacherName || `Teacher ${i + 1}`,
                        phase: 'rendering'
                    });
                }
                const { canvas, photoWarning } = await renderIDCardCanvas(teacher, school);
                if (photoWarning) corsSkippedCount++;

                const blob = await canvasToBlob(canvas);
                let filename = getTeacherCardFilename(teacher, i);
                if (usedNames.has(filename.toLowerCase())) {
                    const ext = getFileExtension();
                    filename = filename.replace(new RegExp(`\\.${ext}$`, 'i'), `_${i + 1}.${ext}`);
                }
                usedNames.add(filename.toLowerCase());
                folder.file(filename, blob);
            }
        }

        if (onProgress) {
            onProgress({ current: totalTeachers, total: totalTeachers, schoolName: `${schools.length} Schools`, teacherName: 'Compressing master ZIP...', phase: 'zipping' });
        }

        const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
        const dateTag = new Date().toISOString().slice(0, 10);
        const zipFilename = `All_Schools_ID_Cards_${dateTag}.zip`;
        triggerBlobDownload(zipBlob, zipFilename);
        return { zipFilename, schoolsCount: schools.length, count: totalTeachers, corsSkippedCount };
    }

    /**
     * Generates print-ready A4 300-DPI sheets (9 CR80 cards per sheet with crop marks) in a ZIP.
     */
    async function downloadSchoolA4SheetsZip(school, onProgress) {
        if (!global.JSZip) throw new Error('JSZip library not loaded.');
        const teachers = school.teachers || [];
        if (teachers.length === 0) throw new Error('No teachers found in this school.');

        const A4_W = 2480;
        const A4_H = 3508;
        const COLS = 3;
        const ROWS = 3;
        const PER_PAGE = COLS * ROWS;

        // True CR80 print size at 300 DPI: 638 x 1011 (or preserve template aspect ratio within cell)
        const aspect = (state.config.cardWidth || 638) / (state.config.cardHeight || 1011);
        let drawW = 638;
        let drawH = Math.round(drawW / aspect);
        if (drawH > 1030) {
            drawH = 1011;
            drawW = Math.round(drawH * aspect);
        }

        const gapX = 64;
        const gapY = 64;
        const gridW = COLS * drawW + (COLS - 1) * gapX;
        const gridH = ROWS * drawH + (ROWS - 1) * gapY;
        const startX = Math.round((A4_W - gridW) / 2);
        const startY = Math.round((A4_H - gridH) / 2);

        const zip = new global.JSZip();
        const folderName = `${sanitizeFilename(school.schoolName, 'School')}_${sanitizeFilename(school.udiseCode, 'UDISE')}_A4_Sheets`;
        const folder = zip.folder(folderName);

        let corsSkippedCount = 0;
        const totalPages = Math.ceil(teachers.length / PER_PAGE);

        for (let page = 0; page < totalPages; page++) {
            const sheet = document.createElement('canvas');
            sheet.width = A4_W;
            sheet.height = A4_H;
            const sctx = sheet.getContext('2d');
            sctx.fillStyle = '#FFFFFF';
            sctx.fillRect(0, 0, A4_W, A4_H);

            // Subtle header on print sheet
            sctx.fillStyle = '#64748b';
            sctx.font = '600 26px Inter, sans-serif';
            sctx.fillText(`${school.schoolName} (UDISE: ${school.udiseCode}) — Print Sheet ${page + 1} of ${totalPages}`, startX, startY - 36);

            for (let slot = 0; slot < PER_PAGE; slot++) {
                const tIdx = page * PER_PAGE + slot;
                if (tIdx >= teachers.length) break;

                const teacher = teachers[tIdx];
                if (onProgress) {
                    onProgress({
                        current: tIdx + 1,
                        total: teachers.length,
                        schoolName: `${school.schoolName} (A4 Sheet ${page + 1}/${totalPages})`,
                        teacherName: teacher.teacherName || `Teacher ${tIdx + 1}`,
                        phase: 'rendering'
                    });
                }

                const { canvas, photoWarning } = await renderIDCardCanvas(teacher, school, { scaleOverride: 2 });
                if (photoWarning) corsSkippedCount++;

                const col = slot % COLS;
                const row = Math.floor(slot / COLS);
                const x = startX + col * (drawW + gapX);
                const y = startY + row * (drawH + gapY);

                sctx.drawImage(canvas, x, y, drawW, drawH);

                // Subtle outline & corner crop marks for guillotine cutting
                sctx.strokeStyle = '#cbd5e1';
                sctx.lineWidth = 1.5;
                sctx.strokeRect(x, y, drawW, drawH);

                sctx.strokeStyle = '#334155';
                sctx.lineWidth = 2;
                const m = 18;
                const o = 8;
                // Top-left
                sctx.beginPath(); sctx.moveTo(x - o - m, y); sctx.lineTo(x - o, y); sctx.moveTo(x, y - o - m); sctx.lineTo(x, y - o); sctx.stroke();
                // Top-right
                sctx.beginPath(); sctx.moveTo(x + drawW + o, y); sctx.lineTo(x + drawW + o + m, y); sctx.moveTo(x + drawW, y - o - m); sctx.lineTo(x + drawW, y - o); sctx.stroke();
                // Bottom-left
                sctx.beginPath(); sctx.moveTo(x - o - m, y + drawH); sctx.lineTo(x - o, y + drawH); sctx.moveTo(x, y + drawH + o); sctx.lineTo(x, y + drawH + o + m); sctx.stroke();
                // Bottom-right
                sctx.beginPath(); sctx.moveTo(x + drawW + o, y + drawH); sctx.lineTo(x + drawW + o + m, y + drawH); sctx.moveTo(x + drawW, y + drawH + o); sctx.lineTo(x + drawW, y + drawH + o + m); sctx.stroke();
            }

            const blob = await new Promise((res, rej) => sheet.toBlob(b => b ? res(b) : rej(new Error('Sheet export failed')), 'image/jpeg', 0.95));
            folder.file(`A4_Sheet_${String(page + 1).padStart(2, '0')}.jpg`, blob);
        }

        if (onProgress) {
            onProgress({ current: teachers.length, total: teachers.length, schoolName: school.schoolName, teacherName: 'Compressing A4 Sheets ZIP...', phase: 'zipping' });
        }

        const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
        const zipFilename = `${folderName}.zip`;
        triggerBlobDownload(zipBlob, zipFilename);
        return { zipFilename, pages: totalPages, count: teachers.length, corsSkippedCount };
    }

    function exportTeachersCSV(schoolsList, filename) {
        const headers = ['UDISE Code', 'School Name', 'Block', 'District', 'PIN', 'Teacher Name', 'Teacher Code', 'Designation', 'Qualification', 'Mobile Number', 'Blood Group', 'Photo URL'];
        const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const lines = [headers.map(csvEsc).join(',')];

        schoolsList.forEach(s => {
            (s.teachers || []).forEach(t => {
                lines.push([
                    s.udiseCode, s.schoolName, s.block, s.district, s.pin,
                    t.teacherName, t.teacherCode, t.designation, t.qualification, t.mobileNo, t.bloodGroup, t.photoUrl
                ].map(csvEsc).join(','));
            });
        });

        const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
        triggerBlobDownload(blob, filename || 'teachers_export.csv');
    }

    loadSavedConfig();

    global.IDCardGenerator = {
        FONT_OPTIONS,
        state,
        createDefaultConfig,
        deepClone,
        saveConfigToStorage,
        resetConfigToDefault,
        exportPresetJSON,
        importPresetJSON,
        splitSchoolName,
        renderIDCardCanvas,
        canvasToBlob,
        downloadSingleIDCard,
        downloadSchoolZip,
        downloadAllSchoolsZip,
        downloadSchoolA4SheetsZip,
        exportTeachersCSV,
        setSignatureFromFile,
        setSignatureFromDataUrl,
        setTemplateFromFile,
        resetTemplate
    };
})(window);
