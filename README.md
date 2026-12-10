# Lógica

**Treino diário de cálculo mental, trigonometria, matemática do dia a dia e lógica**, feito como PWA para rodar no iPhone como app nativo, inclusive offline.

🔗 **App:** https://weslemrs.github.io/logica/

## Destaques técnicos
- **React 19 + Vite**, sem framework de UI: CSS próprio com tema claro/escuro (preto OLED) inspirado no visual da Apple.
- **Questões geradas proceduralmente** no aparelho: cada modelo gera a resposta primeiro e monta a pergunta a partir dela, com RNG com *seed* (o desafio do dia usa a data como seed; erros são salvos como modelo + seed e reconstruídos na revisão).
- **20 níveis** em 4 módulos + modo Evolução adaptativo, com dificuldade ajustada por parâmetros conforme o desempenho.
- **PWA offline** com service worker próprio.
- **Sincronização entre aparelhos** com Supabase (Auth + Postgres com Row Level Security) e *merge* sem perda de dados entre dispositivos.
- **Deploy contínuo** no GitHub Pages via GitHub Actions.

## O que tem
- **Modo Evolução**: 17 fases em sequência (soma/subtração de 1 a 4 algarismos → vezes/dividir → 1º grau → 2º grau → integrais). 3 acertos seguidos sobem uma fase, 1 erro desce uma.
- **Sequência adaptativa** (Lógica e Memória), em modo Números ou Cores: acertou, +1 item; errou, repete o tamanho; errou de novo, −1.
- **4 módulos, 5 níveis cada**, todos liberados. Dentro do nível a dificuldade sobe sozinha conforme os pontos (acerto +4, erro −1).
  - Cálculo Rápido: soma/subtração → multiplicação/divisão → 1º grau → 2º grau → integrais
  - Matemática do Dia a Dia: porcentagem → descontos → compra e venda → juros → investimentos/parcelado
  - Trigonometria: valores notáveis → graus/radianos → círculo → triângulo retângulo → lei dos cossenos
  - Lógica e Memória: sequências → padrões → memória de sequência → Stroop → operador misterioso
- **Tempo por questão** numa barra deslizante (1 s a 2 min): acertou, o relógio renova; errou, tenta de novo enquanto houver tempo; se o tempo acaba, o treino termina. Ou **Tempo livre** (10 questões sem relógio).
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

## Estrutura
- `src/gen/` → geradores de questões (um arquivo por módulo)
- `src/screens/` → telas · `src/sync.js` → sincronização · `src/store.js` → progresso e níveis

## Instalar no iPhone
Abra https://weslemrs.github.io/logica/ no **Safari** → Compartilhar → **Adicionar à Tela de Início**.

Cada `git push` na `main` publica uma nova versão automaticamente.

## Mexer no código (precisa do Node.js)
```
npm install
npm run dev      # abre em http://localhost:5173 (e na rede local, para testar no iPhone no mesmo Wi-Fi)
npm run build    # gera a pasta dist
```
