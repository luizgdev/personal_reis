/**
 * Fixa no HTML os preços novos do reajuste agendado.
 *
 * Executado pelo workflow .github/workflows/aplicar-reajuste.yml na virada
 * do ano (00:00 de Brasília). Até lá, o próprio site já troca os preços
 * via JavaScript (initPriceSchedule em src/js/main.js); este script deixa
 * a troca permanente no HTML, nos dados estruturados (SEO) e no sitemap.
 *
 * Uso: node scripts/aplicar-reajuste.js
 *      FORCE=1 node scripts/aplicar-reajuste.js   (ignora a checagem de data)
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const htmlPath = path.join(root, 'public', 'index.html');
const sitemapPath = path.join(root, 'public', 'sitemap.xml');

// Valores dos dados estruturados (JSON-LD) que não aparecem no HTML visível.
const JSON_LD_REPLACEMENTS = [
    ['"priceRange": "R$ 97,00 - R$ 799,90"', '"priceRange": "R$ 97,00 - R$ 849,00"'],
    ['"name": "Presencial 2x/Semana", "price": "399.90"', '"name": "Presencial 2x/Semana", "price": "449.00"'],
    ['"name": "Presencial 3x/Semana", "price": "539.90"', '"name": "Presencial 3x/Semana", "price": "599.00"'],
    ['"name": "Presencial 5x/Semana", "price": "799.90"', '"name": "Presencial 5x/Semana", "price": "849.00"'],
];

let html = fs.readFileSync(htmlPath, 'utf8');

const changeAtMatch = html.match(/\sdata-price-change-at="([^"]*)"/);
if (!changeAtMatch) {
    console.log('Nenhum reajuste agendado em public/index.html. Nada a fazer.');
    process.exit(0);
}

const changeAt = Date.parse(changeAtMatch[1]);
if (Number.isNaN(changeAt)) {
    console.error(`data-price-change-at inválido: ${changeAtMatch[1]}`);
    process.exit(1);
}
if (Date.now() < changeAt && process.env.FORCE !== '1') {
    console.error(`Ainda não chegou a hora do reajuste (${changeAtMatch[1]}). Use FORCE=1 para aplicar mesmo assim.`);
    process.exit(1);
}

// 1) Remove os avisos de reajuste (blocos entre os comentários marcadores).
html = html.replace(/\r?\n[ \t]*<!-- aviso-reajuste:inicio -->[\s\S]*?<!-- aviso-reajuste:fim -->/g, '');

// 2) Troca o texto de cada elemento com data-price-new pelo valor novo.
html = html.replace(
    /(<[a-zA-Z][^>]*?)\s+data-price-new="([^"]*)"([^>]*>)[^<]*/g,
    (_, open, newText, close) => `${open}${close}${newText}`
);

// 3) Remove o agendamento da seção de preços.
html = html.replace(changeAtMatch[0], '');

// 4) Atualiza os dados estruturados.
for (const [from, to] of JSON_LD_REPLACEMENTS) {
    if (!html.includes(from)) {
        console.error(`Trecho do JSON-LD não encontrado: ${from}`);
        process.exit(1);
    }
    html = html.replace(from, to);
}

// Checagem final: não pode sobrar nada do agendamento.
const leftovers = ['data-price-new', 'data-price-notice', 'data-price-change-at', 'aviso-reajuste'];
for (const marker of leftovers) {
    if (html.includes(marker)) {
        console.error(`Sobrou "${marker}" no HTML depois da troca.`);
        process.exit(1);
    }
}

fs.writeFileSync(htmlPath, html);

// 5) Atualiza a data de modificação do sitemap.
const today = new Date(Math.max(Date.now(), changeAt) - 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
const sitemap = fs.readFileSync(sitemapPath, 'utf8')
    .replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${today}</lastmod>`);
fs.writeFileSync(sitemapPath, sitemap);

console.log('Preços novos aplicados em public/index.html.');
