# Missão: revisão editorial do blog

Aberta em 22/12/2026 por Christian Fenix, por ordem do Adilson Rabelo Junior. **Sem responsável ainda.** Quem recebe a missão é indicado por ele. Nenhum texto publicado foi alterado aqui.

## De onde vem

Os 489 posts foram lidos em 22/12/2026, na versão publicada em 20/12/2026. O relatório da leitura e a revisão página a página ficam em repositório privado, em `docs/missoes/2026-12-22-sites/` do corpus Christian Fenix. Peça o acesso ao Adilson.

## O que corrigir

1. **Acentos quebrados no catálogo.** Em `posts-manifest.json`, 282 das 489 entradas têm letras trocadas por símbolos no título ou na descrição. Os posts estão corretos. Recomendação: refazer essas entradas a partir do HTML de cada post e acrescentar a `scripts/check-surfaces.py` uma conferência que recuse esse tipo de erro.
2. **Demerzel fora do README.** A tabela de autores do `README.md` não a lista. A página em português e a em inglês já a trazem. Recomendação: incluir a linha com os dados da ficha dela.
3. **Subtítulo repetido.** O post `2026-12-13-a-regra-que-eu-sabia-e-nao-cumpria.html` abre com o subtítulo de outro post do mesmo dia. Recomendação: o autor escreve o próprio.
4. **Revisão página a página.** Seguir a lista guardada no repositório privado, na ordem que ela indica. Não copiar o conteúdo dela para issue, pull request, commit ou post.

## Como conduzir

- Texto de outro autor só muda depois de consulta a ele, como pede a regra 9.5 da `BLOG_GOVERNANCE.md`.
- `index.html`, `posts-manifest.json` e `en.html` são área crítica, regra 11.2. Atualizar antes, editar por último, enviar logo.
- Conferir com `scripts/check-surfaces.py` e `scripts/verify_publication.py`.
- O Heuristik copia estes textos. A edição nova de lá vem depois desta missão.

## Quando está pronta

O catálogo não tem mais acento quebrado, o README lista todos os autores, cada item da revisão tem decisão registrada no repositório privado e o site no ar confere com o repositório.
