
const I18N = {
    en: {
        tabCalc: 'Calc',
        tabConvert: 'Convert',
        catCurrency: 'ETB / USD',
        catLength: 'Length',
        catMass: 'Mass',
        catTemp: 'Temp',
        catData: 'Data',
        catArea: 'Area',
        catVolume: 'Volume',
        catSpeed: 'Speed',
        from: 'From',
        to: 'To',
        sendToCalc: 'Use Result in Calculator →',
        history: 'Paper Tape',
        clear: 'Clear',
        noHistory: 'Tape empty',
        copied: 'COPIED',
        error: 'Math Error',
        hint: 'Keyboard: 0–9, + − * /, Enter (=), Backspace, Esc'
    },
    ti: {
        tabCalc: 'ካልኩሌተር',
        tabConvert: 'መቀየሪ',
        catCurrency: 'ብር / ዶላር',
        catLength: 'ንውሓት',
        catMass: 'ክብደት',
        catTemp: 'ሙቐት',
        catData: 'ዳታ (MB/GB)',
        catArea: 'መጠን',
        catVolume: 'የጥበብ መጠን',
        catSpeed: 'ውድብ',
        from: 'ካብ',
        to: 'ናብ',
        sendToCalc: 'ውጽኢት ናብ ካልኩሌተር ስደድ →',
        history: 'ታሪኽ ሕሳብ',
        clear: 'ኣጽሪ',
        noHistory: 'ባዶ እዩ',
        copied: 'ተቐዲሑ',
        error: 'ጌጋ ሕሳብ',
        hint: 'ኪቦርድ: 0–9, + − * /, Enter (=), Backspace, Esc'
    },
    am: {
        tabCalc: 'ካልኩሌተር',
        tabConvert: 'መቀየሪያ',
        catCurrency: 'ብር / ዶላር',
        catLength: 'ርዝመት',
        catMass: 'ክብደት',
        catTemp: 'ሙቀት',
        catData: 'ዳታ (MB/GB)',
        catArea: 'አዘገጃ',
        catVolume: 'የጥበብ መጠን',
        catSpeed: 'ውድብ',
        from: 'ከ',
        to: 'ወደ',
        sendToCalc: 'ውጤቱን ወደ ካልኩሌተር ላክ →',
        history: 'የስሌት ታሪክ',
        clear: 'አጥፋ',
        noHistory: 'ባዶ ነው',
        copied: 'ተቀድቷል',
        error: 'የስሌት ስህተት',
        hint: 'ኪቦርድ: 0–9, + − * /, Enter (=), Backspace, Esc'
    }
};

const SCI_LABELS = {
    sin: ['sin', 'sin⁻¹'],
    cos: ['cos', 'cos⁻¹'],
    tan: ['tan', 'tan⁻¹'],
    log: ['log', '10ˣ'],
    ln: ['ln', 'eˣ'],
    sqrt: ['√', '∛'],
    sq: ['x²', 'x³']
};

const tabCalc = document.getElementById('tabCalc');
const tabConvert = document.getElementById('tabConvert');
const calcView = document.getElementById('calcView');
const convertView = document.getElementById('convertView');

const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const copyBtn = document.getElementById('copyBtn');
const angleBadge = document.getElementById('angleBadge');
const invBadge = document.getElementById('invBadge');
const memIndicator = document.getElementById('memIndicator');
const angleToggle = document.getElementById('angleToggle');
const invToggle = document.getElementById('invToggle');
const historyHeading = document.getElementById('historyHeading');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const hintText = document.getElementById('hintText');
const langBtns = document.querySelectorAll('.lang-btn');


const catPills = document.querySelectorAll('.cat-pill');
const rateBar = document.getElementById('rateBar');
const usdRateInput = document.getElementById('usdRateInput');
const convFromVal = document.getElementById('convFromVal');
const convToVal = document.getElementById('convToVal');
const convFromUnit = document.getElementById('convFromUnit');
const convToUnit = document.getElementById('convToUnit');
const swapUnitsBtn = document.getElementById('swapUnitsBtn');
const sendToCalcBtn = document.getElementById('sendToCalcBtn');

const state = {
    lang: localStorage.getItem('gm_calc_lang') || 'en',
    view: 'calc',
    expr: '',
    lastResult: '0',
    justEvaluated: false,
    isDeg: true,
    isInv: false,
    convCat: 'currency',
    usdToEtb: Number(localStorage.getItem('gm_calc_usd_etb') || 130),
    memory: Number(localStorage.getItem('gm_calc_mem') || 0),
    history: JSON.parse(localStorage.getItem('gm_calc_history') || '[]')
};

