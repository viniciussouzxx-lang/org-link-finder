## Diagnóstico atual

O sistema hoje mistura estilos diferentes por página:
- **Home** usa cards limpos com ícones coloridos suaves (azul, laranja, roxo, verde) — bom ponto de partida.
- **Calendário** usa cores e tamanhos hardcoded (`#185FA5`, `#FCEBEB`, fontes 10–13px) sem tokens.
- **Pesquisa / Cursos / Admin / Dashboard** seguem cada um a sua densidade e hierarquia.
- Sem sistema tipográfico claro (alguns lugares usam 12px, outros 14/15/22px sem ritmo).
- Header da Home, header da Pesquisa e header do Calendário têm aparências distintas.

## Plano de melhorias visuais

### 1. Sistema de design unificado (base)
- Consolidar tokens em `src/index.css` e `tailwind.config.ts`:
  - Paleta semântica: `--brand-blue`, `--brand-orange`, `--surface`, `--surface-muted`, `--accent-success`, `--accent-warning`, `--accent-danger` (todos em HSL).
  - Escala tipográfica de 6 níveis (display, h1, h2, body, small, caption) com line-heights consistentes.
  - Escala de espaçamento e raios padronizada (`radius-sm/md/lg/xl`).
- Remover cores hardcoded (`#185FA5`, `#FCEBEB`, etc.) das páginas e substituir por tokens.

### 2. Tipografia
- Adotar par tipográfico mais distinto que Inter padrão. Sugestões fortes para um sistema institucional/educacional:
  - **Sora (display) + Manrope (corpo)** — moderno, técnico
  - **Outfit + Figtree** — amigável, institucional
  - **Space Grotesk + DM Sans** — mais editorial/tech
- Aplicar hierarquia clara: títulos de página 24–28px, títulos de seção 16–18px, corpo 14px, caption 12px.

### 3. Header global consistente
- Criar `AppHeader` único usado por todas as páginas internas (calendário, pesquisa, mapa, cursos, dashboard, admin):
  - Logo + nome à esquerda
  - Título da página centralizado
  - Avatar/nome + botão "Sair" à direita (corrige inconsistência da Home onde faltava logout)
  - Breadcrumb / "Voltar ao início" padronizado

### 4. Página do calendário (refinamento)
- Migrar estilos inline para classes com tokens.
- Suavizar paleta dos feriados (vermelho menos saturado) e das entradas (gradientes muito sutis em vez de fundos chapados).
- Padronizar cabeçalho do mês com mesma altura, mesmo peso, ícone discreto.
- Reduzir ruído visual: borda mais sutil, sombras quase imperceptíveis, mais respiro entre cards.

### 5. Home
- Aumentar contraste do card "Painel Administrativo" (hoje se confunde com os outros).
- Padronizar tamanho dos ícones e respiro interno.
- Mover a saudação para alinhar com o ritmo das outras páginas.

### 6. Pesquisa / Cursos / Admin
- Aplicar mesmos cards, mesmos botões (primário azul, secundário laranja), mesmos inputs com altura unificada (h-10).
- Estados hover/focus consistentes (anel `--ring` único).
- Tabelas e listas com zebra opcional e cabeçalho fixo padronizado.

### 7. Microinterações sutis
- Transições de 150–200ms em hover de cards e botões.
- Skeleton loaders padronizados em vez de spinners soltos.
- Toasts já existem (sonner) — revisar posição e duração.

## Próximos passos sugeridos

Para não fazer tudo de uma vez, recomendo essa ordem:
1. **Definir o par tipográfico e a paleta refinada** (posso te mostrar 3 direções visuais lado a lado com swatches reais).
2. **Implementar tokens + AppHeader global**.
3. **Migrar página por página** (começando pelo Calendário e Home, depois Pesquisa, Cursos, Admin, Dashboard).

Se quiser, no próximo passo eu gero **3 direções visuais renderizadas** (paleta + tipografia + layout aplicados ao Calendário ou à Home) para você escolher antes de implementar.
