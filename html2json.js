const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function parseAttributes(attrString) {
  const attributes = {};
  if (!attrString) return attributes;

  const attrRegex =
    /([a-zA-Z0-9:@._-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^>\s]+)))?/g;
  let match;

  while ((match = attrRegex.exec(attrString)) !== null) {
    const key = match[1];
    const value =
      match[2] !== undefined
        ? match[2]
        : match[3] !== undefined
          ? match[3]
          : match[4] !== undefined
            ? match[4]
            : true;
    attributes[key] = value;
  }

  return attributes;
}

function html2json(htmlString) {
  if (typeof htmlString !== "string") return [];

  const html = htmlString.replace(/\r?\n|\r/g, " ").trim();

  const root = { tag: "root", children: [] };
  const stack = [root];
  let i = 0;

  while (i < html.length) {
    if (html.startsWith("<!--", i)) {
      let commentEnd = html.indexOf("-->", i);
      if (commentEnd === -1) {
        i = html.length;
      } else {
        i = commentEnd + 3;
      }
      continue;
    }

    if (html[i] === "<") {
      if (html[i + 1] === "/") {
        let closeTagEnd = html.indexOf(">", i);
        if (closeTagEnd === -1) {
          i = html.length;
          continue;
        }
        let tagName = html
          .slice(i + 2, closeTagEnd)
          .trim()
          .toLowerCase();

        for (let s = stack.length - 1; s > 0; s--) {
          if (stack[s].tag === tagName) {
            while (stack.length > s) {
              stack.pop();
            }
            break;
          }
        }

        i = closeTagEnd + 1;
      } else {
        let openTagEnd = html.indexOf(">", i);
        if (openTagEnd === -1) {
          i = html.length;
          continue;
        }

        let tagContent = html.slice(i + 1, openTagEnd).trim();
        let isSelfClosing = tagContent.endsWith("/");
        if (isSelfClosing) {
          tagContent = tagContent.slice(0, -1).trim();
        }

        let spaceIndex = tagContent.search(/\s/);
        let tagName =
          spaceIndex === -1 ? tagContent : tagContent.slice(0, spaceIndex);
        tagName = tagName.toLowerCase();

        let attributes = {};
        if (spaceIndex !== -1) {
          let attrString = tagContent.slice(spaceIndex + 1).trim();
          attributes = parseAttributes(attrString);
        }

        if (tagName) {
          let elementNode = {
            tag: tagName,
            attributes: attributes,
            children: [],
          };

          let currentParent = stack[stack.length - 1];
          currentParent.children.push(elementNode);

          const isVoid = VOID_TAGS.has(tagName) || isSelfClosing;
          if (!isVoid) {
            stack.push(elementNode);
          }
        }

        i = openTagEnd + 1;
      }
    } else {
      let nextTagStart = html.indexOf("<", i);
      if (nextTagStart === -1) nextTagStart = html.length;

      let textContent = html.slice(i, nextTagStart).trim();

      if (textContent.length > 0) {
        let currentParent = stack[stack.length - 1];
        currentParent.children.push(textContent);
      }

      i = nextTagStart;
    }
  }

  return root.children.length === 1 ? root.children[0] : root.children;
}

// --- BROWSER INTERFACE LOGIC FOR INDEX.HTML ---

// Embedded registry of your html_samples library for seamless offline execution
const HTML_SAMPLES = [
  {
    name: "1_basic.html",
    code: `<div class="wrapper" id="main-content">
  <h1>Welcome to the Parser Test</h1>
  <p>This is a simple paragraph with <strong>bold text</strong> inside it.</p>
  <div>
    <span>Nested item 1</span>
    <span>Nested item 2</span>
  </div>
</div>`,
  },
  {
    name: "2_attributes.html",
    code: `<form id="login-form" class='auth-form modern' data-v-2394a disabled>
  <input type="text" placeholder="Username" name="user_name"/>
  <input type="password" placeholder='Your Password' name=password required>
  <button type="submit" class="btn btn-primary">Submit</button>
</form>`,
  },
  {
    name: "3_void_and_comments.html",
    code: `<main>
  <h2>Product Page</h2>
  <p>First line of text.<br>Second line of text after a break.</p>
  <img src="https://example.com/image.png" alt="Dynamic Showcase Image">
  <hr />
  <p>Footer note here.</p>
</main>`,
  },
  {
    name: "4_malformed.html",
    code: `<div class="container">
  <p>This paragraph opens but never closes!
  <div>
    <span>Mismatched closing tag coming up</p>
  </div>
  <p>Stray angle brackets like < and > or incomplete tags like <div</p>
</div>`,
  },
];

let currentSampleIndex = 0;

function updateSampleDOM() {
  const sample = HTML_SAMPLES[currentSampleIndex];
  const inputField = document.getElementById("html");

  if (inputField) {
    inputField.value = sample.code;

    const label = document.querySelector('label[for="html"]');
    if (label) {
      label.innerText = `Input for "html2json" conversion (${sample.name}):`;
    }

    convertHtml2JsonAndSet();
  }
}

function showNextSample() {
  currentSampleIndex = (currentSampleIndex + 1) % HTML_SAMPLES.length;
  updateSampleDOM();
}

function showPrevSample() {
  currentSampleIndex =
    (currentSampleIndex - 1 + HTML_SAMPLES.length) % HTML_SAMPLES.length;
  updateSampleDOM();
}

function showExample1() {
  currentSampleIndex = 0;
  updateSampleDOM();
}
function showExample2() {
  currentSampleIndex = 1;
  updateSampleDOM();
}

function convertHtml2JsonAndSet() {
  const htmlInput = document.getElementById("html").value;
  try {
    const jsonOutput = html2json(htmlInput);
    document.getElementById("json").value = JSON.stringify(jsonOutput, null, 2);
  } catch (error) {
    document.getElementById("json").value = `Parser Error: ${error.message}`;
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = html2json;
}