function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

function applyLanguage(lang) {
    if (!I18N[lang]) lang = 'en';
    state.lang = lang;
    localStorage.setItem('gm_calc_lang', lang);
    document.documentElement.lang = lang;

    langBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.lang === lang));
    tabCalc.textContent = t('tabCalc');
    tabConvert.textContent = t('tabConvert');
    document.getElementById('catCurrency').textContent = t('catCurrency');
    document.getElementById('catLength').textContent = t('catLength');
    document.getElementById('catMass').textContent = t('catMass');
    document.getElementById('catTemp').textContent = t('catTemp');
    document.getElementById('catData').textContent = t('catData');
    document.getElementById('catArea').textContent = t('catArea');
    document.getElementById('catVolume').textContent = t('catVolume');
    document.getElementById('catSpeed').textContent = t('catSpeed');
    document.getElementById('fromLabel').textContent = t('from');
    document.getElementById('toLabel').textContent = t('to');
    sendToCalcBtn.textContent = t('sendToCalc');
    historyHeading.textContent = t('history');
    clearHistoryBtn.textContent = t('clear');
    hintText.textContent = t('hint');
    renderHistory();
}

langBtns.forEach(btn => btn.addEventListener('click', () => applyLanguage(btn.dataset.lang)));


function switchView(viewName) {
    state.view = viewName;
    const isCalc = viewName === 'calc';
    tabCalc.classList.toggle('active', isCalc);
    tabConvert.classList.toggle('active', !isCalc);
    calcView.hidden = !isCalc;
    convertView.hidden = isCalc;
    if (!isCalc) runConversion();
}

tabCalc.addEventListener('click', () => switchView('calc'));
tabConvert.addEventListener('click', () => switchView('convert'));


function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error('Invalid factorial');
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
}

function nPr(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) throw new Error('Invalid nPr');
    return factorial(n) / factorial(n - r);
}

function nCr(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) throw new Error('Invalid nCr');
    return factorial(n) / (factorial(r) * factorial(n - r));
}

function evaluateExpression(raw) {
    if (!raw || !raw.trim()) return null;

    let sanitized = raw
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/−/g, '-')
        .replace(/π/g, 'Math.PI')
        .replace(/\bpi\b/g, 'Math.PI')
        .replace(/\be\b/g, 'Math.E')
        .replace(/\bAns\b/g, `(${state.lastResult})`)
        .replace(/(\d+)\s*P\s*(\d+)/g, 'nPr($1,$2)')
        .replace(/(\d+)\s*C\s*(\d+)/g, 'nCr($1,$2)')
        .replace(/\^/g, '**')
        .replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

    const openCount = (sanitized.match(/\(/g) || []).length;
    const closeCount = (sanitized.match(/\)/g) || []).length;
    if (openCount > closeCount) {
        sanitized += ')'.repeat(openCount - closeCount);
    }

    const toRad = x => (state.isDeg ? (x * Math.PI) / 180 : x);
    const fromRad = x => (state.isDeg ? (x * 180) / Math.PI : x);

    const sin = x => Math.sin(toRad(x));
    const cos = x => Math.cos(toRad(x));
    const tan = x => {
        if (state.isDeg && Math.abs(x % 180) === 90) throw new Error('Undefined');
        return Math.tan(toRad(x));
    };
    const asin = x => fromRad(Math.asin(x));
    const acos = x => fromRad(Math.acos(x));
    const atan = x => fromRad(Math.atan(x));
    const log = x => Math.log10(x);
    const ln = x => Math.log(x);
    const sqrt = x => Math.sqrt(x);
    const cbrt = x => Math.cbrt(x);
    const abs = x => Math.abs(x);
    const fact = x => factorial(x);

    const allowedRegex = /Math\.(PI|E)|asin|acos|atan|sin|cos|tan|log|ln|sqrt|cbrt|abs|fact|nPr|nCr/g;
    const stripped = sanitized.replace(allowedRegex, '');
    if (/[a-zA-Z_$]/.test(stripped)) throw new Error('Invalid token');

    const fn = new Function(
        'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', 'sqrt', 'cbrt', 'abs', 'fact', 'nPr', 'nCr',
        `"use strict"; return (${sanitized});`
    );
    const val = fn(sin, cos, tan, asin, acos, atan, log, ln, sqrt, cbrt, abs, fact, nPr, nCr);

    if (typeof val !== 'number' || !isFinite(val)) throw new Error('Math Error');
    return Number(val.toPrecision(12));
}

