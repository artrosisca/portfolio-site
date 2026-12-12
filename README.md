# Arthur Rosisca | Portfólio

Meu portfólio: quem eu sou, onde trabalhei e dois projetos contados por scroll (a plataforma da Soma e o TCC sobre
os ônibus de Curitiba). Em português em `/` e em inglês em `/en/`.

## Stack

- [Astro](https://astro.build/) 6, site estático
- [Tailwind CSS](https://tailwindcss.com/) v4
- Ilhas em [React](https://react.dev/) 19 (cubos do hero, janela do cursor, títulos) e WebGL direto no mapa do TCC
- [Lenis](https://lenis.darkroom.engineering/) para o scroll suave e View Transitions nativas entre as páginas

## Rodar

```sh
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/
npm run preview  # serve dist/ (as transições entre páginas só aparecem no build)
```

## No ar

[rosisca.com](https://rosisca.com), num Worker da Cloudflare com assets estáticos (`wrangler.jsonc`), ligado a este
repositório: o build da Cloudflare roda `npm run build` e depois `npx wrangler deploy`. O Worker em `worker/index.ts`
só atende os vídeos (respostas por faixa de bytes, que o Safari exige); o resto sai direto de `dist/`, e endereço
que não existe recebe a `404.html` com status 404. Para testar localmente do mesmo jeito:

```sh
npm run build && npx wrangler dev
```

## Onde está cada coisa

- `src/pages/`: as páginas (home, projetos, versão em inglês, 404)
- `src/components/prototype/`: os componentes do site; o texto fica em `content.ts` (PT) e `i18n.ts` (EN)
- `public/`: currículos, imagens e vídeos dos projetos (nenhum arquivo pode passar de 25 MiB, o limite da Cloudflare)
- `worker/index.ts`: o Worker dos vídeos
- `scripts/prep-tcc-trilhas.py`: gera os dados do mapa do TCC (`public/projetos/tcc/trilhas.bin` e `tcc-trilhas.json`)

O site antigo (a sala em 3D com a intro) está na tag `v1-site-antigo`.
