/**
 * Interactive Card Designer Studio UI Controller
 * Connects per-field coordinate, photo, font, bold, color, drag-on-canvas,
 * and JSON preset controls to window.IDCardGenerator.
 */
(function (global) {
    'use strict';

    const ELEMENT_LIST = [
        { id: 'photo', label: 'Photo Frame' },
        { id: 'udise', label: 'UDISE Code' },
        { id: 'schoolLine1', label: 'School Line 1' },
        { id: 'schoolLine2', label: 'School Line 2' },
        { id: 'location', label: 'Location' },
        { id: 'teacherName', label: 'Teacher Name' },
        { id: 'designation', label: 'Designation' },
        { id: 'details', label: 'Details (4 Rows)' },
        { id: 'signatureImg', label: 'Signature Image' },
        { id: 'signatureText', label: 'Signature Text' }
    ];

    let selectedField = 'photo';
    let lastHitBoxes = {};
    let lastCardW = 638;
    let lastCardH = 1011;
    let dragState = null;
    let renderPending = false;
    let getPreviewSampleFn = null;

    function esc(s) {
        return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function init(opts) {
        getPreviewSampleFn = opts.getPreviewSample;
        renderElementTabs();
        renderInspector();
    }

    function renderElementTabs() {
        const container = document.getElementById('studio-element-tabs');
        if (!container) return;
        container.innerHTML = ELEMENT_LIST.map(el => {
            const active = el.id === selectedField;
            return `<button type="button" onclick="CardStudio.selectElement('${el.id}')" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
            }">${el.label}</button>`;
        }).join('');
    }

    function selectElement(id) {
        selectedField = id;
        renderElementTabs();
        renderInspector();
        schedulePreviewRender();
    }

    function numRow(label, value, onInputJs, min = -200, max = 2000, step = 1) {
        return `
            <div>
                <label class="block text-[11px] font-semibold text-gray-600 mb-1">${label}</label>
                <input type="number" value="${value}" min="${min}" max="${max}" step="${step}"
                    oninput="${onInputJs}"
                    class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>`;
    }

    function sliderRow(label, value, min, max, step, onInputJs, unit = '') {
        return `
            <div>
                <div class="flex justify-between text-[11px] font-semibold text-gray-600 mb-1">
                    <span>${label}</span>
                    <span class="font-mono text-blue-700">${value}${unit}</span>
                </div>
                <input type="range" value="${value}" min="${min}" max="${max}" step="${step}"
                    oninput="${onInputJs}"
                    class="w-full accent-blue-600 cursor-pointer">
            </div>`;
    }

    function fontControlsHtml(fieldKey, f) {
        const gen = global.IDCardGenerator;
        const fontOpts = gen.FONT_OPTIONS.map(o =>
            `<option value="${esc(o.value)}" ${f.family === o.value ? 'selected' : ''}>${esc(o.label)}</option>`
        ).join('');
        const weights = [
            ['400', 'Regular (400)'],
            ['500', 'Medium (500)'],
            ['600', 'SemiBold (600)'],
            ['700', 'Bold (700)'],
            ['800', 'ExtraBold (800)']
        ].map(([w, lbl]) => `<option value="${w}" ${String(f.weight) === w ? 'selected' : ''}>${lbl}</option>`).join('');

        const aligns = ['left', 'center', 'right'].map(a =>
            `<button type="button" onclick="CardStudio.setProp('${fieldKey}','align','${a}',true)" class="flex-1 py-1 text-xs font-medium rounded ${f.align === a ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'} capitalize">${a}</button>`
        ).join('');

        return `
            <div class="space-y-3">
                <div class="flex items-center justify-between">
                    <label class="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                        <input type="checkbox" ${f.visible ? 'checked' : ''} onchange="CardStudio.setProp('${fieldKey}','visible',this.checked,true)" class="rounded border-gray-300 text-blue-600">
                        Show This Field
                    </label>
                    <div class="flex items-center gap-2">
                        <label class="inline-flex items-center gap-1 text-xs text-gray-700 cursor-pointer">
                            <input type="checkbox" ${f.italic ? 'checked' : ''} onchange="CardStudio.setProp('${fieldKey}','italic',this.checked,true)" class="rounded border-gray-300 text-blue-600">
                            <i>Italic</i>
                        </label>
                        <label class="inline-flex items-center gap-1 text-xs text-gray-700 cursor-pointer">
                            <input type="checkbox" ${f.uppercase ? 'checked' : ''} onchange="CardStudio.setProp('${fieldKey}','uppercase',this.checked,true)" class="rounded border-gray-300 text-blue-600">
                            CAPS
                        </label>
                    </div>
                </div>

                ${fieldKey === 'udise' ? `
                <div>
                    <label class="block text-[11px] font-semibold text-gray-600 mb-1">Prefix Text</label>
                    <input type="text" value="${esc(f.prefix ?? '')}" oninput="CardStudio.setProp('udise','prefix',this.value,false)" class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white">
                </div>` : ''}

                ${fieldKey === 'signatureText' ? `
                <div>
                    <label class="block text-[11px] font-semibold text-gray-600 mb-1">Label Text</label>
                    <input type="text" value="${esc(f.text ?? '')}" oninput="CardStudio.setProp('signatureText','text',this.value,false)" class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white">
                </div>` : ''}

                <div class="grid grid-cols-3 gap-2">
                    ${numRow('X Position', f.x, `CardStudio.setProp('${fieldKey}','x',Number(this.value),false)`, 0, lastCardW, 1)}
                    ${numRow('Y Position', f.y, `CardStudio.setProp('${fieldKey}','y',Number(this.value),false)`, 0, lastCardH, 1)}
                    ${numRow('Max Width', f.maxWidth, `CardStudio.setProp('${fieldKey}','maxWidth',Number(this.value),false)`, 30, lastCardW, 2)}
                </div>

                ${fieldKey === 'schoolLine1' ? `
                <div class="grid grid-cols-2 gap-2">
                    ${numRow('Single-Line Y (if no Line 2)', f.singleLineY || f.y, `CardStudio.setProp('schoolLine1','singleLineY',Number(this.value),false)`, 0, lastCardH, 1)}
                    ${numRow('Min Auto-Fit Font Size', f.minFontSize || 14, `CardStudio.setProp('schoolLine1','minFontSize',Number(this.value),false)`, 8, 40, 1)}
                </div>` : ''}

                <div class="grid grid-cols-2 gap-2">
                    <div>
                        <label class="block text-[11px] font-semibold text-gray-600 mb-1">Font Size (px)</label>
                        <input type="number" value="${f.fontSize}" min="8" max="120" step="1" oninput="CardStudio.setProp('${fieldKey}','fontSize',Number(this.value),false)" class="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white">
                    </div>
                    <div>
                        <label class="block text-[11px] font-semibold text-gray-600 mb-1">Bold / Weight</label>
                        <select onchange="CardStudio.setProp('${fieldKey}','weight',this.value,false)" class="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white">
                            ${weights}
                        </select>
                    </div>
                </div>

                <div>
                    <label class="block text-[11px] font-semibold text-gray-600 mb-1">Font Family</label>
                    <select onchange="CardStudio.setProp('${fieldKey}','family',this.value,false)" class="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white">
                        ${fontOpts}
                    </select>
                </div>

                <div class="grid grid-cols-2 gap-2 items-end">
                    <div>
                        <label class="block text-[11px] font-semibold text-gray-600 mb-1">Text Color</label>
                        <div class="flex items-center gap-1.5">
                            <input type="color" value="${esc(f.color || '#000000')}" oninput="CardStudio.setProp('${fieldKey}','color',this.value,true)" class="h-8 w-10 rounded border border-gray-300 cursor-pointer p-0.5 bg-white">
                            <input type="text" value="${esc(f.color || '#000000')}" onchange="CardStudio.setProp('${fieldKey}','color',this.value,true)" class="flex-1 px-2 py-1.5 text-xs font-mono border border-gray-300 rounded-lg bg-white uppercase">
                        </div>
                    </div>
                    <div>
                        <label class="block text-[11px] font-semibold text-gray-600 mb-1">Alignment</label>
                        <div class="flex gap-1">${aligns}</div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderInspector() {
        const host = document.getElementById('studio-inspector');
        if (!host) return;
        const c = global.IDCardGenerator.state.config;

        if (selectedField === 'photo') {
            const p = c.photo;
            host.innerHTML = `
                <div class="space-y-3">
                    <div class="flex items-center justify-between">
                        <label class="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                            <input type="checkbox" ${p.visible ? 'checked' : ''} onchange="CardStudio.setProp('photo','visible',this.checked,true)" class="rounded border-gray-300 text-blue-600">
                            Show Teacher Photo
                        </label>
                        <div class="flex gap-1">
                            <button type="button" onclick="CardStudio.setProp('photo','shape','ellipse',true)" class="px-2.5 py-1 rounded text-xs font-medium ${p.shape === 'ellipse' ? 'bg-blue-600 text-white' : 'bg-white border border-gray-300 text-gray-700'}">Circle / Oval</button>
                            <button type="button" onclick="CardStudio.setProp('photo','shape','rect',true)" class="px-2.5 py-1 rounded text-xs font-medium ${p.shape === 'rect' ? 'bg-blue-600 text-white' : 'bg-white border border-gray-300 text-gray-700'}">Rectangle</button>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-2">
                        ${numRow('Center X', p.cx, `CardStudio.setProp('photo','cx',Number(this.value),false)`, 0, lastCardW, 0.5)}
                        ${numRow('Center Y', p.cy, `CardStudio.setProp('photo','cy',Number(this.value),false)`, 0, lastCardH, 0.5)}
                        ${numRow('Radius X (Half Width)', p.rx, `CardStudio.setProp('photo','rx',Number(this.value),false)`, 20, lastCardW / 2, 0.5)}
                        ${numRow('Radius Y (Half Height)', p.ry, `CardStudio.setProp('photo','ry',Number(this.value),false)`, 20, lastCardH / 2, 0.5)}
                    </div>

                    ${p.shape === 'rect' ? sliderRow('Corner Radius', p.cornerRadius || 0, 0, 120, 1, `CardStudio.setProp('photo','cornerRadius',Number(this.value),true)`, 'px') : ''}

                    <div class="grid grid-cols-2 gap-2 pt-1 border-t border-gray-200">
                        ${sliderRow('Default Zoom', p.zoom || 1, 0.7, 2.2, 0.02, `CardStudio.setProp('photo','zoom',Number(this.value),true)`, 'x')}
                        ${sliderRow('Face Vertical Bias', Math.round((p.faceBias ?? 0.22) * 100), 0, 100, 2, `CardStudio.setProp('photo','faceBias',Number(this.value)/100,true)`, '%')}
                    </div>

                    <div class="grid grid-cols-2 gap-2">
                        ${numRow('Photo Pan X', p.offsetX || 0, `CardStudio.setProp('photo','offsetX',Number(this.value),false)`, -150, 150, 1)}
                        ${numRow('Photo Pan Y', p.offsetY || 0, `CardStudio.setProp('photo','offsetY',Number(this.value),false)`, -150, 150, 1)}
                    </div>

                    <div class="grid grid-cols-2 gap-2 pt-1 border-t border-gray-200">
                        <div class="flex flex-col justify-center">
                            <label class="inline-flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                                <input type="checkbox" ${p.clearBackground ? 'checked' : ''} onchange="CardStudio.setProp('photo','clearBackground',this.checked,true)" class="rounded border-gray-300 text-blue-600">
                                White Fill Under Photo
                            </label>
                            <span class="text-[10px] text-gray-500 mt-0.5">Covers grey template silhouette</span>
                        </div>
                        ${numRow('White Clear Padding', p.clearPad ?? 3, `CardStudio.setProp('photo','clearPad',Number(this.value),false)`, 0, 25, 0.5)}
                    </div>

                    <div class="grid grid-cols-2 gap-2 items-end">
                        ${numRow('Frame Border Width', p.borderWidth || 0, `CardStudio.setProp('photo','borderWidth',Number(this.value),false)`, 0, 20, 0.5)}
                        <div>
                            <label class="block text-[11px] font-semibold text-gray-600 mb-1">Border Color</label>
                            <div class="flex items-center gap-1.5">
                                <input type="color" value="${esc(p.borderColor || '#093678')}" oninput="CardStudio.setProp('photo','borderColor',this.value,true)" class="h-8 w-10 rounded border border-gray-300 cursor-pointer p-0.5 bg-white">
                                <input type="text" value="${esc(p.borderColor || '#093678')}" onchange="CardStudio.setProp('photo','borderColor',this.value,true)" class="flex-1 px-2 py-1.5 text-xs font-mono border border-gray-300 rounded-lg bg-white uppercase">
                            </div>
                        </div>
                    </div>
                </div>
            `;
            return;
        }

        if (selectedField === 'details') {
            const d = c.details;
            const fontOpts = global.IDCardGenerator.FONT_OPTIONS.map(o =>
                `<option value="${esc(o.value)}" ${d.family === o.value ? 'selected' : ''}>${esc(o.label)}</option>`
            ).join('');
            const weightOpts = (sel) => [['400','Regular'],['500','Medium'],['600','SemiBold'],['700','Bold'],['800','ExtraBold']]
                .map(([w, lbl]) => `<option value="${w}" ${String(sel) === w ? 'selected' : ''}>${lbl}</option>`).join('');

            const rowsHtml = d.rows.map((r, idx) => `
                <div class="p-2 bg-white rounded-lg border border-gray-200 grid grid-cols-12 gap-1.5 items-center">
                    <div class="col-span-1 flex justify-center">
                        <input type="checkbox" ${r.visible !== false ? 'checked' : ''} onchange="CardStudio.setDetailRow(${idx},'visible',this.checked,true)" class="rounded border-gray-300 text-blue-600" title="Show row">
                    </div>
                    <div class="col-span-5">
                        <input type="text" value="${esc(r.label)}" oninput="CardStudio.setDetailRow(${idx},'label',this.value,false)" class="w-full px-2 py-1 text-xs border border-gray-200 rounded bg-gray-50" title="Row Label">
                    </div>
                    <div class="col-span-3">
                        <input type="number" value="${r.y}" oninput="CardStudio.setDetailRow(${idx},'y',Number(this.value),false)" class="w-full px-1.5 py-1 text-xs border border-gray-200 rounded" title="Y Position">
                    </div>
                    <div class="col-span-3">
                        <input type="number" value="${r.maxValueWidth}" oninput="CardStudio.setDetailRow(${idx},'maxValueWidth',Number(this.value),false)" class="w-full px-1.5 py-1 text-xs border border-gray-200 rounded" title="Max Value Width">
                    </div>
                </div>
            `).join('');

            host.innerHTML = `
                <div class="space-y-3">
                    <div class="flex flex-wrap items-center gap-3">
                        <label class="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 cursor-pointer">
                            <input type="checkbox" ${d.visible ? 'checked' : ''} onchange="CardStudio.setProp('details','visible',this.checked,true)" class="rounded text-blue-600"> Show Block
                        </label>
                        <label class="inline-flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer">
                            <input type="checkbox" ${d.showLabels ? 'checked' : ''} onchange="CardStudio.setProp('details','showLabels',this.checked,true)" class="rounded text-blue-600"> Show Labels
                        </label>
                        <label class="inline-flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer">
                            <input type="checkbox" ${d.showColons ? 'checked' : ''} onchange="CardStudio.setProp('details','showColons',this.checked,true)" class="rounded text-blue-600"> Show Colons
                        </label>
                        <label class="inline-flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer">
                            <input type="checkbox" ${d.uppercase ? 'checked' : ''} onchange="CardStudio.setProp('details','uppercase',this.checked,true)" class="rounded text-blue-600"> CAPS
                        </label>
                    </div>

                    <div class="grid grid-cols-3 gap-2">
                        ${numRow('Label X', d.labelX, `CardStudio.setProp('details','labelX',Number(this.value),false)`, 0, lastCardW, 1)}
                        ${numRow('Colon X', d.colonX, `CardStudio.setProp('details','colonX',Number(this.value),false)`, 0, lastCardW, 1)}
                        ${numRow('Value X', d.valueX, `CardStudio.setProp('details','valueX',Number(this.value),false)`, 0, lastCardW, 1)}
                    </div>

                    <div class="grid grid-cols-3 gap-2">
                        ${numRow('Font Size', d.fontSize, `CardStudio.setProp('details','fontSize',Number(this.value),false)`, 10, 60, 1)}
                        <div>
                            <label class="block text-[11px] font-semibold text-gray-600 mb-1">Label Bold</label>
                            <select onchange="CardStudio.setProp('details','labelWeight',this.value,false)" class="w-full px-1.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white">${weightOpts(d.labelWeight)}</select>
                        </div>
                        <div>
                            <label class="block text-[11px] font-semibold text-gray-600 mb-1">Value Bold</label>
                            <select onchange="CardStudio.setProp('details','valueWeight',this.value,false)" class="w-full px-1.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white">${weightOpts(d.valueWeight)}</select>
                        </div>
                    </div>

                    <div>
                        <label class="block text-[11px] font-semibold text-gray-600 mb-1">Font Family</label>
                        <select onchange="CardStudio.setProp('details','family',this.value,false)" class="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white">${fontOpts}</select>
                    </div>

                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label class="block text-[11px] font-semibold text-gray-600 mb-1">Label Color</label>
                            <div class="flex items-center gap-1.5">
                                <input type="color" value="${esc(d.labelColor || '#0a0a0a')}" oninput="CardStudio.setProp('details','labelColor',this.value,true)" class="h-8 w-9 rounded border border-gray-300 cursor-pointer p-0.5 bg-white">
                                <input type="text" value="${esc(d.labelColor || '#0a0a0a')}" onchange="CardStudio.setProp('details','labelColor',this.value,true)" class="flex-1 px-2 py-1.5 text-xs font-mono border border-gray-300 rounded-lg bg-white uppercase">
                            </div>
                        </div>
                        <div>
                            <label class="block text-[11px] font-semibold text-gray-600 mb-1">Value Color</label>
                            <div class="flex items-center gap-1.5">
                                <input type="color" value="${esc(d.valueColor || '#0a0a0a')}" oninput="CardStudio.setProp('details','valueColor',this.value,true)" class="h-8 w-9 rounded border border-gray-300 cursor-pointer p-0.5 bg-white">
                                <input type="text" value="${esc(d.valueColor || '#0a0a0a')}" onchange="CardStudio.setProp('details','valueColor',this.value,true)" class="flex-1 px-2 py-1.5 text-xs font-mono border border-gray-300 rounded-lg bg-white uppercase">
                            </div>
                        </div>
                    </div>

                    <div class="pt-1 border-t border-gray-200 space-y-1.5">
                        <div class="flex items-center justify-between">
                            <span class="text-[11px] font-bold text-gray-700 uppercase">Individual Rows (Label | Y | MaxW)</span>
                            <button type="button" onclick="CardStudio.nudgeAllRowsY()" class="text-[11px] text-blue-600 hover:underline font-medium">Evenly Space</button>
                        </div>
                        ${rowsHtml}
                    </div>
                </div>
            `;
            return;
        }

        if (selectedField === 'signatureImg') {
            const si = c.signatureImg;
            host.innerHTML = `
                <div class="space-y-3">
                    <label class="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                        <input type="checkbox" ${si.visible ? 'checked' : ''} onchange="CardStudio.setProp('signatureImg','visible',this.checked,true)" class="rounded text-blue-600">
                        Show Uploaded Signature Image
                    </label>
                    <div class="p-3 rounded-lg bg-white border border-gray-200 space-y-2">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-semibold text-gray-700">Signature Image File</span>
                            <button type="button" onclick="clearSignature()" class="text-xs text-red-600 hover:underline">Remove</button>
                        </div>
                        <input id="sig-file-input" type="file" accept="image/*" onchange="handleSignatureUpload(event)" class="block w-full text-xs text-gray-600 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer">
                        <label class="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                            <input id="sig-remove-bg" type="checkbox" ${global.IDCardGenerator.state.removeSigBg ? 'checked' : ''} onchange="toggleSignatureBgRemoval(event)" class="rounded border-gray-300 text-blue-600">
                            Auto-remove white paper background
                        </label>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        ${numRow('Center X', si.centerX, `CardStudio.setProp('signatureImg','centerX',Number(this.value),false)`, 0, lastCardW, 1)}
                        ${numRow('Bottom Y (Above Line)', si.bottomY, `CardStudio.setProp('signatureImg','bottomY',Number(this.value),false)`, 0, lastCardH, 1)}
                        ${numRow('Max Width', si.maxWidth, `CardStudio.setProp('signatureImg','maxWidth',Number(this.value),false)`, 30, lastCardW, 2)}
                        ${numRow('Max Height', si.maxHeight, `CardStudio.setProp('signatureImg','maxHeight',Number(this.value),false)`, 15, 250, 2)}
                    </div>
                </div>
            `;
            return;
        }

        // Standard text element
        const fieldObj = c[selectedField];
        if (fieldObj) {
            host.innerHTML = fontControlsHtml(selectedField, fieldObj);
        }
    }

    function setProp(fieldKey, prop, value, reRenderInspector) {
        const c = global.IDCardGenerator.state.config;
        if (!c[fieldKey]) return;
        c[fieldKey][prop] = value;
        global.IDCardGenerator.saveConfigToStorage();
        if (reRenderInspector) renderInspector();
        schedulePreviewRender();
    }

    function setDetailRow(rowIdx, prop, value, reRenderInspector) {
        const rows = global.IDCardGenerator.state.config.details.rows;
        if (!rows[rowIdx]) return;
        rows[rowIdx][prop] = value;
        global.IDCardGenerator.saveConfigToStorage();
        if (reRenderInspector) renderInspector();
        schedulePreviewRender();
    }

    function nudgeAllRowsY() {
        const rows = global.IDCardGenerator.state.config.details.rows;
        if (rows.length < 2) return;
        const startY = Number(rows[0].y) || 705;
        const stepStr = prompt('Enter vertical spacing between rows in pixels (default 46):', '46');
        const step = Number(stepStr);
        if (!step || isNaN(step)) return;
        rows.forEach((r, idx) => { r.y = Math.round(startY + idx * step); });
        global.IDCardGenerator.saveConfigToStorage();
        renderInspector();
        schedulePreviewRender();
    }

    function schedulePreviewRender() {
        if (renderPending) return;
        renderPending = true;
        requestAnimationFrame(async () => {
            renderPending = false;
            await renderPreviewNow();
        });
    }

    async function renderPreviewNow() {
        const host = document.getElementById('studio-preview-host');
        if (!host) return;
        const sample = getPreviewSampleFn ? getPreviewSampleFn() : { teacher: {}, school: null };
        try {
            const { canvas, hitBoxes, cardW, cardH } = await global.IDCardGenerator.renderIDCardCanvas(
                sample.teacher,
                sample.school,
                { scaleOverride: 1, showGuides: true, selectedField }
            );
            lastHitBoxes = hitBoxes;
            lastCardW = cardW;
            lastCardH = cardH;

            canvas.style.width = '100%';
            canvas.style.maxWidth = '360px';
            canvas.style.height = 'auto';
            canvas.style.display = 'block';
            canvas.style.cursor = 'grab';
            canvas.style.touchAction = 'none';
            attachCanvasPointerEvents(canvas);

            host.innerHTML = '';
            host.appendChild(canvas);

            const dimLabel = document.getElementById('studio-template-dims');
            if (dimLabel) dimLabel.textContent = `${cardW} × ${cardH} px`;
        } catch (err) {
            host.innerHTML = `<div class="p-6 text-xs text-red-600">${esc(err.message)}</div>`;
        }
    }

    function getLogicalPoint(canvas, clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: ((clientX - rect.left) / rect.width) * lastCardW,
            y: ((clientY - rect.top) / rect.height) * lastCardH
        };
    }

    function hitTestElement(pt) {
        // Check currently selected first so dragging it feels natural
        const keys = [selectedField, ...Object.keys(lastHitBoxes).filter(k => k !== selectedField)];
        for (const k of keys) {
            const b = lastHitBoxes[k];
            if (!b) continue;
            if (pt.x >= b.x - 6 && pt.x <= b.x + b.w + 6 && pt.y >= b.y - 6 && pt.y <= b.y + b.h + 6) {
                return k;
            }
        }
        return null;
    }

    function attachCanvasPointerEvents(canvas) {
        canvas.onpointerdown = (e) => {
            const pt = getLogicalPoint(canvas, e.clientX, e.clientY);
            const hit = hitTestElement(pt);
            if (!hit) return;
            if (hit !== selectedField) {
                selectedField = hit;
                renderElementTabs();
                renderInspector();
            }
            canvas.setPointerCapture(e.pointerId);
            canvas.style.cursor = 'grabbing';
            const c = global.IDCardGenerator.state.config;
            dragState = {
                field: hit,
                startPt: pt,
                orig: global.IDCardGenerator.deepClone(c[hit])
            };
        };

        canvas.onpointermove = (e) => {
            if (!dragState) return;
            const pt = getLogicalPoint(canvas, e.clientX, e.clientY);
            const dx = Math.round((pt.x - dragState.startPt.x) * 2) / 2;
            const dy = Math.round((pt.y - dragState.startPt.y) * 2) / 2;
            const c = global.IDCardGenerator.state.config;
            const f = dragState.field;

            if (f === 'photo') {
                c.photo.cx = Math.round((dragState.orig.cx + dx) * 2) / 2;
                c.photo.cy = Math.round((dragState.orig.cy + dy) * 2) / 2;
            } else if (f === 'signatureImg') {
                c.signatureImg.centerX = Math.round(dragState.orig.centerX + dx);
                c.signatureImg.bottomY = Math.round(dragState.orig.bottomY + dy);
            } else if (f === 'details') {
                c.details.labelX = Math.round(dragState.orig.labelX + dx);
                c.details.colonX = Math.round(dragState.orig.colonX + dx);
                c.details.valueX = Math.round(dragState.orig.valueX + dx);
                c.details.rows.forEach((r, i) => { r.y = Math.round(dragState.orig.rows[i].y + dy); });
            } else if (c[f]) {
                c[f].x = Math.round(dragState.orig.x + dx);
                c[f].y = Math.round(dragState.orig.y + dy);
            }
            schedulePreviewRender();
        };

        const endDrag = () => {
            if (!dragState) return;
            dragState = null;
            canvas.style.cursor = 'grab';
            global.IDCardGenerator.saveConfigToStorage();
            renderInspector();
        };
        canvas.onpointerup = endDrag;
        canvas.onpointercancel = endDrag;
    }

    global.CardStudio = {
        init,
        selectElement,
        setProp,
        setDetailRow,
        nudgeAllRowsY,
        renderInspector,
        renderElementTabs,
        schedulePreviewRender,
        renderPreviewNow
    };
})(window);
