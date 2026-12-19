let botaoArquivo = document.getElementById("arquivo");
        let mensagem = document.getElementById("mensagem");
        let menuPastas = document.getElementById("pasta");

        //Guarda o ultimo set para ser baixado
        let setlistAtual = [];
        let botaoBaixar = document.getElementById("botaoBaixar");

        //Guarda todas as musicas do arquivo
        let todasAsMusicas = [];

        let musicasDaPastaAtual = [];

        let botaoSetlist = document.getElementById("botaoSetlist");

        //Nomeador 
        function separarPastaENome(caminho){
            //Acha a posição da ultima "\" do caminho
            let posicaoDaBarra = caminho.lastIndexOf("\\")

            //Seleciona a pasta
            let pasta = caminho.substring(0, posicaoDaBarra);

            //Seleciona o nome da musica
            let nome = caminho.substring(posicaoDaBarra + 1);
        
            return { pasta: pasta, nome: nome};
        }

        function montarMenuDePastas(){
            let contagem = {};                                

            for(let i=0; i < todasAsMusicas.length; i++){
                let caminho = todasAsMusicas[i].getAttribute("FilePath");
                let pasta = separarPastaENome(caminho).pasta;

                if(contagem[pasta] === undefined){
                    contagem[pasta] = 1;
                } else {
                    contagem[pasta] = contagem[pasta] + 1;      
                }
            }

            //Pega apenas os nomes das pastas e organiza elas
            let nomesDasPastas = Object.keys(contagem);
            nomesDasPastas.sort();

            menuPastas.innerHTML = "";
            let opcaoInicial = document.createElement("option");
            opcaoInicial.value = "";
            opcaoInicial.textContent = "-- Escolha uma Pasta --";
            menuPastas.appendChild(opcaoInicial);

            //Cria as opcoes para cada pasta
            for(let i = 0; i < nomesDasPastas.length; i++){
                let pasta = nomesDasPastas[i];

                //ignora se for uma pasta pequena
                if (contagem[pasta] < 9) {
                    continue;
                }

                let opcao = document.createElement("option");
                opcao.value = pasta;
                opcao.textContent = pasta + "  (" + contagem[pasta] + " músicas)";   // ✅ 5
                menuPastas.appendChild(opcao);
            }
        }                          
        
        function criarCelula(valor){
            let celula = document.createElement("td");

            if (valor === null){
                celula.textContent = "—";
            } else {
                celula.textContent = valor;
            }

            return celula;
        }

        //Desenha na tabela qualquer lista de músicas, na ordem em que ela estiver
        function desenharTabela(lista) {
            let corpoTabela = document.getElementById("corpoTabela");
            corpoTabela.innerHTML = "";

            for (let i = 0; i < lista.length; i++) {
            let musica = lista[i];

            let linha = document.createElement("tr");
            linha.appendChild(criarCelula(i + 1));
            linha.appendChild(criarCelula(musica.nome));
            linha.appendChild(criarCelula(musica.tom));
            linha.appendChild(criarCelula(musica.camelot));
            linha.appendChild(criarCelula(musica.bpm));
            corpoTabela.appendChild(linha);
            }
        }

        function mostrarMusicasDaPasta(pastaEscolhida) {
            let quantasIgnoradas = 0;

            musicasDaPastaAtual = [];

            for (let i = 0; i < todasAsMusicas.length; i++) {
                let musica = todasAsMusicas[i];

                let caminho = musica.getAttribute("FilePath");
                let partes = separarPastaENome(caminho);

                if (partes.pasta !== pastaEscolhida) {
                continue;
                }

                let scan = musica.getElementsByTagName("Scan")[0];

                let tom = null;
                let bpm = null;

                if (scan !== undefined) {
                    tom = scan.getAttribute("Key");

                    let segundosPorBatida = scan.getAttribute("Bpm");
                    if (segundosPorBatida !== null) {
                    bpm = 60 / parseFloat(segundosPorBatida);
                    bpm = Math.round(bpm);
                    }
                }

                let camelot = converterParaCamelot(tom);

       
                if (tom === null || bpm === null || camelot === null) {
                    quantasIgnoradas = quantasIgnoradas + 1;
                    continue;
                }

       
                musicasDaPastaAtual.push({
                    nome: partes.nome,
                    caminho: caminho,
                    tom: tom,
                    camelot: camelot,
                    bpm: bpm
                });
            }

            desenharTabela(musicasDaPastaAtual);

            mensagem.textContent = musicasDaPastaAtual.length + " músicas prontas · " + quantasIgnoradas + " ignoradas (sem tom ou sem BPM)";
        }
        
        botaoArquivo.addEventListener("change", function(){
            let arquivoEscolhido = botaoArquivo.files[0];
            mensagem.textContent = "Lendo o arquivo " + arquivoEscolhido.name + "...";

            //Leitor dos arquivos
            let leitor = new FileReader();
            
            leitor.onload = function(){
                //Vai transformar todo o texto em um XML que o navegador possa entender
                let leitorXml = new DOMParser();
                let documentoXml = leitorXml.parseFromString(leitor.result, "text/xml");
                
                //Pegas as tags com "Song"
                todasAsMusicas = documentoXml.getElementsByTagName("Song");
                
                mensagem.textContent = "Arquivo lido: " + todasAsMusicas.length + " músicas. Agora escolha a pasta.";

                montarMenuDePastas();
            };

            leitor.readAsText(arquivoEscolhido);
        });


        menuPastas.addEventListener("change", function(){
            mostrarMusicasDaPasta(menuPastas.value);
        });

        botaoSetlist.addEventListener("click", function () {
    
        if (musicasDaPastaAtual.length === 0) {
            mensagem.textContent = "Escolha uma pasta primeiro.";
            return;
        }

        let setlist = montarSetlistPorFaixas(musicasDaPastaAtual);
        setlistAtual = setlist;
        desenharTabela(setlist);

        mensagem.textContent = "Setlist montado com " + setlist.length + " músicas! 🎧";
        });


        botaoBaixar.addEventListener("click", function(){
            if(setlistAtual.length === 0){
                mensagem.textContent = "Monte um Setlist primeiro!";
                return;
            }

            //cria o texto em arquivo m3u
            let texto = gerarTextoM3u(setlistAtual);

            let arquivo = new Blob([texto], {type: "audio/x-mpegurl" });

            let partesDaPasta = menuPastas.value.split("\\");
            let nomeDaPasta = partesDaPasta[partesDaPasta.length - 1];

            let link = document.createElement("a");
            link.href = URL.createObjectURL(arquivo);
            link.download = "KeyFlow - " + nomeDaPasta + ".m3u";
            link.click();

            mensagem.textContent = "Playlist baixada! Procure na sua pasta Downloads!  ";
        });