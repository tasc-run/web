// The same reviewed guest supplies the layout and calculations on both surfaces.
type AppLanguage = 'rust' | 'go';
type Size = 12 | 14 | 15 | 17;
type View = { caption: string; value: string };
type HistoryAction = 'older' | 'newer' | 'recall' | 'erase-history';
type Calculator = {
  title: string;
  columns: number;
  buttons: { action: string; label: string; primary: boolean }[];
  view(): View;
  press(action: string): View;
  persistent: boolean;
  history(action: HistoryAction): View;
  copy(): string;
  paste(text: string): View;
};
type Draw = (app: Calculator, size: Size, focus: number, dark: boolean) => void;
type Runtime = {
  loadCalculator(language: AppLanguage): Promise<Calculator>;
  createDevicePreview(canvas: HTMLCanvasElement): Promise<Draw>;
  moveFocus(app: Calculator, index: number, direction: string): number;
  hitTest(app: Calculator, size: Size, x: number, y: number): number;
};

const stage = document.querySelector<HTMLElement>('#calc-stage')!;
const status = document.querySelector<HTMLElement>('#calc-status')!;
const language = document.querySelector<HTMLSelectElement>('#calc-language')!;
const size = document.querySelector<HTMLSelectElement>('#calc-size')!;
const keypad = document.querySelector<HTMLElement>('#keypad')!;
const template = document.querySelector<HTMLTemplateElement>('#key-template')!;
const panel = document.querySelector<HTMLCanvasElement>('#calc-panel')!;
const value = document.querySelector<HTMLOutputElement>('#result')!;
const caption = document.querySelector<HTMLElement>('#caption')!;
const retention = document.querySelector<HTMLElement>('#calc-retention')!;
const feedback = document.querySelector<HTMLElement>('#calc-feedback')!;
const manual = document.querySelector<HTMLFormElement>('#calc-manual')!;
const numberField = manual.querySelector('input')!;
const tools = document.querySelector<HTMLElement>('.calc-tools')!;
const theme = document.documentElement;
const labels: Record<string, string> = {
  C: 'Clear', B: 'Delete digit', '~': 'Change sign', '/': 'Divide', '*': 'Multiply',
  '-': 'Subtract', '+': 'Add', '.': 'Decimal point', '%': 'Percent', '=': 'Equals',
};

let app: Calculator | undefined;
let runtime: Runtime;
let draw: Draw;
let selected = 0;
let keys: HTMLButtonElement[] = [];

function paint() {
  if (app) draw(app, Number(size.value) as Size, selected, theme.dataset.theme === 'dark');
}

function render(view: View) {
  value.textContent = view.value;
  caption.textContent = view.caption;
  retention.textContent = app?.persistent
    ? 'History · Last 10 operations saved in this browser.'
    : 'History · Storage unavailable. Results last only for this session.';
  feedback.textContent = '';
  manual.reset();
  paint();
}

function select(index: number) {
  keys[selected].tabIndex = -1;
  selected = index;
  keys[selected].tabIndex = 0;
}

function fail() {
  app = undefined;
  stage.hidden = true;
  status.textContent = 'Calculator could not run. Try the other release or reload this page in a browser with WebAssembly enabled.';
}

function press(index: number) {
  if (!app || !keys[index]) return;
  select(index);
  try {
    render(app.press(app.buttons[index].action));
  } catch {
    fail();
  }
}

for (const button of tools.querySelectorAll<HTMLButtonElement>('[data-history]')) {
  button.addEventListener('click', () => {
    if (!app) return;
    const action = button.dataset.history as HistoryAction;
    if (action === 'erase-history' && !confirm('Clear all Calculator history on this site?')) return;
    try {
      const view = app.history(action);
      render(view);
      if (action === 'erase-history') feedback.textContent = app.persistent
        ? 'History cleared.' : 'Session history cleared. Saved data may still exist.';
      else if (action === 'recall') keys[selected].focus({ preventScroll: true });
      else feedback.textContent = view.caption ? view.caption + ' · ' + view.value : view.value;
    } catch {
      feedback.textContent = 'History unavailable.';
    }
  });
}

function showManual(text?: string) {
  const copying = text !== undefined;
  document.querySelector('#calc-prompt')!.textContent = copying
    ? 'Copy the selected number.' : 'Paste a number using a decimal point or comma.';
  manual.querySelector<HTMLButtonElement>('[type=submit]')!.hidden = copying;
  numberField.value = text ?? '';
  numberField.readOnly = copying;
  manual.hidden = false;
  numberField.focus();
  numberField.select();
}

