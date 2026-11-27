# Fontes editáveis

Use Node.js 24 ou mais recente, Google Chrome e FFmpeg com suporte a libx264. Nesta pasta, execute `npm install` e depois `npm run render`. Se o FFmpeg estiver em outro local, aponte a variável `BF_FFMPEG` para o executável.

- `stories.mjs` controla textos, composições, horários e fotos por Story.
- `estilo.css` controla a direção de arte e a tipografia.
- `campanha.ts` é a cópia editável dos dados oficiais. Quando a pasta está no projeto da loja, o renderizador atualiza essa cópia a partir de `src/lib/black-friday.ts`.
- `assets` contém as fotografias, a marca e a fonte usadas pelo renderizador. Use `modelo-1.webp` para o retrato de terno com fundo de árvores e `modelo-3.webp` para o retrato de terno com óculos. Use `modelo-5.webp` para o retrato de camisa clara.
- Enquanto os originais dos retratos estiverem indisponíveis, `npm run render -- --usar-fotos-do-site` usa a fotografia do site.
- `npm run render -- --somente-estaticas` regera os PNGs e as prévias.

As animações têm 1080 × 1920 pixels, 30 fps e 7 segundos, sem áudio. As áreas vazias dos Stories 02, 07, 12, 18 e 19 foram reservadas para os adesivos nativos do Instagram.