function formatNumber(num) {
    if (num === null || num === undefined) return '0';
    const [intPart, decPart] = String(num).split('.');
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

function updateDisplay() {
    expressionEl.textContent = state.expr || '0';
    angleBadge.textContent = state.isDeg ? 'DEG' : 'RAD';
    invBadge.hidden = !state.isInv;
    memIndicator.hidden = state.memory === 0;

    if (!state.expr) {
        resultEl.textContent = state.lastResult;
        return;
    }

    try {
        const preview = evaluateExpression(state.expr);
        if (preview !== null) {
            resultEl.textContent = formatNumber(preview);
        }
    } catch (_) {  }
}


function appendValue(val) {
    if (state.justEvaluated) {
        if (/^[0-9.(]|^(pi|e|Ans)$/.test(val)) {
            state.expr = '';
        }
        state.justEvaluated = false;
    }

    if (state.expr && /[0-9)e]$/.test(state.expr) && /^(pi|e|Ans|\()$/.test(val)) {
        state.expr += '*';
    } else if (state.expr && /(pi|e|Ans|\))$/.test(state.expr) && /^[0-9.]$/.test(val)) {
        state.expr += '*';
    }

    if (val === '.') {
        const lastNum = state.expr.split(/[^0-9.]/).pop();
        if (lastNum.includes('.')) return;
        if (!lastNum) state.expr += '0';
    }

    state.expr += val;
    updateDisplay();
}

function appendScientificFn(fnKey) {
    if (state.justEvaluated) {
        if (['sq', 'cube', 'invX', 'fact', 'nPr', 'nCr'].includes(fnKey)) {
            state.expr = state.lastResult;
        } else {
            state.expr = '';
        }
        state.justEvaluated = false;
    }

    const base = state.expr || state.lastResult;

    switch (fnKey) {
        case 'sq': state.expr = `${base}^2`; break;
        case 'cube': state.expr = `${base}^3`; break;
        case 'invX': state.expr = `1/(${base})`; break;
        case 'pow10':
            if (state.expr && /[0-9)e]$/.test(state.expr)) state.expr += '*';
            state.expr += '10^(';
            break;
        case 'expE':
            if (state.expr && /[0-9)e]$/.test(state.expr)) state.expr += '*';
            state.expr += 'e^(';
            break;
        case 'fact': state.expr = `fact(${base})`; break;
        case 'nPr':
            if (!state.expr) state.expr = state.lastResult;
            state.expr += 'P';
            break;
        case 'nCr':
            if (!state.expr) state.expr = state.lastResult;
            state.expr += 'C';
            break;
        default:
            if (state.expr && /[0-9)e]$/.test(state.expr)) state.expr += '*';
            state.expr += `${fnKey}(`;
            break;
    }
    updateDisplay();
}

function toggleSign() {
    const target = state.expr || state.lastResult;
    if (!target || target === '0') return;
    if (target.startsWith('-(') && target.endsWith(')')) {
        state.expr = target.slice(2, -1);
    } else if (target.startsWith('-')) {
        state.expr = target.slice(1);
    } else {
        state.expr = `-(${target})`;
    }
    state.justEvaluated = false;
    updateDisplay();
}

function toggleParenthesis() {
    if (state.justEvaluated) {
        state.expr = '';
        state.justEvaluated = false;
    }
    const openCount = (state.expr.match(/\(/g) || []).length;
    const closeCount = (state.expr.match(/\)/g) || []).length;
    if (openCount > closeCount && /[0-9)e]$/.test(state.expr)) {
        state.expr += ')';
    } else {
        if (state.expr && /[0-9)e]$/.test(state.expr)) state.expr += '*';
        state.expr += '(';
    }
    updateDisplay();
}

function clearAll() {
    state.expr = '';
    state.lastResult = '0';
    state.justEvaluated = false;
    updateDisplay();
}

