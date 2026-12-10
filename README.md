# Lógica — app de treino (PWA)

App em React que roda no iPhone como se fosse nativo (Safari > Compartilhar > Adicionar à Tela de Início) e funciona offline.

## O que tem
- **4 módulos, 5 níveis cada** (100 pontos liberam o próximo nível; acerto +4, erro −1). Dentro do nível a dificuldade sobe sozinha conforme os pontos.
  - Cálculo Rápido: soma/subtração → multiplicação/divisão → 1º grau → 2º grau → integrais
  - Matemática do Dia a Dia: porcentagem → descontos → compra e venda → juros → investimentos/parcelado
  - Trigonometria: valores notáveis → graus/radianos → círculo → triângulo retângulo → lei dos cossenos
  - Lógica e Memória: sequências → padrões → memória de sequência → Stroop → operador misterioso
- **Tempo escolhido por você**: 30s, 1, 2, 3, 5, 10 min ou Livre (10 questões sem relógio). Escolhe antes de cada treino; o padrão fica em Ajustes.
- **Treino do dia**: mistura os 4 módulos no seu nível; as questões são as mesmas o dia todo (seed da data).
- Questões geradas no aparelho (infinitas), resultado com recorde, gráfico da semana, revisão de erros (refazer remove da lista).
- Temas Claro / Escuro (preto OLED) / Automático, vibração leve (iOS 18+) e sons opcionais.
- Progresso salvo no aparelho e, se você entrar com e-mail e senha (Ajustes > Conta e sincronização), sincronizado entre aparelhos pelo Supabase (projeto `logica`, região São Paulo, plano grátis). O app continua funcionando offline e sincroniza quando volta a internet.

## Sincronização (Supabase)
- Tabela `public.progress` (uma linha por usuário, JSON do progresso) protegida por RLS: cada conta só lê e grava a própria linha.
- Ao juntar dois aparelhos nada se perde: vale o maior nível/pontos, o histórico é somado e a sequência de dias é recalculada.
- Tema, som e duração são de cada aparelho (não sincronizam).
- Plano grátis: o projeto pausa após ~7 dias sem uso. Se pausar, reative em supabase.com/dashboard (o progresso local não se perde).
- Depois de publicar o app, coloque o link em Supabase > Authentication > URL Configuration > Site URL, para o link de confirmação de e-mail voltar para o app.

## Pastas
- `dist/` → app pronto (é isso que vai para a internet)
- `src/` → código-fonte (`src/gen/` = geradores de questões)

## Colocar no iPhone (sem instalar nada no PC)
1. Abra https://app.netlify.com/drop no computador e entre com uma conta grátis.
2. Arraste a pasta `dist` para a página. Em segundos sai um link `https://algo.netlify.app`.
3. No iPhone, abra esse link no **Safari** → botão Compartilhar → **Adicionar à Tela de Início**.
4. Abra pelo ícone. Depois da primeira abertura funciona offline.

Para atualizar: gere um novo `dist` e arraste de novo no mesmo site (Netlify > Deploys).

## Mexer no código (precisa do Node.js)
```
npm install
npm run dev      # abre em http://localhost:5173 (e na rede local, para testar no iPhone no mesmo Wi-Fi)
npm run build    # gera a pasta dist
```
