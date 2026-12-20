'use strict';

// Readability: add a blank line between logical chunks, then colour tokens.
const JAVA_WORDS = new Set('abstract assert boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new package private protected public record return short static super switch synchronized this throw throws try var void volatile while null true false'.split(' '));
const SQL_WORDS = /^(select|from|where|and|or|show|full|status|variables|like|set|global|persist|update|insert|into|values|begin|commit|rollback|start|transaction|for|share|lock|in|as|order|by|limit|isolation|level|read|committed|repeatable|session)$/i;

function spaceOut(text) {
    const lines = text.replace(/\n+$/, '').split('\n');
    const out = [];
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i], next = lines[i + 1], t = line.trim(), n = (next ?? '').trim();
        out.push(line);
        if (next === undefined || !t || !n) continue;
        const indent = s => s.length - s.trimStart().length;
        // A closed block ("}" or "});") followed by a new statement at the same level.
        const blockEnd = /^}[;)]*$/.test(t) && !/^(}|\)|catch|else|finally|while)/.test(n) && indent(next) <= indent(line);
        // A comment that starts a new chunk of code.
        const commentStart = /^\/\//.test(n) && !/^\/\//.test(t) && !/[{(,]$/.test(t);
        // The end of the import list.
        const importsEnd = /^import /.test(t) && !/^import /.test(n);
        if (blockEnd || commentStart || importsEnd) out.push('');
    }
    return out.join('\n');
}

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function colour(text, lang) {
    const rules = lang === 'sql'
        ? /(--[^\n]*)|('(?:[^'\\]|\\.)*')|(\b\d+\b)|(\b[A-Za-z_]+\b)/g
        : lang === 'properties' || lang === 'bash' || lang === 'text'
        ? /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'[^']*')|(\b\d+(?:ms|s)?\b)|(^[\w.\-\[\]]+(?==))/gm
        : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\]|\\.)')|(\b\d[\d_]*L?\b)|(@[A-Za-z]+|\b[A-Za-z_]\w*\b)/g;
    let html = '', last = 0;
    text.replace(rules, (m, com, str, num, word, at) => {
        html += esc(text.slice(last, at));
        last = at + m.length;
        let cls = '';
        if (com) cls = 'c'; else if (str) cls = 's'; else if (num) cls = 'n';
        else if (word) {
            if (lang === 'sql') cls = SQL_WORDS.test(word) ? 'k' : '';
            else if (lang === 'properties' || lang === 'bash' || lang === 'text') cls = 'p';
            else if (word[0] === '@') cls = 'a';
            else if (JAVA_WORDS.has(word)) cls = 'k';
            else if (/^[A-Z][a-z]\w*$/.test(word) || /^[A-Z]\w*[a-z]\w*$/.test(word)) cls = 't';
        }
        html += cls ? `<span class="tok-${cls}">${esc(m)}</span>` : esc(m);
        return m;
    });
    return html + esc(text.slice(last));
}

function languageOf(code) {
    const c = (code.parentElement.className + ' ' + code.className).toLowerCase();
    if (/sql/.test(c)) return 'sql';
    if (/properties|bash|text/.test(c)) return c.match(/properties|bash|text/)[0];
    const t = code.textContent;
    if (/^\s*(SHOW|SELECT|SET|UPDATE|BEGIN|START)\b/i.test(t) && !/;\s*\n\s*[a-z]+\(/.test(t) && !/[{}]/.test(t)) return 'sql';
    if (/^\s*[\w.\-]+=/.test(t) && !/[{};]/.test(t)) return 'properties';
    if (/^\s*curl /.test(t)) return 'bash';
    return 'java';
}

window.highlightCode = function (code) {
    const lang = languageOf(code);
    const text = lang === 'java' ? spaceOut(code.textContent) : code.textContent.replace(/\n+$/, '');
    code.innerHTML = colour(text, lang);
};

for (const code of document.querySelectorAll('pre > code')) {
    const pre = code.parentElement;
    if (code.textContent.trim()) window.highlightCode(code);
    const block = document.createElement('div');
    block.className = 'snippet';
    const toolbar = document.createElement('div');
    toolbar.className = 'snippet-toolbar';
    const theme = document.createElement('button');
    theme.type = 'button';
    theme.textContent = 'Light theme';
    theme.addEventListener('click', () => {
        const light = block.classList.toggle('snippet-light');
        theme.textContent = light ? 'Dark theme' : 'Light theme';
    });

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy code';
    const status = document.createElement('span');
    status.className = 'snippet-status';
    status.setAttribute('role', 'status');
    let reset;
    copy.addEventListener('click', async () => {
        clearTimeout(reset);
        try {
            await navigator.clipboard.writeText(code.textContent);
            status.textContent = 'Copied';
        } catch {
            status.textContent = 'Could not copy. Select and copy the code manually.';
        }
        reset = setTimeout(() => { status.textContent = ''; }, 2500);
    });

    toolbar.append(status, theme, copy);
    pre.before(block);
    block.append(toolbar, pre);
}
