# KeyFlow

🔗 **Use online:** https://rioseike.github.io/KeyFlow/code/

**Organizador de setlist para DJs, por tom (Roda Camelot) e BPM.**
 
O KeyFlow lê a biblioteca do Virtual DJ, deixa você escolher uma pasta de músicas e monta automaticamente um setlist em que o BPM sobe aos poucos e as transições combinam harmonicamente. No final, ele gera uma playlist `.m3u` que abre direto no Software DJ, já na ordem certa.
 

<img width="1037" height="936" alt="image" src="https://github.com/user-attachments/assets/225ba1c8-a69d-4aa4-be73-5a8abb69d7c0" />


 
---
 
##  Por que eu fiz
 
Eu toco como DJ e sempre montava meus sets "no feeling", na hora. Eu sabia que mixar músicas em tons compatíveis deixa a transição muito mais bonita, mas fazer isso na mão ou fazer a combinação na hora, com 100 músicas, é inviável.
 
O KeyFlow resolve isso: em 1 clique ele monta um rascunho do setlist com a curva de energia certa (começa calmo e termina no auge), e eu só dou o toque final.
 
---

## Como foi feito

Este foi meu primeiro projeto de front-end. Eu o desenvolvi com o Claude (IA da Anthropic) como tutor: ele explicava cada conceito e propunha o código em partes pequenas, e eu digitava, testava, depurava os erros e decidia os ajustes, como as regras de filtragem e a calibração das faixas de BPM. Só avançava para a próxima parte depois de entender a anterior.

Com o projeto aprendi HTML, CSS e JavaScript do zero, e apliquei na prática as estruturas de dados que estudei na faculdade: árvore, tabela hash, bucket e algoritmo guloso.
 
##  Funcionalidades
 
-  Lê o arquivo `database.xml` do Virtual DJ (com o tom e o BPM que ele já analisou)
-  Lista as pastas da biblioteca, com a quantidade de músicas de cada uma
-  Converte o tom de cada música para o código da **Roda Camelot** (ex.: `C#m` → `12A`)
-  Ignora músicas sem tom ou sem BPM analisado
-  Monta o setlist automaticamente, priorizando BPM subindo aos poucos e tons compatíveis
-  Baixa o setlist como playlist `.m3u`, que abre no Virtual DJ, Rekordbox, Mixxx, VLC...
-  Tudo roda no navegador: **nenhuma música ou arquivo sai do seu computador**
 
---
 
##  Como usar
 
1. No Virtual DJ, analise a pasta de músicas que você quer organizar (para ele calcular tom e BPM).
2. Abra o `index.html` no Google Chrome.
3. Clique em **Escolher arquivo** e selecione o `database.xml` (fica em `Documentos\VirtualDJ`).
4. Escolha a pasta no menu.
5. Clique em **Montar setlist** e confira a ordem na tabela.
6. Clique em **Baixar playlist (.m3u)**.
7. Arraste o arquivo `.m3u` para dentro do Virtual DJ. Pronto: o setlist aparece como uma playlist. 🎉
 
> O KeyFlow **não altera** o `database.xml` nem as músicas. Ele só lê.
 
---
 
##  Como funciona por dentro
 
```
database.xml (Virtual DJ)
   ↓  FileReader + DOMParser         → lê o arquivo e monta a árvore XML
1.500+ músicas
   ↓  tabela hash de pastas           → conta e filtra as músicas por pasta
músicas da pasta escolhida
   ↓  tabela hash Camelot             → converte o tom para o código Camelot
   ↓  faixas de BPM (bucket)          → separa as músicas em "andares" de energia
   ↓  algoritmo guloso                → em cada andar, escolhe a melhor próxima música
setlist ordenado
   ↓  Blob + download
playlist .m3u → Virtual DJ
```
 
### A Roda Camelot
 
Os 24 tons musicais ficam organizados num relógio de 1 a 12, com duas letras: **A** (tons menores) e **B** (tons maiores). Duas músicas combinam quando:
 
| Regra | Exemplo |
|---|---|
| Mesmo código | `5A → 5A` |
| Vizinho no relógio | `5A → 6A` ou `5A → 4A` |
| Mesmo número, outra letra | `5A → 5B` |
 
O relógio "dá a volta": `12A` é vizinho de `1A`. No código, isso é resolvido com o operador de resto: `(candidata - atual + 12) % 12`.
 
### A nota de cada transição (Algoritmo Guloso)
 
Para escolher a próxima música, cada candidata recebe uma nota = **pontos do tom + pontos do BPM**:
 
| Tom | Pontos | | BPM | Pontos |
|---|---|---|---|---|
| Vizinho +1 (sobe energia) | +3 | | Sobe de 0 a 2 | +4 |
| Mesmo código | +3 | | Sobe de 3 a 4 | +3 |
| Troca a letra | +2 | | Sobe de 5 a 8 | 0 |
| Vizinho −1 (acalma) | +1 | | Sobe mais de 8 | −6 |
| Não combina | −5 | | Desce | −6 |
 
A candidata com a maior nota vira a próxima música.
 
---
 
## Estruturas de dados e algoritmos
 
| Onde | O quê | Por quê |
|---|---|---|
| Leitura do XML | **Árvore** (DOM) | O `DOMParser` transforma o texto em uma árvore, que dá para percorrer por etiqueta (`Song`, `Scan`) |
| Menu de pastas | **Tabela hash** (objeto JS) | Contar as músicas de cada pasta em O(1) por música, em vez de procurar a pasta numa lista |
| Conversão de tom | **Tabela hash** | `tabelaCamelot["C#m"]` → `"12A"` direto, em vez de 24 `if`s |
| Faixas de BPM | **Bucket** (ideia do Bucket Sort) | Cada música vai para o "andar" de BPM dela; o set é montado andar por andar, de baixo pra cima |
| Ordem do setlist | **Algoritmo guloso** | A cada passo escolhe a melhor transição do momento. Complexidade O(n²), instantâneo para centenas de músicas |
  
---
 
##  Estrutura do projeto
 
```
KeyFlow/
├── index.html    → a estrutura da página
├── style.css     → o visual (laranja + cinza escuro)
├── camelot.js    → tabela Camelot, conversão de tom e pontos do tom
├── setlist.js    → pontos do BPM, faixas, algoritmo guloso e geração do .m3u
└── app.js        → leitura do database.xml, menu de pastas, tabela e botões
```
 
##  Tecnologias
 
- HTML, CSS e JavaScript puro (sem frameworks)
- APIs do navegador: `FileReader`, `DOMParser`, `Blob`
- Fonte do título: [Google Fonts](https://fonts.google.com)
 
---
 
##  Limitações
 
- Por enquanto, só lê a biblioteca do **Virtual DJ**.
- O KeyFlow não analisa as músicas sozinho: ele usa o tom e o BPM que o Virtual DJ calculou. Se o Virtual DJ errar o tom de uma música, a sugestão também erra.
- O app só conhece tom e BPM, não a "energia" de cada música. Uma balada e um hit de pista com o mesmo BPM são iguais para ele. Por isso o setlist é um **rascunho**: a palavra final é do DJ.
 
##  Próximos passos
 
- [ ] Marcar em vermelho as transições que não combinam
- [ ] Tirar músicas do setlist antes de montar
- [ ] Botão para recarregar o `database.xml` sem escolher o arquivo de novo
- [ ] Ler a biblioteca do **Rekordbox** (XML exportado)
 
---
 
Feito por **DJ Eike Rios** · [github.com/Rioseike](https://github.com/Rioseike)
 
