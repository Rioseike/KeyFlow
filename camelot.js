//Primeiro convertemos o tom para o código camelot
let tabelaCamelot = {
    // Menores (letra A) 
    "G#m": "1A",   "Abm": "1A",
    "D#m": "2A",   "Ebm": "2A",
    "A#m": "3A",   "Bbm": "3A",
    "Fm":  "4A",
    "Cm":  "5A",
    "Gm":  "6A",
    "Dm":  "7A",
    "Am":  "8A",
    "Em":  "9A",
    "Bm":  "10A",
    "F#m": "11A",  "Gbm": "11A",
    "C#m": "12A",  "Dbm": "12A",

    // Maiores (letra B) 
    "B":   "1B",
    "F#":  "2B",   "Gb":  "2B",
    "C#":  "3B",   "Db":  "3B",
    "G#":  "4B",   "Ab":  "4B",
    "D#":  "5B",   "Eb":  "5B",
    "A#":  "6B",   "Bb":  "6B",
    "F":   "7B",
    "C":   "8B",
    "G":   "9B",
    "D":   "10B",
    "A":   "11B",
    "E":   "12B"
};


function converterParaCamelot(tom){
    let codigo = tabelaCamelot[tom];

    if(codigo === undefined){
        return null;
    }

    return codigo;
}

function separarCamelot(codigo) {
    // A letra é sempre o ÚLTIMO caractere
    let letra = codigo.substring(codigo.length - 1);

    // O número é tudo ANTES da letra
    let textoDoNumero = codigo.substring(0, codigo.length - 1);
    let numero = parseInt(textoDoNumero);

    return { numero: numero, letra: letra };
}

//Pontuação entre 2 músicas pelo TOM
function pontosDoTom(camelotAtual, camelotCandidata){
    let atual = separarCamelot(camelotAtual);
    let candidata = separarCamelot(camelotCandidata);

    let passos = (candidata.numero - atual.numero + 12) % 12;

    let mesmaLetra = (atual.letra === candidata.letra);

     if (passos === 0 && mesmaLetra) {
        return 3;
    }

    // Vizinho +1, sobe energia (ex.: 5A → 6A)
    if (passos === 1 && mesmaLetra) {
        return 3;
    }

    // Troca a letra (ex.: 5A → 5B)
    if (passos === 0 && !mesmaLetra) {
        return 2;
    }

    // Vizinho -1, acalma (ex.: 5A → 4A)
    if (passos === 11 && mesmaLetra) {
        return 1;
    }

    // Qualquer outra coisa: não combina
    return -5;
}
