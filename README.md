# JSON Visualizer

A premium, interactive, lightweight client-side **JSON Visualizer** built with **Vue 3**, **TypeScript**, **Vite**, **Bootstrap 5**, and custom CSS3. This tool allows developers and users to quickly parse, validate, format, and search through large JSON objects and arrays in a modern, glassmorphic layout without UI freezing.

---

## 🌟 Key Features

1. **Initial Bracket Support**: Validates and renders standard JSON root structures, specifically objects `{}` or arrays `[]`.
2. **High-Performance Interactive Node Visualizer**:
   - **Lazy Node Mounting**: Collapsed nodes mount zero child DOM elements (`v-if`), keeping memory and render time minimal.
   - **Configurable Sibling Expansion (`5`, `10`, `15`, `20`)**: Automatically expands the first `N` sibling objects/arrays on large payloads while keeping remaining siblings collapsed (`▸ { Object(...) }`).
   - **Auto-Expand on View & Chunked Rendering**: Optional `IntersectionObserver`-powered auto-expand when scrolling collapsed nodes into view, plus `100`-item chunked rendering for huge arrays.
   - **Type Badges & Visual Guides**: Hover type badges (`string`, `number`, `boolean`, `null`, `object`, `array`) and vertical nesting guide lines.
3. **Non-Blocking Async Finder (Search)**:
   - Scans large JSON datasets asynchronously (yielding every `2,500` nodes) with a live loading spinner so typing never freezes the UI.
   - Search by keys, values, or both, with optional case-sensitive matching.
   - Automatically expands matched parent nodes and pins deep matches (`Matched item #N`) when located past the current chunk.
   - **Floating Bottom Quick Navigation**: Centered high-contrast floating bar with inline floating search, match counter (`1 / N`), **Prev / Next** (`Enter` / `Shift + Enter`), and **Back to Top**.
4. **Editor Utilities**:
   - **Format / Minify**: Instantly beautify or condense input JSON.
   - **Load Example**: Populate sample JSON with various datatypes to preview visualizer capabilities immediately.
   - **Syntax Error Position Marker**: Highlights `SyntaxError` with **Line** and **Column** details.
   - **Clipboard Subtree Copy**: Copy any primitive value or formatted sub-tree JSON with one click.
5. **Drag-and-Drop Loader**: Drag any `.json` file directly onto the editor panel to visualize it.
6. **Dark & Light Themes**: Glassmorphic **Dark Mode** (default) and **Light Mode** persisted in `localStorage`.

---

## ⚡ Performance Report

Tested on a large real-world array payload with **no UI freezing**:

| Metric | Details |
| :--- | :--- |
| **Dataset Size** | `30,933 keys \| 3 depth` |
| **Test Device** | `AMD Ryzen 5 5650U, 16GB RAM` |
| **Initial Render** | Instant, no freeze (lazy `v-if` mounting + partial sibling expansion) |
| **Scrolling & Expansion** | Smooth (`100`-item chunked rendering + `IntersectionObserver` auto-expand) |
| **Deep Search** | Responsive with live spinner (iterative DFS yielding every `2,500` nodes + pinned match jump) |

---

## 🛠️ Technology Stack

- **Framework & Language**: Vue 3 (`<script setup lang="ts">`), TypeScript, Vite
- **Styling**: Bootstrap 5 CSS & Custom CSS3 (CSS variables, glassmorphism, syntax colors, scrollbars)
- **Icons**: Bootstrap Icons CDN
- **Typography**: Google Fonts (*Inter*, *Outfit*, and *Fira Code*)

---

## 📂 Project Structure

```text
json-visualizer/
├── index.html                          # Vite entry HTML
├── package.json                        # Scripts & dependencies
├── tsconfig.json                       # TypeScript configuration
├── vite.config.js                      # Vite + Vue plugin configuration
├── README.md                           # Documentation
└── src/
    ├── main.ts                         # Vue app entry
    ├── App.vue                         # Root layout & composable wiring
    ├── env.d.ts                        # Vite & .vue type declarations
    ├── assets/
    │   └── main.css                    # Theme variables, tree & floating nav styles
    ├── types/
    │   └── json.ts                     # Shared TypeScript interfaces & types
    ├── utils/
    │   ├── jsonParser.ts               # Validation, stats, auto-collapse helpers
    │   ├── jsonSearch.ts               # Async chunked search engine
    │   └── textHighlight.ts            # Declarative search highlight splitter
    ├── composables/
    │   ├── useIntersectionObserver.ts  # Viewport observer for auto-expand & chunking
    │   ├── useJsonEditor.ts            # Editor state, debounce validation, format/minify
    │   ├── useJsonSearch.ts            # Search state, match activation & scroll sync
    │   ├── useScrollPosition.ts        # Scroll tracking & smooth scroll-to-top
    │   ├── useTheme.ts                 # Dark/light theme persistence
    │   ├── useToast.ts                 # Toast notification state
    │   └── useTreeState.ts             # Collapse/expand state & expand count settings
    └── components/
        ├── AppFooter.vue
        ├── AppHeader.vue
        ├── AppToast.vue
        ├── FloatingTreeNav.vue
        ├── HighlightedText.vue
        ├── JsonEditorPanel.vue
        ├── JsonTreeNode.vue
        ├── JsonTreePanel.vue
        └── SearchBar.vue
```

---

## 🚀 How to Run the App

1. Clone this repository:
   ```bash
   git clone https://github.com/TataAdiN/json-visualizer.git
   cd json-visualizer
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Type-check and build for production:
   ```bash
   npm run type-check
   npm run build
   ```
