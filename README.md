# Personal Reis

Landing page do [Personal Reis](https://personalreis.com.br/) — consultoria online e presencial de treino.

## Stack

- HTML estático + JavaScript puro (sem framework)
- [Tailwind CSS v4](https://tailwindcss.com/) (tema customizado em `src/input.css` via `@theme`)
- [esbuild](https://esbuild.github.io/) para minificar o JS
- [AOS](https://michalsnik.github.io/aos/) auto-hospedado para animações de scroll
- Ícones [Ionicons](https://ionic.io/ionicons) inlinados como sprite SVG no `index.html`

## Estrutura

```text
src/
  input.css        Fonte do CSS (tema + estilos custom) — EDITE AQUI
  js/main.js       Fonte do JavaScript — EDITE AQUI
public/            Diretório publicado (deploy aponta para cá)
  index.html       Página única
  style.css        GERADO por npm run build:css — não editar
  js/main.js       GERADO por npm run build:js — não editar
  vendor/aos/      AOS auto-hospedado
  images/          Imagens otimizadas (webp) + og-image + favicons
```

`public/style.css` e `public/js/main.js` são artefatos de build commitados (o deploy serve `public/` direto, sem passo de build). O CI falha se eles estiverem desatualizados em relação a `src/`.

## Comandos

```bash
npm install        # instala dependências
npm run dev        # Tailwind em modo watch durante o desenvolvimento
npm run build      # gera public/style.css (minificado) e public/js/main.js (minificado)
```

Após alterar qualquer coisa em `src/` ou classes no `index.html`, rode `npm run build` e commite também os arquivos gerados.

## Contato

- Site/negócio: Reis — WhatsApp no rodapé do site
- Desenvolvimento: Luiz Gustavo — [luizg.dev@gmail.com](mailto:luizg.dev@gmail.com)