manual.addEventListener('reset', () => { manual.hidden = true; });
manual.addEventListener('submit', event => {
  event.preventDefault();
  if (!numberField.readOnly) paste(numberField.value);
});

function paste(text: string) {
  if (!app) return;
  try {
    render(app.paste(text.trim()));
    keys[selected].focus({ preventScroll: true });
  } catch {
    feedback.textContent = 'Enter a number with up to 8 whole digits and 6 decimal places.';
    showManual();
  }
}

document.querySelector('#calc-copy')!.addEventListener('click', async () => {
  if (!app) return;
  const current = app;
  let text: string;
  try {
    text = current.copy();
  } catch {
    feedback.textContent = 'Display a number to copy it.';
    return;
  }
  feedback.textContent = '';
  manual.reset();
  try {
    await navigator.clipboard.writeText(text);
    if (app === current) feedback.textContent = 'Number copied.';
  } catch {
    if (app === current) showManual(text);
  }
});

document.querySelector('#calc-paste')!.addEventListener('click', async () => {
  if (!app) return;
  const current = app;
  feedback.textContent = '';
  try {
    const text = await navigator.clipboard.readText();
    if (app === current) paste(text);
  } catch {
    if (app === current) showManual();
  }
});

keypad.addEventListener('copy', event => {
  if (!app || !event.clipboardData || !getSelection()?.isCollapsed) return;
  try {
    event.clipboardData.setData('text/plain', app.copy());
    event.preventDefault();
  } catch {
    feedback.textContent = 'Display a number to copy it.';
  }
});
keypad.addEventListener('paste', event => {
  if (!app || !event.clipboardData) return;
  event.preventDefault();
  paste(event.clipboardData.getData('text/plain'));
});

async function start() {
  language.disabled = true;
  status.textContent = 'Opening Calculator…';
  app = undefined;
  stage.hidden = true;
  try {
    const url = '/sim/core/widgets.js';
    runtime ??= await import(url);
    draw ??= await runtime.createDevicePreview(panel);
    app = await runtime.loadCalculator(language.value as AppLanguage);
    selected = 0;
    keypad.dataset.columns = String(app.columns);
    keys = app.buttons.map(({ label, primary, action }, index) => {
      const key = template.content.firstElementChild!.cloneNode(true) as HTMLButtonElement;
      key.textContent = label;
      key.dataset.action = action;
      key.classList.toggle('secondary', !primary);
      if (labels[action]) key.setAttribute('aria-label', label + ' · ' + labels[action]);
      key.tabIndex = index ? -1 : 0;
      key.addEventListener('focus', () => { select(index); paint(); });
      key.addEventListener('click', () => press(index));
      return key;
    });
    keypad.replaceChildren(...keys);
    render(app.view());
    status.textContent = '';
    stage.hidden = false;
  } catch {
    fail();
  } finally {
    language.disabled = false;
  }
}

size.addEventListener('change', paint);
language.addEventListener('change', start);
new MutationObserver(paint).observe(theme, { attributes: true, attributeFilter: ['data-theme'] });
panel.addEventListener('click', event => {
  if (!app) return;
  const rect = panel.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left) * panel.width / rect.width);
  const y = Math.floor((event.clientY - rect.top) * panel.height / rect.height);
  press(runtime.hitTest(app, Number(size.value) as Size, x, y));
});

let typing = false;
keypad.addEventListener('focusin', () => { typing = false; });
document.addEventListener('keydown', event => {
  if (!app || event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
  const onPad = keypad.contains(document.activeElement);
  if (!onPad && document.activeElement !== document.body) return;
  if (document.querySelector('dialog:popover-open, #explore[open]')) return;
  if (onPad && event.key.startsWith('Arrow')) {
    event.preventDefault();
    keys[runtime.moveFocus(app, selected, event.key.slice(5).toLowerCase())].focus();
    return;
  }

  // Enter activates a focused button during keypad navigation, or finishes direct typing.
  if (event.key === 'Enter' && onPad && !typing) return;
  const action = event.key === 'Enter' ? '=' : event.key === 'Backspace' ? 'B'
    : event.key === ',' ? '.' : event.key === 'x' || event.key === 'X' ? '*' : event.key.toUpperCase();
  const index = app.buttons.findIndex(button => button.action === action);
  if (index < 0) return;
  event.preventDefault();
  if (onPad) keys[index].focus({ preventScroll: true });
  typing = true;
  press(index);
});

void start();
export {};
