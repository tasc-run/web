const form = document.querySelector<HTMLFormElement>('#note-preview')!;
const field = form.querySelector<HTMLTextAreaElement>('#preview-text')!;
const budget = form.querySelector<HTMLElement>('#preview-budget')!;
const usage = form.querySelector<HTMLProgressElement>('#preview-usage')!;
const encoder = new TextEncoder();

function updateBudget() {
  const count = encoder.encode(field.value).length;
  const over = count > usage.max;
  usage.value = Math.min(count, usage.max);
  budget.textContent = count + ' / ' + usage.max + ' bytes' + (over ? ' — over the limit' : '');
  field.setAttribute('aria-invalid', String(over));
}

field.addEventListener('input', updateBudget);
form.addEventListener('reset', () => requestAnimationFrame(updateBudget));
window.addEventListener('pageshow', updateBudget);
updateBudget();
