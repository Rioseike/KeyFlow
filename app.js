let botaoArquivo = document.getElementById("arquivo");
        let mensagem = document.getElementById("mensagem");
        let menuPastas = document.getElementById("pasta");

        //Guarda todas as musicas do arquivo
        let todasAsMusicas = [];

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


        function mostrarMusicasDaPasta(pastaEscolhida){
            let quantasNaPasta = 0;
            let quantasIgnoradas = 0;

            //Cria a tabela
            let corpoTabela = document.getElementById("corpoTabela");
            corpoTabela.innerHTML = "";

            for(let i=0; i < todasAsMusicas.length; i++){
                let musica = todasAsMusicas[i];

                //Pega o caminho do arquivo de cada música
                let caminho = musica.getAttribute("FilePath");
                
                let partes = separarPastaENome(caminho);

                //Se a musica nn corresponde à pasta, pula pra próxima.
                if(partes.pasta !== pastaEscolhida){
                    continue;
                }

                //Procura a Tag "Scan" dentro da música
                let scan = musica.getElementsByTagName("Scan")[0];

                let tom = null;
                let bpm = null;

                //Só vai ler se o Scan existir
                if(scan !== undefined){
                    tom = scan.getAttribute("Key");

                    let segundosPorBatida = scan.getAttribute("Bpm");
                    if (segundosPorBatida !== null){
                        bpm = 60 / parseFloat(segundosPorBatida);
                        bpm = Math.round(bpm);
                    }
                }

                if(tom === null || bpm === null){
                    quantasIgnoradas = quantasIgnoradas + 1;
                    continue;
                }

                quantasNaPasta = quantasNaPasta + 1;

                let camelot = converterParaCamelot(tom);

                let linha = document.createElement("tr");
                linha.appendChild(criarCelula(quantasNaPasta));
                linha.appendChild(criarCelula(partes.nome));
                linha.appendChild(criarCelula(tom));
                linha.appendChild(criarCelula(camelot));
                linha.appendChild(criarCelula(bpm));
                corpoTabela.appendChild(linha);
            };
            mensagem.textContent = "Encontrei " + quantasNaPasta + " músicas nessa pasta. E " + quantasIgnoradas + " delas foram ignoradas (sem tom ou sem BPM)";
        };
        
        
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

