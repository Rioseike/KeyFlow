function pontosDoBpm(bpmAtual, bpmCandidata){
    let diferenca = bpmCandidata - bpmAtual;

    //Se BPM diminui
    if(diferenca < 0){
        return -6;   
    }

    //Se sobe bem pouco 
    if(diferenca <= 2){
        return 4;     
    }

    //Se sobe pouco 
    if(diferenca <= 4){
        return 3;
    }
    
    //Se sobe médio 
    if(diferenca <= 8){
        return 0;     
    }

    //Se sobe muito 
    return -6;        
}


//Calcula a Nota do Tom + do BPM para uma nota final
function calcularNota(atual, candidata) {
    let notaTom = pontosDoTom(atual.camelot, candidata.camelot);
    let notaBpm = pontosDoBpm(atual.bpm, candidata.bpm);

    return notaTom + notaBpm;
}


function montarSetlist(musicas){
    //se não tiver musicas
    if(musicas.length === 0){
        return[];
    }

    let restantes = musicas.slice();
    let setlist = [];

    //Pega a musica com menor BPM
    let indiceMenor = 0;
    for(let i = 1; i < restantes.length; i++){
        if (restantes[i].bpm < restantes[indiceMenor].bpm) {
            indiceMenor = i;
        }
    }

    let atual = restantes[indiceMenor];
    restantes.splice(indiceMenor, 1); //tira da lista de restantes
    //coloca no set
    setlist.push(atual); 

    while(restantes.length > 0){
        let indiceMelhor = 0;
        let melhorNota = calcularNota(atual, restantes[0]);

        for(let i = 1; i < restantes.length; i++){
            let nota = calcularNota(atual, restantes[i]);

            if(nota > melhorNota){
                melhorNota = nota;
                indiceMelhor = i;
            }
        }

        atual = restantes[indiceMelhor];
        restantes.splice(indiceMelhor, 1);
        setlist.push(atual);
    }

    return setlist;
}

function testarSetlist() {
    let musicasDeTeste = [
        { nome: "Música A", camelot: "10A", bpm: 114 },
        { nome: "Música B", camelot: "10A", bpm: 118 },
        { nome: "Música C", camelot: "8B",  bpm: 105 },
        { nome: "Música D", camelot: "9B",  bpm: 108 },
        { nome: "Música E", camelot: "9A",  bpm: 111 }
    ];

    let resultado = montarSetlist(musicasDeTeste);

    for (let i = 0; i < resultado.length; i++) {
        console.log(i + 1, resultado[i].nome, resultado[i].camelot, resultado[i].bpm);
    }
}

let limitesDasFaixas = [102, 110, 114, 118, 121, 124, 127, 130, 135];

//Implementaçaõ por Bucketsort
function descobrirFaixa(bpm) {
    for (let i = 0; i < limitesDasFaixas.length; i++) {
        if (bpm <= limitesDasFaixas[i]) {
            return i;
        }
    }
     return limitesDasFaixas.length;
}

//separa as musicas por faixa de BPM
function separarEmFaixas(musicas) {
    
    let faixas = [];
    for (let i = 0; i <= limitesDasFaixas.length; i++) {
        faixas.push([]);
    }

    for (let i = 0; i < musicas.length; i++) {
        let andar = descobrirFaixa(musicas[i].bpm);
        faixas[andar].push(musicas[i]);
    }

    return faixas;
}

//Monta o set de acordo com a faixa de BPM
function montarSetlistPorFaixas(musicas) {
    let faixas = separarEmFaixas(musicas);
    let setlist = [];

    for (let andar = 0; andar < faixas.length; andar++) {
       
        let pedaco = montarSetlist(faixas[andar]);

        for (let i = 0; i < pedaco.length; i++) {
            setlist.push(pedaco[i]);
        }
    }

    return setlist;
}

//Gerar arquivo m3u
function gerarTextoM3u(setlist){
    let texto = '#EXTM3U\n';
    
    for(let i=0; i < setlist.length; i++){
        let musica = setlist[i];

        texto = texto + "#EXTINF:-1," + musica.nome + "\n";
        texto = texto + musica.caminho + "\n";
    }

    return texto;
}