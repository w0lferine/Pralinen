import { readFileSync, writeFileSync } from 'node:fs';

const collectionUrl = new URL('./pralinen-2026.json', import.meta.url);
const collection = JSON.parse(readFileSync(collectionUrl, 'utf8'));

const escape = (text) => text.replace(
  /[&<>"']/g,
  (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]
);

function illustration(chocolate, decorative = false) {
  const accessibility = decorative
    ? 'aria-hidden="true"'
    : 'role="img" aria-label="' + escape(chocolate.illustration.alt) + '"';

  return '<svg class="chocolate-art" viewBox="0 0 160 128" ' + accessibility + '>'
    + '<use href="assets/pralinen.svg#' + escape(chocolate.illustration.symbol) + '"></use></svg>';
}

function allergenList(items, kind) {
  return '<ul class="allergen-list ' + kind + '">'
    + items.map(({ text }) => '<li>' + escape(text) + '</li>').join('')
    + '</ul>';
}

function productCard(chocolate) {
  const { id, name, form, description, ingredients, allergens, possibleTraces, otherIngredients, unconfirmed } = chocolate;
  const groups = new Set(
    [...allergens, ...possibleTraces, ...otherIngredients, ...unconfirmed].flatMap(({ groups }) => groups)
  );
  const traceList = possibleTraces.length
    ? allergenList(possibleTraces, 'trace')
    : '<p class="product-note">Für diese Sorte sind einzelne Spurenangaben noch offen.</p>';

  return `        <article class="product" id="${escape(id)}" aria-labelledby="${escape(id)}-name" data-allergens="${escape([...groups].join(' '))}">
          <div class="product-illustration ${escape(chocolate.illustration.tone)}">
            ${illustration(chocolate)}
          </div>
          <div class="product-copy">
            <p class="product-form">${escape(form)}</p>
            <h3 id="${escape(id)}-name">${escape(name)}</h3>
            <p class="product-chocolate">${escape(chocolate.chocolate)}</p>
            <p class="description">${escape(description)}</p>
            <div class="confirmed-allergens">
              <h4>Enthaltene Allergene</h4>
              ${allergenList(allergens, 'confirmed')}
            </div>
            <details class="product-details">
              <summary>Zutaten und Spuren</summary>
              <div class="product-facts">
                <h4>Zutaten</h4>
                <ul class="ingredients">${ingredients.map((ingredient) => '<li>' + escape(ingredient) + '</li>').join('')}</ul>
                <h4>Mögliche Spuren</h4>
                ${traceList}
                ${otherIngredients.length ? '<h4>Weitere relevante Zutaten</h4>' + allergenList(otherIngredients, 'other') : ''}
              </div>
            </details>
            ${unconfirmed.length ? '<div class="unconfirmed"><h4>Angaben unvollständig</h4>' + unconfirmed.map(({text}) => '<p>' + escape(text) + '</p>').join('') + '</div>' : ''}
            <p class="match" hidden>Angaben zu deiner Auswahl vorhanden</p>
          </div>
        </article>`;
}

const featured = collection.chocolates.map((chocolate) =>
  '<a href="#' + escape(chocolate.id) + '" class="sampler-piece" aria-label="' + escape(chocolate.name) + '">'
  + illustration(chocolate, true) + '</a>'
).join('\n');

const choices = collection.allergenGroups.map(({ id, label }) =>
  '<label><input type="checkbox" value="' + escape(id) + '"><span>' + escape(label) + '</span></label>'
).join('\n');

const html = `<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Weihnachtspralinen 2026 von Diana &amp; Moritz. Sechs handgemachte Sorten mit Zutaten und Allergenhinweisen.">
  <meta name="theme-color" content="#f7f0e5">
  <title>Weihnachtspralinen 2026 · Diana &amp; Moritz</title>
  <link rel="stylesheet" href="assets/site.css">
  <script src="assets/site.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#pralinen">Zu den Pralinen springen</a>
  <header class="site-header frame">
    <a class="wordmark" href="./">Diana <span>&amp;</span> Moritz</a>
    <nav aria-label="Hauptnavigation">
      <a href="#pralinen">Sorten</a>
      <a href="#allergene">Allergene</a>
      <a href="archiv/2025/">Archiv 2025 <span aria-hidden="true">↗</span></a>
    </nav>
  </header>

  <main>
    <section class="hero frame" aria-labelledby="seitentitel">
      <div class="hero-copy">
        <h1 id="seitentitel">Weihnachts<wbr>pralinen <em>${collection.year}</em></h1>
        <p class="hero-tagline">${escape(collection.tagline)}</p>
        <div class="hero-text">
          ${collection.intro.map((paragraph, index) =>
            '<p' + (index === collection.intro.length - 1 ? ' class="signature"' : '') + '>' + escape(paragraph) + '</p>'
          ).join('\n')}
        </div>
        <a class="primary-link" href="#pralinen">Sorten entdecken <span aria-hidden="true">↓</span></a>
      </div>
      <div class="sampler" role="group" aria-label="Direkt zur gewählten Praline">
        <div class="sampler-grid">
          ${featured}
        </div>
      </div>
    </section>

    <section class="collection" id="pralinen" aria-labelledby="sortentitel">
      <div class="frame">
        <div class="section-heading">
          <h2 id="sortentitel">Unsere sechs Sorten</h2>
          <a class="text-link" href="#allergene">Allergen-Check <span aria-hidden="true">↓</span></a>
        </div>
        <details class="allergy-panel" id="allergene">
          <summary>
            <span>Allergiehinweise <span class="summary-detail">und Allergen-Check</span></span>
            <span class="summary-note">Alle Sorten können Spuren aus der gemeinsamen Küche enthalten.</span>
          </summary>
          <div class="allergy-content">
            ${collection.allergyNotice.map((paragraph) => '<p>' + escape(paragraph) + '</p>').join('\n')}
            <fieldset id="allergen-filter" hidden>
              <legend>Allergen-Check</legend>
              <p id="allergen-explanation">Wähle die Zutaten, auf die du achten möchtest. Der Check markiert Sorten, bei denen sie als Zutat, mögliche Spur oder offene Angabe aufgeführt sind. Der Hinweis zu möglichen Spuren aus unserer Küche gilt für alle Sorten.</p>
              <div class="filter-options" aria-describedby="allergen-explanation">
                ${choices}
              </div>
              <div class="filter-actions">
                <p id="filter-status" role="status"></p>
                <button id="clear-filter" type="button" disabled>Auswahl zurücksetzen</button>
              </div>
            </fieldset>
          </div>
        </details>

        <div class="product-grid">
          ${collection.chocolates.map(productCard).join('\n\n')}
        </div>

        <section class="storage" aria-labelledby="aufbewahrung">
          <h2 id="aufbewahrung">Aufbewahrung</h2>
          <p>${escape(collection.storage)}</p>
        </section>
      </div>
    </section>
  </main>

  <footer class="site-footer frame">
    <p>${escape(collection.footer)}</p>
    <div class="footer-tools" hidden>
      <button id="theme" type="button" aria-pressed="false">Dunkelmodus</button>
      <button id="print" type="button">Drucken</button>
    </div>
    <a href="archiv/2025/">Archiv 2025 <span aria-hidden="true">↗</span></a>
  </footer>
</body>
</html>
`;

writeFileSync(new URL('./index.html', import.meta.url), html);
