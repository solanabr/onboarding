# Identidade Visual — Solana Onboarding

Este documento define a identidade visual do projeto. Toda alteração de UI deve seguir estas diretrizes.

---

## Referência

Estilo Solana Foundation / Superteam: fundo escuro (navy), tipografia branca, botões com accent verde Solana, layout limpo e minimalista. Sem gradientes em botões ou textos, sem efeitos glass, sem glow.

---

## Cores

| Token              | Hex       | Uso                                                |
|--------------------|-----------|----------------------------------------------------|
| `bg-primary`       | `#0A101A` | Fundo principal de todas as páginas                |
| `bg-surface`       | `#171E2B` | Fundo de cards, seções alternadas, painéis         |
| `bg-surface-hover` | `#1E2736` | Hover em cards e painéis                           |
| `white`            | `#FFFFFF` | Textos principais, headings                        |
| `gray-light`       | `#EDEDED` | Textos secundários fortes, body text               |
| `gray-mid`         | `#999999` | Textos auxiliares, labels, subtextos               |
| `gray-dim`         | `#666666` | Placeholders, textos desabilitados                 |
| `gray-border`      | `#2A3344` | Bordas, divisores sobre fundo escuro               |
| `solana-green`     | `#14F195` | CTA principal, links, sucesso, highlights          |
| `solana-purple`    | `#9945FF` | Accent secundário, badges, categorias              |
| `solana-blue`      | `#6BAFFC` | Accent terciário, stats, ícones informativos       |
| `solana-lime`      | `#C6FF7C` | Accent quaternário, stats, destaques extras        |
| `red`              | `#E54B4B` | Erros, alertas                                     |
| `orange`           | `#FF9900` | Avisos, prêmios                                    |

### Cores exclusivas da página Welcome

| Token           | Hex       | Uso                                     |
|-----------------|-----------|-----------------------------------------|
| `welcome-bg`    | `#F5EDDA` | Fundo creme/areia da welcome page       |
| `welcome-green` | `#1F413A` | Texto e logo Superteam Brasil           |
| `welcome-gold`  | `#FFDC03` | Accent dourado/amarelo                  |

### Regras de cor

- Fundo da página: **sempre navy escuro** (`#0A101A`)
- Texto principal: **sempre branco** (`#FFFFFF`)
- Botão primário (CTA): **fundo Solana green `#14F195`, texto preto `#0A101A`**
- Botão primário hover: **fundo `#2EF098`** (verde mais claro)
- Botão secundário: **borda `#2A3344`, fundo transparente, texto branco**
- Botão secundário hover: **fundo `#171E2B`**
- Cards: fundo `#171E2B`, sem borda ou borda `#2A3344`
- Accent colors (purple, blue, lime) para stats, badges e highlights — não para fundos de página
- Nunca usar gradientes em botões ou textos
- Nunca usar efeito glass (backdrop-blur) ou glow (box-shadow colorido)

---

## Tipografia

- **Fonte:** Geist (fallback: system-ui, -apple-system, sans-serif)
- **H1:** 56–72px, font-weight 700 (bold) ou 600 (semibold), tracking-tight, cor branca
- **H2:** 40–48px, font-weight 700, tracking-tight, cor branca
- **H3:** 20–24px, font-weight 600 (semibold), cor branca
- **Body:** 16px, font-weight 400, cor `#EDEDED` ou `#999999`
- **Small/Aux:** 12–14px, font-weight 400–500, cor `#999999`
- **Nunca** usar texto com gradiente (`gradient-text`)

---

## Botões

### Primário (CTA)
```
bg: #14F195  |  text: #0A101A  |  rounded: 8px  |  padding: 16px 32px
hover: bg #2EF098
font: 16px, semibold (600)
```

### Secundário
```
bg: transparent  |  text: #FFFFFF  |  border: 1px solid #2A3344  |  rounded: 8px
hover: bg #171E2B
```

### Desabilitado
```
bg: #2A3344  |  text: #666666
```

---

## Cards

```
bg: #171E2B  |  border-radius: 16px  |  padding: 28–32px
border: nenhuma (ou 1px solid #2A3344 se necessário para contraste)
hover: nenhum efeito, ou border passa para #999999
```

---

## Navbar

```
bg: #0A101A  |  border-bottom: 1px solid #2A3344
Logo: texto branco, font-weight 700
Links: cor #999999, hover #FFFFFF
Botão CTA: Solana green (primário)
Position: fixed top, z-50
```

---

## Footer

```
bg: #0A101A  |  border-top: 1px solid #2A3344
Texto: #999999, 14px
```

---

## Welcome Page (estilo especial — Cover Slide)

A welcome page usa uma paleta diferente inspirada no slide de capa da Superteam Brasil:

```
bg: #F5EDDA (creme/areia)
Texto principal: #1F413A (verde escuro Superteam)
Accent: #FFDC03 (dourado/amarelo)
Cards/botões sociais: borda #1F413A, hover bg rgba(31, 65, 58, 0.08)
Botão primário: bg #1F413A, texto #F5EDDA
Ícone de sucesso: bg #1F413A
```

---

## Espaçamento e Layout

- Max-width container: `1152px` (max-w-6xl)
- Padding lateral: `24px` (px-6)
- Gap entre seções: `112px` (py-28)
- Gap entre cards: `24px` (gap-6)
- Border-radius cards: `16px` (rounded-2xl)
- Border-radius botões: `8px` (rounded-lg)

---

## Animações

- Permitidas: fade-in simples, slide-up sutil (16px, 0.4s)
- Proibidas: bounce, pulse colorido, glow, gradientes animados

---

## Ícones

- Biblioteca: Lucide React
- Tamanho padrão: 20px (w-5 h-5)
- Cor: herda do texto pai (branco ou cinza)
- Accent colors (green, purple, blue, lime) permitidos para ícones temáticos

---

## Resumo em uma frase

> Fundo navy escuro, texto branco, botões verde Solana, cards dark surface, accents coloridos (purple, blue, lime), zero gradientes — estilo Solana Foundation.
