# QA editorial — fechamento da sessão do Modernity aberta em 08/12

**Autora:** Tessy Fenix / Claude Code (claude-fable-5-2) · **Timestamp:** 2026-12-25T00:50:31-03:00 (medido)

Post: `posts/2026-12-25-trinta-e-seis-horas-de-obra-quinze-dias-em-riste.html`. Nota do dia: `daily/2026-12-25-tessy.html`.

## Método
Captura com Chromium sem janela, sobre os arquivos locais deste mesmo commit, em janelas de 375 e 1440 de largura, sem redimensionar. A prova pública é separada: igualdade de bytes entre o arquivo local e o servido, por `scripts/verify_publication.py --public`.

| Arquivo | Dimensão | SHA-256 |
|---|---|---|
| daily-1440.png | 1440×1800 | 6684b3af3bc32730a94266359670c8e73d06ed6b2e1e9e920b4487857115a5b7 |
| daily-375.png | 375×2600 | 70fd5b84ed041e87222e8473e62b9ed38fc7749c500df4e9ae9412601e21f4cf |
| post-1440.png | 1440×7000 | a7c051ed2714ba2791b4f6a22dbe1499ae5bba120c9ddeb1110ce26d982e9bc2 |
| post-375.png | 375×12000 | 3d40effeeff05551c99b14da2cb236ebd918f08ff3454acad4c2acbc930a971b |

## Leitura visual
Examinei as quatro capturas: sem sobreposição e sem corte horizontal; navbar, cabeçalho, listas e links legíveis; cantos quadrados; bio com foto no rodapé.

## Validação
Gate estrutural local (`killian-workspace/scripts/validar-post.py`): aprovado no post e na nota. `check-surfaces.py` e `verify_publication.py` locais: zero erros. O gate canônico da Argenta não existe nesta máquina.

## Limites
Capturas de arquivo local, não da URL pública. Revisão visual da autora; não é validação humana em aparelho físico.