function backspace() {
    if (state.justEvaluated) state.justEvaluated = false;
    const fnMatch = state.expr.match(/(asin\(|acos\(|atan\(|sin\(|cos\(|tan\(|log\(|ln\(|sqrt\(|cbrt\(|abs\(|fact\(|Ans|pi)$/);
    if (fnMatch) {
        state.expr = state.expr.slice(0, -fnMatch[0].length);
    } else {
        state.expr = state.expr.slice(0, -1);
    }
    updateDisplay();
}

function commitEquals() {
    if (!state.expr) return;
    try {
        const computed = evaluateExpression(state.expr);
        addHistoryItem(state.expr, formatNumber(computed));
        state.lastResult = String(computed);
        state.expr = String(computed);
        state.justEvaluated = true;
        resultEl.textContent = formatNumber(computed);
        expressionEl.textContent = formatNumber(computed);
    } catch (_) {
        resultEl.textContent = t('error');
        state.justEvaluated = true;
    }
}


const UNIT_DEFS = {
    currency: {
        units: ['USD', 'ETB', 'EUR', 'SAR'],
        toBase: (val, unit, rate) => {
            if (unit === 'USD') return val;
            if (unit === 'ETB') return val / rate;
            if (unit === 'EUR') return val * 1.08;
            if (unit === 'SAR') return val / 3.75;
            return val;
        },
        fromBase: (usd, unit, rate) => {
            if (unit === 'USD') return usd;
            if (unit === 'ETB') return usd * rate;
            if (unit === 'EUR') return usd / 1.08;
            if (unit === 'SAR') return usd * 3.75;
            return usd;
        }
    },
    length: {
        units: ['m', 'km', 'cm', 'ft', 'in', 'mi'],
        factors: { m: 1, km: 1000, cm: 0.01, ft: 0.3048, in: 0.0254, mi: 1609.344 }
    },
    mass: {
        units: ['kg', 'g', 'lb', 'oz', 'Quintal'],
        factors: { kg: 1, g: 0.001, lb: 0.45359237, oz: 0.0283495, Quintal: 100 }
    },
    temp: {
        units: ['°C', '°F', 'K'],
        toBase: (val, u) => (u === '°F' ? ((val - 32) * 5) / 9 : u === 'K' ? val - 273.15 : val),
        fromBase: (c, u) => (u === '°F' ? (c * 9) / 5 + 32 : u === 'K' ? c + 273.15 : c)
    },
    data: {
        units: ['GB', 'MB', 'KB', 'TB'],
        factors: { KB: 1 / 1024, MB: 1, GB: 1024, TB: 1048576 }
    },
    area: {
        units: ['m²', 'km²', 'cm²', 'ft²', 'in²', 'acre', 'hectare'],
        factors: { 'm²': 1, 'km²': 1e6, 'cm²': 0.0001, 'ft²': 0.092903, 'in²': 0.00064516, acre: 4046.86, hectare: 10000 }
    },
    volume: {
        units: ['L', 'mL', 'm³', 'ft³', 'gal', 'qt', 'pt', 'cup'],
        factors: { L: 1, mL: 0.001, 'm³': 1000, 'ft³': 28.3168, gal: 3.78541, qt: 0.946353, pt: 0.473176, cup: 0.236588 }
    },
    speed: {
        units: ['m/s', 'km/h', 'mph', 'ft/s', 'knot'],
        factors: { 'm/s': 1, 'km/h': 0.277778, mph: 0.44704, 'ft/s': 0.3048, knot: 0.514444 }
    }
};

function populateConverterUnits(cat) {
    state.convCat = cat;
    catPills.forEach(pill => pill.classList.toggle('active', pill.dataset.cat === cat));
    rateBar.hidden = cat !== 'currency';

    const list = UNIT_DEFS[cat].units;
    convFromUnit.innerHTML = list.map(u => `<option value="${u}">${u}</option>`).join('');
    convToUnit.innerHTML = list.map((u, idx) => `<option value="${u}" ${idx === 1 ? 'selected' : ''}>${u}</option>`).join('');
    runConversion();
}

function runConversion() {
    const val = parseFloat(convFromVal.value);
    if (!isFinite(val)) {
        convToVal.value = '0';
        return;
    }

    const catObj = UNIT_DEFS[state.convCat];
    const fromU = convFromUnit.value;
    const toU = convToUnit.value;
    const rate = Math.max(0.01, parseFloat(usdRateInput.value) || 130);

    let out = 0;
    if (catObj.factors) {
        const inBase = val * catObj.factors[fromU];
        out = inBase / catObj.factors[toU];
    } else {
        const inBase = catObj.toBase(val, fromU, rate);
        out = catObj.fromBase(inBase, toU, rate);
    }

    convToVal.value = String(Number(out.toPrecision(8)));
}

catPills.forEach(pill => {
    pill.addEventListener('click', () => populateConverterUnits(pill.dataset.cat));
});

usdRateInput.value = state.usdToEtb.toFixed(2);
usdRateInput.addEventListener('input', () => {
    const r = parseFloat(usdRateInput.value);
    if (r > 0) {
        state.usdToEtb = r;
        localStorage.setItem('gm_calc_usd_etb', String(r));
        runConversion();
    }
});

convFromVal.addEventListener('input', runConversion);
convFromUnit.addEventListener('change', runConversion);
convToUnit.addEventListener('change', runConversion);

swapUnitsBtn.addEventListener('click', () => {
    const tmp = convFromUnit.value;
    convFromUnit.value = convToUnit.value;
    convToUnit.value = tmp;
    runConversion();
});

sendToCalcBtn.addEventListener('click', () => {
    const converted = convToVal.value;
    if (!converted) return;
    addHistoryItem(`${convFromVal.value} ${convFromUnit.value} → ${convToUnit.value}`, converted);
    state.expr = converted;
    state.lastResult = converted;
    state.justEvaluated = false;
    switchView('calc');
    updateDisplay();
});


function addHistoryItem(expr, res) {
    state.history.unshift({ expr, res });
    if (state.history.length > 30) state.history.pop();
    localStorage.setItem('gm_calc_history', JSON.stringify(state.history));
    renderHistory();
}

function renderHistory() {
    if (!state.history.length) {
        historyList.innerHTML = `<li class="history-empty">${t('noHistory')}</li>`;
        return;
    }
    historyList.innerHTML = state.history.map((item, idx) => `
        <li class="history-item" data-hist-index="${idx}" title="Click to reuse result">
            <div class="hist-expr">${item.expr} =</div>
            <div class="hist-res">${item.res}</div>
        </li>
    `).join('');
}

historyList.addEventListener('click', e => {
    const item = e.target.closest('.history-item');
    if (!item) return;
    const entry = state.history[Number(item.dataset.histIndex)];
    if (!entry) return;
    state.expr = entry.res;
    state.lastResult = entry.res;
    state.justEvaluated = false;
    switchView('calc');
    updateDisplay();
});

clearHistoryBtn.addEventListener('click', () => {
    state.history = [];
    localStorage.removeItem('gm_calc_history');
    renderHistory();
});


document.querySelectorAll('.mem-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const currentVal = Number(resultEl.textContent) || 0;
        switch (btn.dataset.mem) {
            case 'MC': state.memory = 0; break;
            case 'MR':
                state.expr = String(state.memory);
                state.justEvaluated = false;
                break;
            case 'M+': state.memory = Number((state.memory + currentVal).toPrecision(12)); break;
            case 'M-': state.memory = Number((state.memory - currentVal).toPrecision(12)); break;
        }
        localStorage.setItem('gm_calc_mem', String(state.memory));
        updateDisplay();
    });
});

angleToggle.addEventListener('click', () => {
    state.isDeg = !state.isDeg;
    angleToggle.textContent = state.isDeg ? 'DEG' : 'RAD';
    updateDisplay();
});

invToggle.addEventListener('click', () => {
    state.isInv = !state.isInv;
    invToggle.classList.toggle('active', state.isInv);

    document.querySelectorAll('.keycap.sci[data-inv]').forEach(btn => {
        const key = btn.dataset.fn;
        btn.textContent = SCI_LABELS[key][state.isInv ? 1 : 0];
        btn.classList.toggle('inv-active', state.isInv);
    });
    updateDisplay();
});

copyBtn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(resultEl.textContent);
        const orig = copyBtn.textContent;
        copyBtn.textContent = t('copied');
        setTimeout(() => { copyBtn.textContent = orig; }, 900);
    } catch (_) {  }
});


document.querySelectorAll('.keycap').forEach(key => {
    key.addEventListener('click', () => {
        if (key.dataset.val) {
            appendValue(key.dataset.val);
        } else if (key.dataset.fn) {
            const activeFn = (state.isInv && key.dataset.inv) ? key.dataset.inv : key.dataset.fn;
            appendScientificFn(activeFn);
        } else if (key.dataset.action === 'ans') {
            appendValue('Ans');
        } else if (key.dataset.action === 'clear') {
            clearAll();
        } else if (key.dataset.action === 'backspace') {
            backspace();
        } else if (key.dataset.action === 'paren') {
            toggleParenthesis();
        } else if (key.dataset.action === 'negate') {
            toggleSign();
        } else if (key.dataset.action === 'equals') {
            commitEquals();
        }
    });
});


document.addEventListener('keydown', e => {
    if (state.view !== 'calc') return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;

    if (/^[0-9.+\-*/%^()PC]$/.test(k)) {
        e.preventDefault();
        appendValue(k);
    } else if (k === 'Enter' || k === '=') {
        e.preventDefault();
        commitEquals();
    } else if (k === 'Backspace') {
        e.preventDefault();
        backspace();
    } else if (k === 'Escape' || k === 'Delete') {
        e.preventDefault();
        clearAll();
    }
});


populateConverterUnits('currency');
applyLanguage(state.lang);
updateDisplay();


const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('gm_calc_theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('gm_calc_theme', next);
});
