/* ==========================================
   JSON Visualizer - Application Logic
   ========================================== */

// DOM Selectors
const htmlElement = document.documentElement;
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIconDark = themeToggleBtn.querySelector('.theme-icon-dark');
const themeIconLight = themeToggleBtn.querySelector('.theme-icon-light');

const jsonInput = document.getElementById('json-input');
const dropZone = document.getElementById('drop-zone');
const btnFormat = document.getElementById('btn-format');
const btnMinify = document.getElementById('btn-minify');
const btnLoadExample = document.getElementById('btn-load-example');
const btnLoadExampleEmpty = document.getElementById('btn-load-example-empty');
const btnClear = document.getElementById('btn-clear');
const validationStatus = document.getElementById('validation-status');

const btnExpandAll = document.getElementById('btn-expand-all');
const btnCollapseAll = document.getElementById('btn-collapse-all');
const visualizerContainer = document.getElementById('visualizer-container');
const treeEmptyState = document.getElementById('tree-empty-state');

const searchInput = document.getElementById('search-input');
const searchPrevBtn = document.getElementById('search-prev');
const searchNextBtn = document.getElementById('search-next');
const searchCountBadge = document.getElementById('search-count');
const searchFilterKeys = document.getElementById('search-filter-keys');
const searchFilterValues = document.getElementById('search-filter-values');
const searchCaseSensitive = document.getElementById('search-case-sensitive');
const searchFilterDropdown = document.getElementById('searchFilterDropdown');

// Global Application State
let parsedData = null;
let searchMatches = [];
let currentMatchIndex = -1;
let debounceTimer = null;
let totalKeysCount = 0;
let maxDepthCount = 0;
let toastBootstrap = null;

// Mock JSON Data for Example
const mockJSON = {
    "appName": "JSON Visualizer",
    "version": 2.1,
    "status": "Production Ready",
    "isPremium": true,
    "config": null,
    "releaseDate": "2026-08-21T21:12:00Z",
    "developer": {
        "organization": "Google Deepmind",
        "roles": ["AI", "Engineer", "Visualizer"],
        "details": {
            "active": true,
            "loc": "Global Workspace",
            "rating": 4.95
        }
    },
    "modules": [
        {
            "name": "Live Bracket Parser",
            "supportedBrackets": ["{}", "[]"],
            "errorsShown": false,
            "perf_score": 100
        },
        {
            "name": "Dynamic Visualizer",
            "interactive": true,
            "dataTypes": ["string", "number", "boolean", "null", "object", "array"]
        },
        {
            "name": "Highlighter Finder",
            "features": {
                "keysMatching": true,
                "valuesMatching": true,
                "caseSensitiveOption": true
            }
        }
    ]
};

/* ==========================================
   Theme Controller
   ========================================== */

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);
    updateThemeIcons(savedTheme);
}

function toggleTheme() {
    const currentTheme = htmlElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    htmlElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcons(newTheme);
}

function updateThemeIcons(theme) {
    if (theme === 'dark') {
        themeIconDark.classList.remove('d-none');
        themeIconLight.classList.add('d-none');
    } else {
        themeIconDark.classList.add('d-none');
        themeIconLight.classList.remove('d-none');
    }
}

/* ==========================================
   Toast Notification Helper
   ========================================== */

function showToast(title, message, type = "info") {
    const toastEl = document.getElementById('toast-notification');
    const toastMessage = document.getElementById('toast-message');
    const toastIcon = document.getElementById('toast-icon');

    toastMessage.textContent = message;

    // Reset and set style classes
    toastIcon.className = "bi ";
    if (type === "success") {
        toastIcon.classList.add("bi-check-circle-fill", "text-success");
        toastEl.className = "toast align-items-center border-0 rounded-3 shadow-lg bg-success text-white";
    } else if (type === "danger") {
        toastIcon.classList.add("bi-exclamation-triangle-fill", "text-danger");
        toastEl.className = "toast align-items-center border-0 rounded-3 shadow-lg bg-danger text-white";
    } else {
        toastIcon.classList.add("bi-info-circle-fill", "text-primary");
        toastEl.className = "toast align-items-center border-0 rounded-3 shadow-lg";
    }

    if (!toastBootstrap) {
        toastBootstrap = new bootstrap.Toast(toastEl, { delay: 2500 });
    }
    toastBootstrap.show();
}

