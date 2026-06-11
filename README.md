# HTML to JSON Parser (`html2json`) - Test Task Submission

A robust, ultra-fast, and completely zero-dependency HTML-to-JSON parser engineered for maximum fault tolerance. Designed intentionally without standard browser DOM parsing utilities (`DOMParser`, `cheerio`, `jsdom`), this utility relies entirely on a custom-built, index-scanning string manipulation engine.

## 🚀 Key Features & Architectural Design

### 1. Zero-Dependency Pointer Tracking

Instead of relying on broad, heavy regular expressions to structure the hierarchical tree structure (which famously fails on deeply nested structures), this parser implements an index-scanning pointer loop (`while (i < html.length)`). It walks the string character by character, dynamically analyzing contexts.

### 2. Dual-Environment Universal Compatibility

The script is written using universal JavaScript conventions. It detects the context at runtime—safely attaching interactive carousel controllers (`showNextSample`, `showPrevSample`) to the window context for browser use (`index.html`), while natively providing standard CommonJS exports (`module.exports`) for back-end automated test environments.

### 3. Fault-Tolerant Error Recovery

HTML in production is notoriously messy. This parser is designed with a **"No-Crash Guarantee"**:

- **Tag Unwinding:** If a developer leaves a child element open (e.g., `<div><p><span></div>`), the parser safely tracks the parent stack back up, closes missing entities gracefully, and moves forward without exception faults.
- **Void Tag Whitelist:** Implements an $O(1)$ lookup `Set` tracking standard HTML void elements (`<img>`, `<br>`, `<input>`, etc.). This prevents the parser from looking for non-existent closing pairs and breaking parent scope layers.
- **Flexible Attribute Parser:** Robustly extracts modern attribute configurations including single quotes (`'`), double quotes (`"`), unquoted values, and pure boolean flags (`disabled`, `required`).

---

## 📂 Repository Structure

- `html2json.js` — Core character-scanning engine, attribute utility, and browser playground hooks.
- `index.html` — Interactive client playground equipped with a dynamic sample carousel switch.
- `test_runner.js` — Back-end validation runner used to verify local file parsing compatibility.
- `html_samples/` — Comprehensive evaluation scenarios used for automated test coverage and documentation:
  - `1_basic.html`: Standard clean layouts.
  - `2_attributes.html`: String quote variations and unquoted values.
  - `3_void_and_comments.html`: Comments and standalone break vectors.
  - `4_malformed.html`: Ultimate layout breakage simulation (verifies no-crash rule).
- `ai_help/chatgpt_chat.txt` — Dialogue link mapping the exact engineering iterations and logic exploration.

---

## 🔬 Local Validation Scripts

To ensure consistency across environments, you can execute the integrated test framework with Node.js to read and parse the `html_samples/` directory directly from disk:

```bash
node test_runner.js
```
