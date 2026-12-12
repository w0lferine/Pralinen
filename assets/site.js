const root = document.documentElement;
const filter = document.querySelector('#allergen-filter');
const choices = [...filter.querySelectorAll('input[type="checkbox"]')];
const products = [...document.querySelectorAll('.product[data-allergens]')];
const feedback = document.querySelector('#filter-status');
const clearFilter = document.querySelector('#clear-filter');
const allergyPanel = document.querySelector('#allergene');

function highlightMatches() {
  const selected = choices.filter((input) => input.checked).map((input) => input.value);
  let count = 0;
  for (const product of products) {
    const groups = product.dataset.allergens.split(' ');
    const matches = selected.some((id) => groups.includes(id));
    product.classList.toggle('highlighted', matches);
    product.querySelector('.match').hidden = !matches;
    if (matches) count += 1;
  }
  clearFilter.disabled = selected.length === 0;
  feedback.textContent = selected.length
    ? count + ' von ' + products.length + ' Sorten mit Angaben zu deiner Auswahl markiert.'
    : '';
}

function openAllergyPanel() {
  if (location.hash === '#allergene') allergyPanel.open = true;
}

document.querySelectorAll('a[href="#allergene"]').forEach((link) => {
  link.addEventListener('click', () => { allergyPanel.open = true; });
});
window.addEventListener('hashchange', openAllergyPanel);
openAllergyPanel();
filter.addEventListener('change', highlightMatches);
window.addEventListener('pageshow', highlightMatches);
clearFilter.addEventListener('click', () => {
  choices.forEach((choice) => { choice.checked = false; });
  choices[0].focus();
  highlightMatches();
});
filter.hidden = false;
highlightMatches();

const themeButton = document.querySelector('#theme');
function applyTheme(isDark) {
  if (isDark) root.dataset.theme = 'dark';
  else delete root.dataset.theme;
  themeButton.setAttribute('aria-pressed', String(isDark));
}
try {
  applyTheme(localStorage.getItem('theme') === 'dark');
} catch {
  applyTheme(false);
}
themeButton.addEventListener('click', () => {
  const isDark = root.dataset.theme !== 'dark';
  applyTheme(isDark);
  try {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  } catch {
    // Die Umschaltung funktioniert auch ohne Zugriff auf den Browser-Speicher.
  }
});

let printClosedDetails = [];
window.addEventListener('beforeprint', () => {
  printClosedDetails = [...document.querySelectorAll('details:not([open])')];
  printClosedDetails.forEach((details) => { details.open = true; });
});
window.addEventListener('afterprint', () => {
  printClosedDetails.forEach((details) => { details.open = false; });
  printClosedDetails = [];
});
document.querySelector('#print').addEventListener('click', () => window.print());
document.querySelector('.footer-tools').hidden = false;