/* ==========================================
   JSON Parser & Validation
   ========================================== */

function getErrorLineAndCol(text, position) {
    if (position === undefined || position === null || position < 0) return null;
    const sub = text.substring(0, position);
    const lines = sub.split('\n');
    const line = lines.length;
    const col = lines[lines.length - 1].length + 1;
    return { line, col };
}

function validateJSON(text) {
    const trimmed = text.trim();
    if (!trimmed) {
        return { valid: false, message: "Empty Input", type: "empty" };
    }

    // Enforce support for object {} or array [] initial brackets
    const isBracketValid = (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
        (trimmed.startsWith('[') && trimmed.endsWith(']'));
    if (!isBracketValid) {
        return {
            valid: false,
            message: "JSON root structure must be an Object {} or an Array []",
            type: "bracket-error"
        };
    }

    try {
        const data = JSON.parse(text);
        return { valid: true, data };
    } catch (err) {
        let errMsg = err.message;
        // Extract parse error position in JSON text if available
        let posMatch = errMsg.match(/at position (\d+)/i) || errMsg.match(/char (\d+)/i);
        let lineInfo = "";

        if (posMatch) {
            const pos = parseInt(posMatch[1], 10);
            const loc = getErrorLineAndCol(text, pos);
            if (loc) {
                lineInfo = ` at Line ${loc.line}, Col ${loc.col}`;
            }
        }

        return {
            valid: false,
            message: `SyntaxError: ${errMsg.replace(/at position \d+/i, '').trim()}${lineInfo}`,
            type: "syntax-error"
        };
    }
}

function handleJSONInput(showToastOnSuccess = false) {
    const text = jsonInput.value;
    const validation = validateJSON(text);

    if (validation.valid) {
        parsedData = validation.data;

        // Update Badge
        validationStatus.className = "validation-status-badge d-flex align-items-center gap-2 rounded-3 px-3 py-2 border valid";
        validationStatus.innerHTML = `<i class="bi bi-patch-check-fill"></i> <span class="small fw-semibold">Valid JSON</span>`;

        // Enable search features
        searchInput.removeAttribute('disabled');
        searchFilterDropdown.removeAttribute('disabled');

        // Render tree
        renderTree();

        // Reset search
        performSearch();

        if (showToastOnSuccess) {
            showToast("Parsed", "JSON visualizer updated successfully!", "success");
        }
    } else {
        parsedData = null;

        // Update badge with error details
        validationStatus.className = "validation-status-badge d-flex align-items-center gap-2 rounded-3 px-3 py-2 border invalid";

        let icon = '<i class="bi bi-x-circle-fill"></i>';
        if (validation.type === "empty") {
            validationStatus.className = "validation-status-badge d-flex align-items-center gap-2 rounded-3 px-3 py-2 border";
            icon = '<i class="bi bi-info-circle text-muted"></i>';
        }
        validationStatus.innerHTML = `${icon} <span class="small fw-semibold">${validation.message}</span>`;

        // Disable search controls
        searchInput.setAttribute('disabled', 'true');
        searchFilterDropdown.setAttribute('disabled', 'true');
        searchInput.value = "";
        searchCountBadge.classList.add('d-none');
        searchPrevBtn.setAttribute('disabled', 'true');
        searchNextBtn.setAttribute('disabled', 'true');

        // Show empty visualizer state
        renderTree();
    }
}

/* ==========================================
   Recursive HTML Tree Renderer
   ========================================== */

function escapeHTML(str) {
    if (typeof str !== 'string') return str;
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function getSubtreeByPath(path) {
    if (path.length === 0) return parsedData;
    let current = parsedData;
    for (const part of path) {
        if (current === undefined || current === null) return undefined;
        current = current[part];
    }
    return current;
}

function generateNodeHTML(key, value, path, isLast, depth) {
    if (depth > maxDepthCount) maxDepthCount = depth;

    const isObject = typeof value === 'object' && value !== null;
    const isArray = Array.isArray(value);
    const pathStr = JSON.stringify(path).replace(/"/g, '&quot;');

    // Key Prefix
    let keyHTML = "";
    if (key !== null) {
        totalKeysCount++;
        keyHTML = `<span class="json-key">"${escapeHTML(key)}"</span>: `;
    }

    // Commas matching JSON spec
    const commaHTML = isLast ? "" : `<span class="json-bracket">,</span>`;

    if (!isObject) {
        // Primitive Type rendering
        let valueHTML = "";
        let typeClass = "";
        let typeName = typeof value;

        if (value === null) {
            valueHTML = `<span class="json-value-null">null</span>`;
            typeClass = "null";
            typeName = "null";
        } else if (typeof value === 'string') {
            valueHTML = `<span class="json-value-string">"${escapeHTML(value)}"</span>`;
            typeClass = "string";
        } else if (typeof value === 'number') {
            valueHTML = `<span class="json-value-number">${value}</span>`;
            typeClass = "number";
        } else if (typeof value === 'boolean') {
            valueHTML = `<span class="json-value-boolean">${value}</span>`;
            typeClass = "boolean";
        }

        const typeBadge = `<span class="json-type-badge">${typeName}</span>`;
        const copyButton = `<button class="btn-copy-node btn-scale" data-path="${pathStr}" title="Copy value"><i class="bi bi-copy"></i></button>`;

        return `
      <div class="json-node" data-node-type="${typeClass}">
        ${keyHTML}${valueHTML}${commaHTML}${typeBadge}${copyButton}
      </div>
    `;
    } else {
        // Collapsible Object/Array rendering
        const keys = Object.keys(value);
        const length = keys.length;
        const bracketOpen = isArray ? "[" : "{";
        const bracketClose = isArray ? "]" : "}";
        const collapsedPlaceholder = isArray ? `[ Array(${length}) ]` : `{ Object(${length}) }`;
        const typeName = isArray ? "array" : "object";

        const typeBadge = `<span class="json-type-badge">${typeName}(${length})</span>`;
        const copyButton = `<button class="btn-copy-node btn-scale" data-path="${pathStr}" title="Copy sub-tree JSON"><i class="bi bi-copy"></i></button>`;

        // If completely empty Object/Array
        if (length === 0) {
            return `
        <div class="json-node">
          ${keyHTML}<span class="json-bracket">${bracketOpen}${bracketClose}</span>${commaHTML}${typeBadge}${copyButton}
        </div>
      `;
        }

        // Recursively build children
        let childrenHTML = "";
        keys.forEach((k, idx) => {
            const nextPath = [...path, isArray ? parseInt(k, 10) : k];
            const nextIsLast = idx === length - 1;
            childrenHTML += generateNodeHTML(isArray ? null : k, value[k], nextPath, nextIsLast, depth + 1);
        });

        const toggleIcon = `<span class="json-toggle-icon"><i class="bi bi-caret-down-fill"></i></span>`;

        return `
      <div class="json-node json-node-collapsible">
        ${toggleIcon}
        <div class="json-node-header d-inline">
          ${keyHTML}<span class="json-bracket">${bracketOpen}</span>${typeBadge}${copyButton}
        </div>
        <div class="json-node-children">
          ${childrenHTML}
        </div>
        <span class="json-collapsed-text" title="Expand node">${collapsedPlaceholder}</span>
        <span class="json-bracket">${bracketClose}</span>${commaHTML}
      </div>
    `;
    }
}

function renderTree() {
    if (!parsedData) {
        visualizerContainer.classList.add('d-none');
        treeEmptyState.classList.remove('d-none');
        document.getElementById('visualizer-stats').classList.add('d-none');
        return;
    }

    totalKeysCount = 0;
    maxDepthCount = 0;

    // Root is either array or object, start path as empty array
    const html = generateNodeHTML(null, parsedData, [], true, 1);

    visualizerContainer.innerHTML = html;
    visualizerContainer.classList.remove('d-none');
    treeEmptyState.classList.add('d-none');

    // Set visual stats
    document.getElementById('stat-keys').textContent = totalKeysCount;
    document.getElementById('stat-depth').textContent = maxDepthCount;
    document.getElementById('visualizer-stats').classList.remove('d-none');
}

/* ==========================================
   Finder / Search Engine
   ========================================== */

function highlightElement(el, query, caseSensitive) {
    const text = el.textContent;
    const flags = caseSensitive ? 'g' : 'gi';
    const escapedQuery = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, flags);

    el.innerHTML = text.replace(regex, '<mark class="search-match">$1</mark>');
}

function performSearch() {
    const query = searchInput.value.trim();

    // Clear previous search matches references
    searchMatches = [];
    currentMatchIndex = -1;
    updateSearchCount();

    // Redraw the original unhighlighted tree structure
    renderTree();

    if (!query) {
        searchPrevBtn.setAttribute('disabled', 'true');
        searchNextBtn.setAttribute('disabled', 'true');
        return;
    }

    const caseSensitive = searchCaseSensitive.checked;
    const searchKeys = searchFilterKeys.checked;
    const searchValues = searchFilterValues.checked;

    if (!searchKeys && !searchValues) {
        searchPrevBtn.setAttribute('disabled', 'true');
        searchNextBtn.setAttribute('disabled', 'true');
        return;
    }

    const targetSelectors = [];
    if (searchKeys) targetSelectors.push('.json-key');
    if (searchValues) {
        targetSelectors.push('.json-value-string', '.json-value-number', '.json-value-boolean', '.json-value-null');
    }

    const elements = visualizerContainer.querySelectorAll(targetSelectors.join(','));
    const searchFor = caseSensitive ? query : query.toLowerCase();

    elements.forEach(el => {
        const text = el.textContent;
        const compareText = caseSensitive ? text : text.toLowerCase();

        if (compareText.includes(searchFor)) {
            // Highlight the matching subsegments in place
            highlightElement(el, query, caseSensitive);

            // Store all freshly injected mark node elements
            const marks = el.querySelectorAll('mark.search-match');
            marks.forEach(mark => {
                searchMatches.push(mark);

                // Walk up all collapsible parents and make sure they are expanded
                let parent = mark.closest('.json-node-collapsible');
                while (parent) {
                    parent.classList.remove('collapsed');
                    parent = parent.parentElement.closest('.json-node-collapsible');
                }
            });
        }
    });

    // Setup navigation state
    if (searchMatches.length > 0) {
        currentMatchIndex = 0;
        highlightActiveMatch();
        searchPrevBtn.removeAttribute('disabled');
        searchNextBtn.removeAttribute('disabled');
    } else {
        searchPrevBtn.setAttribute('disabled', 'true');
        searchNextBtn.setAttribute('disabled', 'true');
    }

    updateSearchCount();
}

function highlightActiveMatch() {
    // Remove preceding active tags
    searchMatches.forEach(match => match.classList.remove('search-match-active'));

    if (currentMatchIndex >= 0 && currentMatchIndex < searchMatches.length) {
        const activeMatch = searchMatches[currentMatchIndex];
        activeMatch.classList.add('search-match-active');

        // Smooth scroll current match directly into focus
        activeMatch.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
            inline: 'nearest'
        });

        updateSearchCount();
    }
}

