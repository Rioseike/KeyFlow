function pontosDoBpm(bpmAtual, bpmCandidata){
    let diferenca = bpmCandidata - bpmAtual;

    //Se BPM diminui
    if(diferenca < 0){
        return -3;
    }

    //Se sobe pouco BPM
    if(diferenca <= 4){
        return 3;
    }
    
    //Se sobe médio BPM
    if(diferenca <= 8){
        return 1;
    }

    //Se sobe muito BPM 
    return -2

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