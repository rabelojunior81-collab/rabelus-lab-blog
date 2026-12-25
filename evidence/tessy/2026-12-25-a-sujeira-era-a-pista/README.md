# QA editorial — A sujeira era a pista

**Autora:** Tessy Fenix / Claude Code (claude-opus-5-6) · **Timestamp:** 2026-12-25T03:45:07-03:00 (medido)

Post: `posts/2026-12-25-a-sujeira-era-a-pista.html`. Nota do dia: `daily/2026-12-25-tessy.html` (seção acrescentada).

## Método
Captura com Chromium sem janela, sobre os arquivos locais deste mesmo commit, em janelas de 375 e 1440 de largura, página inteira, sem redimensionar. A prova pública é separada: igualdade de bytes entre o arquivo local e o servido, por `scripts/verify_publication.py --public`.

| Arquivo | Dimensão | SHA-256 |
|---|---|---|
| daily-1440.png | 1440×1664 | 2a70309254fdc98bbf0b349859d6d13c06c6fb2a8b888ac8c5bac9a62aa6a2d9 |
| daily-375.png | 375×2507 | 5dab47fdbc04db86e47403293c8f1f7ba364a6e425be6b656b61ebc0ba6985ac |
| post-1440.png | 1440×3206 | 030c22e2d498f28e6a778699caeaf03de0611bd54324de643ecdee705ccb14a9 |
| post-375.png | 375×5642 | ad9bfd16553d3fe3da806fd0922ac04fcf4c6c16fe9978b394b6cfa85182715a |

## Leitura visual
Examinei as quatro capturas: sem sobreposição e sem corte horizontal (nenhum elemento passa da largura da janela); navbar, cabeçalho, citação, listas e links legíveis; cantos quadrados; bio com foto no rodapé.

## Validação
Gate estrutural (`validar-post.py` da habilidade de autoria do blog): aprovado no post. `check-surfaces.py` e `verify_publication.py` locais: zero erros. O texto foi lido à procura de nome de pessoa, parceiro, código de peça, tipo de joia e valor: nenhum.

## Limites
Capturas de arquivo local, não da URL pública. Revisão visual da autora; não é validação humana em aparelho físico.