function updateSearchCount() {
    if (searchMatches.length > 0) {
        searchCountBadge.textContent = `${currentMatchIndex + 1}/${searchMatches.length}`;
        searchCountBadge.classList.remove('d-none');
    } else {
        searchCountBadge.classList.add('d-none');
    }
}

/* ==========================================
   Event Bindings & Listeners
   ========================================== */

// Theme Toggle Click
themeToggleBtn.addEventListener('click', toggleTheme);

// Clear Editor
btnClear.addEventListener('click', () => {
    jsonInput.value = "";
    handleJSONInput();
    showToast("Cleared", "Input cleared successfully.", "info");
});

// Format JSON
btnFormat.addEventListener('click', () => {
    const text = jsonInput.value.trim();
    if (!text) {
        showToast("Info", "Nothing to format.", "info");
        return;
    }

    const validation = validateJSON(text);
    if (validation.valid) {
        jsonInput.value = JSON.stringify(validation.data, null, 2);
        handleJSONInput(true);
    } else {
        showToast("Format Error", validation.message, "danger");
    }
});

// Minify JSON
btnMinify.addEventListener('click', () => {
    const text = jsonInput.value.trim();
    if (!text) {
        showToast("Info", "Nothing to minify.", "info");
        return;
    }

    const validation = validateJSON(text);
    if (validation.valid) {
        jsonInput.value = JSON.stringify(validation.data);
        handleJSONInput(true);
    } else {
        showToast("Minify Error", validation.message, "danger");
    }
});

