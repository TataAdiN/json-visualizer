# JSON Visualizer

A premium, interactive, lightweight client-side **JSON Visualizer** designed with HTML5, vanilla CSS3, Bootstrap 5, and vanilla JavaScript. This tool allows developers and users to quickly parse, check, format, and search through JSON objects and arrays in a modern, glassmorphic layout.

---

## 🌟 Key Features

1. **Initial Bracket Support**: Supports validation and visual rendering of standard JSON roots, specifically objects `{}` or arrays `[]`.
2. **Interactive Node Visualizer**:
   - Renders tree representations of properties, keys, values, and nesting.
   - Fold/unfold nodes (collapsible parent elements) with smooth carrot rotation animations.
   - Property data type indicator badges shown on hover (`string`, `number`, `boolean`, `null`, `object`, `array`).
   - Monospace font and visual guides (vertical guide lines) to show indentation depths clearly.
3. **Advanced Finder (Search)**:
   - Search by keys, values, or both.
   - Supports case-sensitive or case-insensitive matching.
   - Auto-expands collapsed parent containers to expose search hits.
   - Quick navigation between matching elements using **Next / Prev** (or `Enter` / `Shift + Enter` in the search bar).
   - Match counters displayed in the search bar (e.g. `3/12 matches`).
4. **Editor Utilities**:
   - **Format / Minify**: Instantly beautify or condense input JSON.
   - **Load Example**: Populate sample JSON with various datatypes to preview visualizer capabilities immediately.
   - **Syntax Error Position Marker**: Highlights JSON SyntaxErrors with precise **Line** and **Column** details in the validator panel.
   - **Clipboard Subtree Copy**: Clicking the copy icon on any node copies its specific value or sub-tree structure.
5. **Drag-and-Drop Loader**: Drag any `.json` file from your system and drop it directly onto the editor panel to visualize it.
6. **Premium Styling & UI**:
   - Fully customizable **Dark Mode** (default) and **Light Mode** themes.
   - Glassmorphic panels, glowing highlights, and transitions.

---

## 🛠️ Technology Stack

- **Core**: Vanilla HTML5, Vanilla JavaScript (ES6+).
- **Styling**: Bootstrap 5 (for responsive grids, dropdowns, and buttons) & Custom CSS3 (for theme variables, syntax colors, scrollbars, and keyframe animations).
- **Icons**: Bootstrap Icons CDN.
- **Typography**: Google Fonts (*Inter*, *Outfit*, and *Fira Code*).

---

## 📂 Project Structure

```bash
json-visualizer/
├── index.html   # Main layout structure & navigation controls
├── index.css    # Theme colors, CSS variables, tree guidelines, scrollbars & keyframes
├── app.js       # JSON parsing, error tracing, tree builder, search engine & theme toggle
└── README.md    # Documentation file
```

---

## 🚀 How to Run the App

No installation, build steps, or server dependencies are required!

1. Download or clone this repository.
2. Locate the [`index.html`](file:///e:/Development/php-projects/json-visualizer/index.html) file.
3. Double-click to open it directly in any modern browser (Chrome, Edge, Safari, Firefox).