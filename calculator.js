/**
 * Calculator Orchestrator
 *
 * Connects the UI inputs to the data types and calculation engine,
 * then renders results back to the HTML.
 */

// ─── State ───────────────────────────────────────────────────────────────────

let selectedMethod = 'Shear Analogy';

// ─── DOM References ──────────────────────────────────────────────────────────

const $ = (id) => document.getElementById(id);

const elGrade       = $('inputGrade');
const elLayers      = $('inputLayers');
const elThickness   = $('inputThickness');
const elLength      = $('inputLength');
const elBeff        = $('inputBeff');
const elBtnCalc     = $('btnCalculate');
const elErrorBox    = $('errorBox');
const elBtnSA       = $('btnShearAnalogy');
const elBtnGamma    = $('btnGamma');

const elSectionLayup     = $('sectionLayup');
const elSectionProps     = $('sectionProps');
const elSectionStiffness = $('sectionStiffness');

// ─── Method Toggle ───────────────────────────────────────────────────────────

function setMethod(method) {
    selectedMethod = method;

    // Update toggle buttons
    document.querySelectorAll('#methodToggle .toggle-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.method === method);
    });

    // Update layer options based on method
    updateLayerOptions();

    // Hide output when method changes
    hideOutput();
}

function updateLayerOptions() {
    const current = parseInt(elLayers.value);

    if (selectedMethod === 'Gamma') {
        // Gamma only supports 3 or 5 layers
        elLayers.innerHTML = `
            <option value="3">3</option>
            <option value="5">5</option>
        `;
        // Keep current if valid, else default to 5
        elLayers.value = (current === 3 || current === 5) ? current : 5;
    } else {
        // Shear Analogy supports 3-9 layers (odd for symmetry)
        elLayers.innerHTML = `
            <option value="3">3</option>
            <option value="5">5</option>
            <option value="7">7</option>
            <option value="9">9</option>
        `;
        elLayers.value = [3,5,7,9].includes(current) ? current : 5;
    }
}

elBtnSA.addEventListener('click', () => setMethod('Shear Analogy'));
elBtnGamma.addEventListener('click', () => setMethod('Gamma'));

// ─── Hide / Show Output ──────────────────────────────────────────────────────

function hideOutput() {
    elSectionLayup.classList.remove('visible');
    elSectionProps.classList.remove('visible');
    elSectionStiffness.classList.remove('visible');
    elErrorBox.style.display = 'none';
}

function showOutput() {
    elSectionLayup.classList.add('visible');
    elSectionProps.classList.add('visible');
    elSectionStiffness.classList.add('visible');
}

// ─── Build Layup from Inputs ─────────────────────────────────────────────────

function buildLayup() {
    const gradeName = elGrade.value;
    const grade = MaterialGrade.findByName(gradeName);
    if (!grade) throw new Error(`Unknown grade: ${gradeName}`);

    const numLayers = parseInt(elLayers.value);
    const thickness = parseFloat(elThickness.value);
    const length    = parseFloat(elLength.value);
    const beff      = parseFloat(elBeff.value);

    if (isNaN(thickness) || thickness <= 0) throw new Error('Thickness must be > 0');
    if (isNaN(length)    || length <= 0)    throw new Error('Length must be > 0');
    if (isNaN(beff)      || beff <= 0)      throw new Error('beff must be > 0');

    // Generate layers with alternating orientation (0/90/0/90/0...)
    const orientations = CLTLayupType.generateDefaultOrientations(numLayers);
    const layers = orientations.map(o => new CLTLayerType(thickness, o));

    return new CLTLayupType(grade, layers, beff, length);
}

// ─── Render Layup Visualization ──────────────────────────────────────────────

function renderLayup(layup) {
    const container = $('layupVisual');
    container.innerHTML = '';

    layup.getLayers().forEach((layer, i) => {
        const bar = document.createElement('div');
        const isLong = layer.isLongitudinal();
        bar.className = `layer-bar ${isLong ? 'longitudinal' : 'transverse'}`;
        bar.innerHTML = `
            <span>Layer ${i + 1}</span>
            <span>${layer.orientation}° ${isLong ? '→' : '↑'}</span>
            <span>${layer.thickness} mm</span>
        `;
        bar.style.animationDelay = `${i * 60}ms`;
        container.appendChild(bar);
    });

    $('chipThickness').textContent = `Total: ${layup.getTotalThickness()} mm`;
}

// ─── Render Section Properties Table ─────────────────────────────────────────