// Load example handlers
const loadExampleData = () => {
    jsonInput.value = JSON.stringify(mockJSON, null, 2);
    handleJSONInput(true);
};
btnLoadExample.addEventListener('click', loadExampleData);
btnLoadExampleEmpty.addEventListener('click', loadExampleData);

// Editor Textarea automatic debounce validation
jsonInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        handleJSONInput(false);
    }, 350);
});

// Drag and drop handlers
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});
dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});
dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');

    const file = e.dataTransfer.files[0];
    if (file) {
        if (file.name.endsWith('.json') || file.type === "application/json") {
            const reader = new FileReader();
            reader.onload = (event) => {
                jsonInput.value = event.target.result;
                handleJSONInput(true);
            };
            reader.readAsText(file);
        } else {
            showToast("Unsupported File", "Please upload a valid JSON file.", "danger");
        }
    }
});

// Expand/Collapse All
btnExpandAll.addEventListener('click', () => {
    if (!parsedData) return;
    const nodes = visualizerContainer.querySelectorAll('.json-node-collapsible.collapsed');
    nodes.forEach(node => node.classList.remove('collapsed'));
});
btnCollapseAll.addEventListener('click', () => {
    if (!parsedData) return;
    const nodes = visualizerContainer.querySelectorAll('.json-node-collapsible');
    nodes.forEach(node => node.classList.add('collapsed'));
});

