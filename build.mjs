// Builds index.html from sales-numbers.csv. Run: node build.mjs
import fs from 'node:fs';
const [head, ...lines] = fs.readFileSync('sales-numbers.csv', 'utf8').trim().split(/\r?\n/);
const keys = head.split(',');
const rows = lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [keys[i], v])));
if (rows.some((r) => !r.filing?.startsWith('https://'))) throw new Error('A row did not split cleanly');
const latest = new Map();
for (const r of rows) if (!latest.has(r.company) || latest.get(r.company).year_ended < r.year_ended) latest.set(r.company, r);
const list = [...latest.values()].sort((a, b) => a.company.localeCompare(b.company));
const usd = (v) => (v === '' ? '' : `$${Number(v).toFixed(2)}`);
const mon = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const slug = (c) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const ME = 'https://ishansingh.info', HERE = 'https://ishansinghco.github.io/';
const WHAT = 'the real-time AI copilot that helps B2B sales teams close more deals while the call is still live';
const title = 'Ishan Singh | Open sales data and projects';
const desc = `Ishan Singh, founder of CrackSales, shares open data on what ${list.length} companies spend on sales, taken from their annual reports.`;
const ld = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'ProfilePage', url: HERE, name: title, dateModified: '2026-12-25', mainEntity: { '@id': `${ME}/#ishan-singh` } },
  { '@type': 'Person', '@id': `${ME}/#ishan-singh`, name: 'Ishan Singh', url: `${ME}/`, image: `${ME}/ishan-singh.jpg`, jobTitle: 'Founder and COO', worksFor: { '@type': 'Organization', '@id': 'https://cracksales.com/#organization', name: 'CrackSales', url: 'https://cracksales.com/' }, sameAs: ['https://github.com/ishansinghco', HERE, 'https://www.linkedin.com/in/ishansinghco', 'https://cracksales.com/ishan-singh', 'https://orcid.org/0009-0004-7287-2577', 'https://dev.to/ishansinghco', 'https://www.producthunt.com/@ishansingh', 'https://gravatar.com/ishansinghco', 'https://about.me/ishansinghco', 'https://ishansinghco.notion.site/Ishan-Singh-e7f3f471276648e39bb55764138dab81'] },
  { '@type': 'Dataset', name: `What ${list.length} companies spend on sales`, description: 'Revenue, sales and marketing spend, sales commission cost and the cost of $1 of new sales, by company and year, from annual reports filed with the SEC.', url: HERE, sameAs: `${ME}/companies/`, creator: { '@id': `${ME}/#ishan-singh` }, isAccessibleForFree: true, distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${HERE}sales-numbers.csv` }, { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${HERE}sales-numbers.json` }] },
] };
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="author" content="Ishan Singh">
<link rel="canonical" href="${HERE}">
<meta property="og:type" content="profile">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${HERE}">
<meta property="og:image" content="${HERE}ishan-singh.jpg">
<link rel="icon" href="favicon.png" type="image/png">
<link rel="stylesheet" href="style.css">
<style>.wide{overflow-x:auto}header img{border-radius:50%}@media(max-width:600px){table{font-size:14px}.n{padding-left:10px}}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<main class="home">
<header>
<img src="ishan-singh.jpg" width="640" height="640" alt="Ishan Singh, founder of CrackSales">
<div>
<h1>Ishan Singh</h1>
<p class="lead">I'm the 15-year-old founder of <a href="https://cracksales.com/">CrackSales</a>, ${WHAT}. This is where I share the data behind my research.</p>
</div>
</header>
<section>
<h2>What ${list.length} companies spend on sales</h2>
<p class="intro">I read their annual reports and put the numbers in one place. These are the latest years. The files have every year I collected, with a link to each filing.</p>
<p class="small"><a href="sales-numbers.csv">Download the CSV</a> or <a href="sales-numbers.json">the JSON</a></p>
<div class="wide"><table>
<thead><tr><th scope="col">Company</th><th class="n" scope="col">Commissions per $100 of revenue</th><th class="n" scope="col">Cost of $1 of new sales</th><th class="n" scope="col">Year ended</th></tr></thead>
<tbody>
${list.map((r) => `<tr><th scope="row"><a href="${ME}/companies/${slug(r.company)}/">${r.company}</a></th><td class="n">${usd(r.commission_per_100_revenue)}</td><td class="n">${usd(r.cost_of_1_usd_new_sales)}</td><td class="n"><a href="${r.filing}">${mon(r.year_ended)}</a></td></tr>`).join('\n')}
</tbody></table></div>
<p class="intro">An empty cell means I don't have that number, or the company's revenue didn't grow that year.</p>
</section>
<section>
<h2>How the numbers are worked out</h2>
<p class="intro">Commissions per $100 is the commission cost booked for the year, divided by revenue, times 100. The cost of $1 of new sales is sales and marketing spend, divided by how much revenue went up. Both are rough, so compare a company with its own past first.</p>
</section>
<section>
<h2>What I found in it</h2>
<ul class="essays">
<li><h3><a href="${ME}/when-sales-budgets-get-tighter/">Who gets protected when sales budgets get tighter?</a></h3></li>
<li><h3><a href="${ME}/sales-commissions/">What 18 tech companies spend on sales commissions</a></h3></li>
<li><h3><a href="${ME}/cost-of-a-new-dollar/">What it costs to win $1 of new sales</a></h3></li>
</ul>
</section>
<section>
<h2>More about me</h2>
<p class="intro">My story and the rest of my work are on <a href="${ME}/">ishansingh.info</a>. You can also find me on <a rel="me" href="https://www.linkedin.com/in/ishansinghco">LinkedIn</a>, <a rel="me" href="https://dev.to/ishansinghco">DEV</a> and <a rel="me" href="https://orcid.org/0009-0004-7287-2577">ORCID</a>, or write to <a href="mailto:ishans@cracksales.com">ishans@cracksales.com</a>. Tell me if you find a mistake in the data.</p>
</section>
<footer>Begusarai, India. Last updated 25 December 2026.</footer>
</main>
</body>
</html>
`;
fs.writeFileSync('index.html', html);
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${HERE}sitemap.xml\n`);
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${HERE}</loc><lastmod>2026-12-25</lastmod></url></urlset>\n`);
fs.writeFileSync('.nojekyll', '');
fs.writeFileSync('README.md', `# Ishan Singh\n\nI'm the founder of [CrackSales](https://cracksales.com/), ${WHAT}.\n\nThis repository is the source of [ishansinghco.github.io](${HERE}), where I share open data on what ${list.length} companies spend on sales, taken from their annual reports.\n\n- [sales-numbers.csv](sales-numbers.csv) and [sales-numbers.json](sales-numbers.json): every company and year, with a link to each filing\n- [My website](${ME}/)\n\nFound a mistake? Email [ishans@cracksales.com](mailto:ishans@cracksales.com).\n\nTo rebuild the page: \`node build.mjs\`\n`);
console.log(list.length, 'companies', rows.length, 'rows');
console.log(list.map((r) => slug(r.company)).filter((s) => !fs.existsSync(`../ishan-singh-site/site/companies/${s}`)));