function renderSectionPropsTable(result) {
    const table = $('tableSectionProps');
    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');

    if (result.method === 'Shear Analogy') {
        thead.innerHTML = `<tr>
            <th>Layer</th>
            <th>t<sub>i</sub> (mm)</th>
            <th>y<sub>i</sub> (mm)</th>
            <th>θ<sub>i</sub> (°)</th>
            <th>E<sub>i,XX</sub> (MPa)</th>
            <th>h<sub>i</sub> (mm)</th>
            <th>G<sub>i</sub> (MPa)</th>
        </tr>`;
        tbody.innerHTML = result.layers.map(l => `<tr>
            <td>T${l.layerIndex}</td>
            <td>${l.ti}</td>
            <td>${l.yi.toFixed(1)}</td>
            <td>${l.theta}</td>
            <td>${l.Ei_XX}</td>
            <td>${l.hi.toFixed(1)}</td>
            <td>${l.Gi}</td>
        </tr>`).join('');
    } else {
        // Gamma — show effective layers info
        thead.innerHTML = `<tr>
            <th>Layer</th>
            <th>t<sub>i</sub> (mm)</th>
            <th>θ<sub>i</sub> (°)</th>
            <th>E<sub>i,XX</sub> (MPa)</th>
            <th>γ<sub>i</sub></th>
            <th>a<sub>i</sub> (mm)</th>
            <th>G<sub>R</sub> (MPa)</th>
        </tr>`;
        tbody.innerHTML = result.layers.map(l => `<tr>
            <td>T${l.layerIndex}</td>
            <td>${l.ti}</td>
            <td>${l.theta}</td>
            <td>${l.Ei_XX}</td>
            <td>${l.gi !== null ? l.gi.toFixed(10) : '—'}</td>
            <td>${l.ai !== null ? l.ai.toFixed(6) : '—'}</td>
            <td>${l.GR !== null ? l.GR : '—'}</td>
        </tr>`).join('');
    }
}

// ─── Render Stiffness Table ──────────────────────────────────────────────────

function renderStiffnessTable(result) {
    const table = $('tableStiffness');
    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');
    const tfoot = table.querySelector('tfoot');

    $('stiffnessTitle').textContent =
        result.method === 'Shear Analogy'
            ? 'Effective Flexural Stiffness — Shear Analogy'
            : 'Effective Flexural Stiffness — Gamma Method';

    if (result.method === 'Shear Analogy') {
        thead.innerHTML = `<tr>
            <th>Layer</th>
            <th>b<sub>eff</sub>·t<sub>i</sub>³/12 (mm⁴)</th>
            <th>b<sub>eff</sub>·t<sub>i</sub>·h<sub>i</sub>² (mm⁴)</th>
            <th>E<sub>i,XX</sub> (MPa)</th>
            <th>E<sub>i</sub>I<sub>i</sub> (N-mm²/m)</th>
        </tr>`;
        tbody.innerHTML = result.layers.map(l => `<tr>
            <td>T${l.layerIndex}</td>
            <td>${formatNum(l.beff_ti3_12)}</td>
            <td>${formatNum(l.beff_ti_hi2)}</td>
            <td>${l.Ei_XX}</td>
            <td>${formatNum(l.EiIi)}</td>
        </tr>`).join('');
        tfoot.innerHTML = `<tr>
            <td colspan="4" style="text-align:right">ΣE<sub>i</sub>I<sub>i</sub></td>
            <td>${formatNum(result.EI_eff)}</td>
        </tr>`;
    } else {
        thead.innerHTML = `<tr>
            <th>Layer</th>
            <th>b<sub>eff</sub>·t<sub>i</sub>³/12 (mm⁴)</th>
            <th>γ<sub>i</sub>·b<sub>eff</sub>·t<sub>i</sub>·a<sub>i</sub>² (mm⁴)</th>
            <th>E<sub>i,XX</sub> (MPa)</th>
            <th>EI<sub>eff,γ</sub> (N-mm²/m)</th>
        </tr>`;
        tbody.innerHTML = result.layers.map(l => {
            if (l.gi !== null) {
                return `<tr>
                    <td>T${l.layerIndex}</td>
                    <td>${formatNum(l.beff_ti3_12)}</td>
                    <td>${formatNum(l.gi * l.beff_ti_hi2)}</td>
                    <td>${l.Ei_XX}</td>
                    <td>${formatNum(l.EiIi)}</td>
                </tr>`;
            } else {
                return `<tr style="opacity:.45">
                    <td>T${l.layerIndex}</td>
                    <td colspan="4" style="text-align:center;font-style:italic">Cross layer (90°) — not effective</td>
                </tr>`;
            }
        }).join('');
        tfoot.innerHTML = `<tr>
            <td colspan="4" style="text-align:right">ΣEI<sub>eff,γ</sub></td>
            <td>${formatNum(result.EI_eff)}</td>
        </tr>`;
    }

    // EI Result
    $('eiValue').textContent = formatNum(result.EI_eff);
}

// ─── Number Formatting ──────────────────────────────────────────────────────

function formatNum(n) {
    if (n === 0) return '0';
    // Use locale formatting with enough precision
    return n.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });
}

// ─── Calculate Button Handler ────────────────────────────────────────────────

elBtnCalc.addEventListener('click', () => {
    elErrorBox.style.display = 'none';

    try {
        const layup = buildLayup();
        const result = PanelProperties.calculate(layup, selectedMethod);

        // Render
        renderLayup(layup);
        renderSectionPropsTable(result);
        renderStiffnessTable(result);
        showOutput();

    } catch (err) {
        hideOutput();
        elErrorBox.textContent = err.message;
        elErrorBox.style.display = 'block';
    }
});

// ─── Init ────────────────────────────────────────────────────────────────────

updateLayerOptions();