// Event Delegation inside Tree Container (Toggles & Copies)
visualizerContainer.addEventListener('click', (e) => {
    // Collapsible toggle arrows
    const toggleIcon = e.target.closest('.json-toggle-icon');
    if (toggleIcon) {
        const parentNode = toggleIcon.closest('.json-node-collapsible');
        if (parentNode) {
            parentNode.classList.toggle('collapsed');
        }
        return;
    }

    // Collapsed placeholder clicks
    const collapsedText = e.target.closest('.json-collapsed-text');
    if (collapsedText) {
        const parentNode = collapsedText.closest('.json-node-collapsible');
        if (parentNode) {
            parentNode.classList.remove('collapsed');
        }
        return;
    }

    // Clipboard copy button
    const copyBtn = e.target.closest('.btn-copy-node');
    if (copyBtn) {
        try {
            const pathAttr = copyBtn.getAttribute('data-path');
            const path = JSON.parse(pathAttr);
            const subTree = getSubtreeByPath(path);
            const textToCopy = typeof subTree === 'object' && subTree !== null
                ? JSON.stringify(subTree, null, 2)
                : String(subTree);

            navigator.clipboard.writeText(textToCopy)
                .then(() => showToast("Copied", "Sub-tree JSON copied to clipboard!", "success"))
                .catch(err => showToast("Error", "Clipboard error: " + err, "danger"));
        } catch (err) {
            showToast("Error", "Unable to copy selection.", "danger");
        }
    }
});

// Search input and settings changes
searchInput.addEventListener('input', () => {
    performSearch();
});

searchFilterKeys.addEventListener('change', performSearch);
searchFilterValues.addEventListener('change', performSearch);
searchCaseSensitive.addEventListener('change', performSearch);

// Search Navigation
searchPrevBtn.addEventListener('click', () => {
    if (searchMatches.length === 0) return;
    currentMatchIndex = (currentMatchIndex - 1 + searchMatches.length) % searchMatches.length;
    highlightActiveMatch();
});

searchNextBtn.addEventListener('click', () => {
    if (searchMatches.length === 0) return;
    currentMatchIndex = (currentMatchIndex + 1) % searchMatches.length;
    highlightActiveMatch();
});

// Keyboard traversal inside search field
searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        if (searchMatches.length === 0) return;
        if (e.shiftKey) {
            currentMatchIndex = (currentMatchIndex - 1 + searchMatches.length) % searchMatches.length;
        } else {
            currentMatchIndex = (currentMatchIndex + 1) % searchMatches.length;
        }
        highlightActiveMatch();
    }
});

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    initTheme();
});
