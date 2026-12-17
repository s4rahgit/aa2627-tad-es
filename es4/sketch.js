// Testo: "urban"
// Font: Roboto Bold — https://fonts.google.com/specimen/Roboto
// Font graffiti: Next Custom — https://www.dafont.com/next-custom.font
//   (Aerosoldier resta nella cartella per poter confrontare i due risultati)
// Trasformazione (consigliata): passando il mouse sopra il foglio lo sfondo
//   diventa un muro di cemento e le lettere si sciolgono in particelle; muovendo
//   il cursore sul muro, la parola torna da sinistra a destra una lettera alla
//   volta: dalla bomboletta esce fumo colorato che forma la lettera; i contorni
//   di Next Custom restano quasi intatti, con corpo a gradiente arancione,
//   bordo esterno spesso e bordi interni scuri; i buchi delle lettere hanno
//   un riempimento scuro coerente con lo stile graffiti, colamenti spessi e precisi;
//   5 secondi dopo la prima lettera il cursore diventa una spugna: passandoci
//   sopra cancella le lettere da destra a sinistra e torna il foglio iniziale
//
// Vincoli:
// - canvas grande quanto la finestra, creato con windowWidth e windowHeight e
//   ridimensionato con resizeCanvas() in windowResized(), con il contenuto
//   principale entro 800x600 pixel
// - font TTF o OTF salvato nella cartella e caricato con await loadFont()
//   dentro async function setup(), senza preload()
// - forme delle lettere modificate con textToPoints(), textToContours() o
//   textToPaths(): non basta disegnare lettere intere con text()
// - trasformazione dinamica con random() o noise(), oppure interattiva con
//   mouse o tastiera
// - particelle o altri elementi replicati molte volte con valori diversi
//   delle stesse proprietà, definiti con una classe con proprietà inizializzate
//   nel costruttore e metodi per aggiornarli e disegnarli
// - testo riconoscibile almeno ciclicamente
// - preview.png con un fotogramma rappresentativo del risultato

const testo = 'urban';
const testoGraffiti = 'URBAN';
const nomeFont = 'Roboto-Bold.ttf';
const nomeFontGraffiti = 'NextCustom.ttf';

const larghezzaContenuto = 800;
const altezzaContenuto = 600;

const coloreTavolo = '#c9c5bb';
const coloreFoglio = '#faf8f2';
const coloreBordoFoglio = '#e2ded4';
const coloreOmbra = '#8a8478';
const coloreInchiostro = '#252a30';
const coloreInternoVernice = '#ffb23a';
const coloreContornoVernice = '#c44a00';
const coloreLuceVernice = '#fff3a6';
const coloreMedioVernice = '#ff8c1a';
const coloreBassoVernice = '#e86800';
const coloreFondoBuco = '#4a1f08';
const coloreFondoBucoChiaro = '#c96a24';

const dimensioneTesto = 190;
const densitaContorni = 0.12;
const spessoreBordoFoglio = 1;
const raggioFoglio = 3;
const scartoOmbraX = 8;
const scartoOmbraY = 10;
const sfocatureOmbra = 8;

const velocitaTransizione = 0.025;
const velocitaParticellaMinima = 0.4;
const velocitaParticellaMassima = 2.6;
const attritoParticella = 0.985;
const diametroParticellaMinimo = 1.5;
const diametroParticellaMassimo = 4;
const ritardoParticellaMassimo = 45;
const scomparsaParticella = 1.4;

const tonoCemento = 146;
const variazioneTonoCemento = 18;
const numeroGranuli = 9000;
const numeroMacchie = 220;
const numeroCrepe = 24;
const lunghezzaCrepa = 90;
const passoCrepa = 6;
const scartoCrepa = 2.5;

const dimensioneTestoGraffiti = 120;
const densitaGraffiti = 0.12;
const distanzaPerLettera = 120;
const movimentoMouseMinimo = 0.5;
const sogliaScrittura = 0.9;
const sovrapposizioneLettere = 0.12;
const deformazioneMassima = 0.01;
const rotazioneMassima = 0.01;
const scartoVerticaleMassimo = 1;
const scartoVerticeMassimo = 0;
const velocitaFormazioneFumo = 0.025;
const numeroParticelleFumo = 120;
const ritardoFumoMassimo = 0.35;
const scartoFumo = 14;
const diametroFumoMassimo = 6;
const opacitaFumo = 160;
const fattoreBordoLettereChiuse = 0.7;
const frazioneAreaBucoGrande = 0.02;
const frazioneAreaBucoPiccolo = 0.005;
const numeroPuntiBucoPiccolo = 8;
const numeroSpruzziPerLettera = 35;
const raggioSpruzzo = 16;
const diametroSpruzzoMassimo = 2.2;
const opacitaSpruzzoMassima = 90;
const scartoAlone = 2;
const opacitaAlone = 70;
const spessoreContornoEsterno = 14;
const spessoreContornoDettaglio = 4;
const spessoreContornoVuotoLettereChiuse = 8;
// il triangolino in alto della A ha pochissimi punti
const numeroPuntiTriangolinoA = 4;
// i buchetti di R e B sono molto più grandi delle stelline
const frazioneAreaBucoPrincipale = 0.2;
const spessoreContornoColamento = 2;
const numeroColamentiPerLettera = 2;
const lunghezzaColamentoMinima = 20;
const lunghezzaColamentoMassima = 85;
const spessoreColamentoMinimo = 4;
const spessoreColamentoMassimo = 9;
const scartoColamento = 1.5;
const opacitaColamentoMassima = 230;
const ritardoSpugnaMs = 5000;
const margineCancellazione = 25;
const velocitaCancellazione = 0.04;
const cursoreBomboletta = "url('bomboletta.svg') 25 4, crosshair";
const cursoreSpugna = "url('spugna.svg') 16 16, crosshair";

let tela;
let font;
let fontGraffiti;
let contorni;
let particelle = [];
let lettereGraffiti = [];
let graficaCemento;
let muroAttivo = false;
let progressoCemento = 0;
let frameAttivazione = 0;
let distanzaAccumulata = 0;
let lettereScritte = 0;
let lettereCancellate = 0;
let tempoPrimaLettera = null;
let spugnaAttiva = false;
let attesaUscitaMouse = false;
let ultimoMouseX = null;
let ultimoMouseY = null;

class Particella {
  constructor(punto) {
    this.ancora = createVector(punto.x, punto.y);
    this.pos = createVector(punto.x, punto.y);
    this.vel = p5.Vector.random2D().mult(
      random(velocitaParticellaMinima, velocitaParticellaMassima)
    );
    this.diametro = random(diametroParticellaMinimo, diametroParticellaMassimo);
    this.ritardo = floor(random(ritardoParticellaMassimo));
    this.opacita = 255;
  }

  ripristina() {
    this.pos = createVector(this.ancora.x, this.ancora.y);
    this.vel = p5.Vector.random2D().mult(
      random(velocitaParticellaMinima, velocitaParticellaMassima)
    );
    this.ritardo = floor(random(ritardoParticellaMassimo));
    this.opacita = 255;
  }

  update() {
    let tempo = frameCount - frameAttivazione - this.ritardo;
    if (tempo <= 0) {
      return;
    }
    this.pos.add(this.vel);
    this.vel.mult(attritoParticella);
    this.opacita = max(0, 255 - tempo * scomparsaParticella);
  }

  display() {
    let colore = color(coloreInchiostro);
    colore.setAlpha(this.opacita);
    fill(colore);
    circle(this.pos.x, this.pos.y, this.diametro);
  }
}

class LetteraGraffiti {
  constructor(carattere) {
    let contorniLettera = fontGraffiti.textToContours(carattere, 0, 0, {
      sampleFactor: densitaGraffiti
    });

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let contorno of contorniLettera) {
      for (let punto of contorno) {
        minX = min(minX, punto.x);
        maxX = max(maxX, punto.x);
        minY = min(minY, punto.y);
        maxY = max(maxY, punto.y);
      }
    }

    this.minY = minY;
    this.maxY = maxY;

    let centroX = (minX + maxX) / 2;
    let centroY = (minY + maxY) / 2;
    this.contorni = contorniLettera.map((contorno) => {
      let punti = contorno.map((punto) => ({
        x: punto.x - centroX + random(-scartoVerticeMassimo, scartoVerticeMassimo),
        y: punto.y - centroY + random(-scartoVerticeMassimo, scartoVerticeMassimo)
      }));
      let area = 0;
      for (let i = 0; i < punti.length; i++) {
        let a = punti[i];
        let b = punti[(i + 1) % punti.length];
        area += a.x * b.y - b.x * a.y;
      }
      return { punti, area: area / 2 };
    });

    this.fattoreScalaX = random(1 - deformazioneMassima, 1 + deformazioneMassima);
    this.fattoreScalaY = random(1 - deformazioneMassima, 1 + deformazioneMassima);
    this.rotazione = random(-rotazioneMassima, rotazioneMassima);
    this.scartoY = random(-scartoVerticaleMassimo, scartoVerticaleMassimo);
    this.larghezzaDisegnata = (maxX - minX) * this.fattoreScalaX;
    this.altezzaDisegnata = (maxY - minY) * this.fattoreScalaY;
    this.carattere = carattere;
    this.letteraChiusa = ['R', 'B', 'A'].includes(carattere);
    this.spessoreBordo = this.letteraChiusa
      ? spessoreContornoEsterno * fattoreBordoLettereChiuse
      : spessoreContornoEsterno;
    this.x = 0;
    this.opacita = 0;
    this.inEmissione = false;
    this.inCancellazione = false;
    this.avanzamentoFumo = 0;
    this.fumo = [];

    let areaMassima = 0;
    let segnoEsterno = 1;
    for (let contorno of this.contorni) {
      if (abs(contorno.area) > areaMassima) {
        areaMassima = abs(contorno.area);
        segnoEsterno = contorno.area > 0 ? 1 : -1;
      }
    }

    this.puntiPieni = this.contorni
      .filter((contorno) =>
        contorno.area > 0 ? segnoEsterno === 1 : segnoEsterno === -1
      )
      .flatMap((contorno) => contorno.punti);

    this.spruzzi = [];
    for (let i = 0; i < numeroSpruzziPerLettera; i++) {
      let punto = random(this.puntiPieni);
      this.spruzzi.push({
        x: punto.x + random(-raggioSpruzzo, raggioSpruzzo),
        y: punto.y + random(-raggioSpruzzo, raggioSpruzzo),
        diametro: random(0.6, diametroSpruzzoMassimo),
        opacita: random(20, opacitaSpruzzoMassima)
      });
    }

    let puntiBassi = this.puntiPieni.filter((punto) => punto.y > 0);
    if (puntiBassi.length === 0) {
      puntiBassi = this.puntiPieni;
    }
    this.colamenti = [];
    for (let i = 0; i < numeroColamentiPerLettera; i++) {
      let punto = random(puntiBassi);
      this.colamenti.push({
        x: punto.x,
        y: punto.y,
        scartoX: random(-scartoColamento, scartoColamento),
        lunghezza: random(lunghezzaColamentoMinima, lunghezzaColamentoMassima),
        spessore: random(spessoreColamentoMinimo, spessoreColamentoMassimo),
        opacita: random(90, opacitaColamentoMassima)
      });
    }
  }

  iniziaFumo(origineX, origineY) {
    this.inEmissione = true;
    this.inCancellazione = false;
    this.avanzamentoFumo = 0;
    this.opacita = 0;
    this.fumo = [];
    for (let i = 0; i < numeroParticelleFumo; i++) {
      let punto = random(this.puntiPieni);
      this.fumo.push({
        origineX,
        origineY,
        obiettivoX: punto.x,
        obiettivoY: punto.y,
        x: origineX,
        y: origineY,
        t: 0,
        diametro: random(1.5, diametroFumoMassimo),
        ritardo: random(0, ritardoFumoMassimo),
        seme: random(TWO_PI),
        colore: color(
          random() < 0.5 ? coloreContornoVernice : coloreInternoVernice
        )
      });
    }
  }

  contienePunto(x, y) {
    let metaLarghezza = this.larghezzaDisegnata / 2 + margineCancellazione;
    let metaAltezza = this.altezzaDisegnata / 2 + margineCancellazione;
    return (
      abs(x - this.x) <= metaLarghezza &&
      abs(y - this.scartoY) <= metaAltezza
    );
  }

  iniziaCancellazione() {
    this.inEmissione = false;
    this.inCancellazione = true;
  }

  aggiorna() {
    if (this.inCancellazione) {
      this.opacita = max(0, this.opacita - 255 * velocitaCancellazione);
      return;
    }
    if (!this.inEmissione) {
      return;
    }

    this.avanzamentoFumo = min(
      1,
      this.avanzamentoFumo + velocitaFormazioneFumo
    );
    this.opacita = 255 * this.avanzamentoFumo;

    for (let particella of this.fumo) {
      particella.t = constrain(
        (this.avanzamentoFumo - particella.ritardo) /
          (1 - particella.ritardo),
        0,
        1
      );
      let easing = 1 - pow(1 - particella.t, 3);
      let oscillazione = (1 - particella.t) * scartoFumo;
      particella.x =
        lerp(
          particella.origineX,
          this.x + particella.obiettivoX,
          easing
        ) + sin(frameCount * 0.08 + particella.seme) * oscillazione;
      particella.y =
        lerp(
          particella.origineY,
          this.scartoY + particella.obiettivoY,
          easing
        ) + cos(frameCount * 0.06 + particella.seme) * oscillazione;
    }
  }

  disegnaFumo() {
    if (!this.inEmissione) {
      return;
    }

    noStroke();
    for (let particella of this.fumo) {
      let colore = color(particella.colore);
      colore.setAlpha(opacitaFumo * (1 - particella.t));
      fill(colore);
      circle(particella.x, particella.y, particella.diametro);
    }
  }

  display() {
    if (this.opacita <= 0) {
      return;
    }
    push();
    translate(this.x, this.scartoY);
    rotate(this.rotazione);
    scale(this.fattoreScalaX, this.fattoreScalaY);
    // opacita' applicata all'intera lettera per mantenere il gradiente anche in cancellazione
    drawingContext.save();
    drawingContext.globalAlpha = this.opacita / 255;
    noStroke();
    strokeCap(ROUND);

    for (let colamento of this.colamenti) {
      let fineX = colamento.x + colamento.scartoX;
      let fineY = colamento.y + colamento.lunghezza;
      let alpha = colamento.opacita;

      let contorno = color(coloreContornoVernice);
      contorno.setAlpha(alpha);
      stroke(contorno);
      strokeWeight(colamento.spessore + spessoreContornoColamento * 2);
      line(colamento.x, colamento.y, fineX, fineY);

      let interno = color(coloreInternoVernice);
      interno.setAlpha(alpha);
      stroke(interno);
      strokeWeight(colamento.spessore);
      line(colamento.x, colamento.y, fineX, fineY);

      noStroke();
      fill(contorno);
      circle(fineX, fineY, colamento.spessore * 2.2);
      fill(interno);
      circle(fineX, fineY, colamento.spessore * 1.4);
    }

    let contorno = color(coloreContornoVernice);
    contorno.setAlpha(opacitaAlone);
    this.disegnaContorniPieni(scartoAlone, scartoAlone, contorno);

    for (let spruzzo of this.spruzzi) {
      contorno.setAlpha(spruzzo.opacita);
      fill(contorno);
      circle(spruzzo.x, spruzzo.y, spruzzo.diametro);
    }

    let inizio = color(coloreLuceVernice);
    inizio.setAlpha(255);
    let alto = color(coloreInternoVernice);
    alto.setAlpha(255);
    let medio = color(coloreMedioVernice);
    medio.setAlpha(255);
    let basso = color(coloreBassoVernice);
    basso.setAlpha(255);
    let fine = color(coloreContornoVernice);
    fine.setAlpha(255);
    let gradiente = drawingContext.createLinearGradient(
      0,
      this.minY,
      0,
      this.maxY
    );
    gradiente.addColorStop(0, inizio.toString());
    gradiente.addColorStop(0.25, alto.toString());
    gradiente.addColorStop(0.55, medio.toString());
    gradiente.addColorStop(0.8, basso.toString());
    gradiente.addColorStop(1, fine.toString());
    contorno.setAlpha(255);

    this.disegnaContorniContorno(0, 0, contorno, true);
    this.disegnaContorniPieni(0, 0, gradiente);

    this.disegnaBuchi(0, 0);
    this.disegnaContorniContorno(0, 0, contorno, false);
    drawingContext.restore();
    pop();
  }

  eBuco(contorno, areaMassima, segnoEsterno) {
    let frazione = abs(contorno.area) / areaMassima;
    if ((contorno.area > 0 ? 1 : -1) !== segnoEsterno) {
      return true;
    }
    // triangoli e piccoli buchi hanno lo stesso verso del bordo esterno
    return (
      frazione > frazioneAreaBucoGrande ||
      (contorno.punti.length <= numeroPuntiBucoPiccolo &&
        frazione > frazioneAreaBucoPiccolo)
    );
  }

  eVuotoDaEvidenziare(contorno, contornoEsterno, areaMassima) {
    if (contornoEsterno) {
      return false;
    }
    if (this.carattere === 'A') {
      let centroY = 0;
      for (let punto of contorno.punti) {
        centroY += punto.y;
      }
      centroY /= contorno.punti.length;
      return (
        contorno.punti.length <= numeroPuntiTriangolinoA && centroY < 0
      );
    }
    if (this.carattere === 'R' || this.carattere === 'B') {
      return abs(contorno.area) > areaMassima * frazioneAreaBucoPrincipale;
    }
    return false;
  }

  disegnaContorniPieni(scartoX, scartoY, coloreCorpo) {
    let areaMassima = 0;
    for (let contorno of this.contorni) {
      if (abs(contorno.area) > areaMassima) {
        areaMassima = abs(contorno.area);
      }
    }

    noStroke();

    if (typeof coloreCorpo.addColorStop === 'function') {
      fill(255);
      drawingContext.fillStyle = coloreCorpo;
    } else {
      fill(coloreCorpo);
    }

    // disegna solo il corpo esterno: i buchi vengono riempiti a parte
    for (let contorno of this.contorni) {
      if (abs(contorno.area) <= areaMassima * 0.8) {
        continue;
      }

      beginShape();
      for (let punto of contorno.punti) {
        vertex(punto.x + scartoX, punto.y + scartoY);
      }
      endShape(CLOSE);
    }
  }

  disegnaBuchi(scartoX, scartoY) {
    let areaMassima = 0;
    let segnoEsterno = 1;
    for (let contorno of this.contorni) {
      if (abs(contorno.area) > areaMassima) {
        areaMassima = abs(contorno.area);
        segnoEsterno = contorno.area > 0 ? 1 : -1;
      }
    }

    for (let contorno of this.contorni) {
      if (!this.eBuco(contorno, areaMassima, segnoEsterno)) {
        continue;
      }

      let minY = Infinity;
      let maxY = -Infinity;
      for (let punto of contorno.punti) {
        minY = min(minY, punto.y);
        maxY = max(maxY, punto.y);
      }

      // riempimento scuro con gradiente, nello stile della vernice
      let inizio = color(coloreFondoBucoChiaro);
      inizio.setAlpha(255);
      let medio = lerpColor(
        color(coloreFondoBucoChiaro),
        color(coloreFondoBuco),
        0.6
      );
      medio.setAlpha(255);
      let fine = color(coloreFondoBuco);
      fine.setAlpha(255);
      let gradiente = drawingContext.createLinearGradient(0, minY, 0, maxY);
      gradiente.addColorStop(0, inizio.toString());
      gradiente.addColorStop(0.6, medio.toString());
      gradiente.addColorStop(1, fine.toString());

      noStroke();
      fill(255);
      drawingContext.fillStyle = gradiente;
      beginShape();
      for (let punto of contorno.punti) {
        vertex(punto.x + scartoX, punto.y + scartoY);
      }
      endShape(CLOSE);
    }
  }

  disegnaContorniContorno(scartoX, scartoY, colore, soloEsterni) {
    let areaMassima = 0;
    for (let contorno of this.contorni) {
      areaMassima = max(areaMassima, abs(contorno.area));
    }

    noFill();
    stroke(colore);
    for (let contorno of this.contorni) {
      let contornoEsterno = abs(contorno.area) > areaMassima * 0.8;
      if (contornoEsterno !== soloEsterni) {
        continue;
      }
      let spessore = spessoreContornoDettaglio;
      if (contornoEsterno) {
        spessore = this.spessoreBordo;
      } else if (
        this.eVuotoDaEvidenziare(contorno, contornoEsterno, areaMassima)
      ) {
        spessore = spessoreContornoVuotoLettereChiuse;
      }
      strokeWeight(spessore);
      beginShape();
      for (let punto of contorno.punti) {
        vertex(punto.x + scartoX, punto.y + scartoY);
      }
      endShape(CLOSE);
    }
  }
}

async function setup() {
  tela = createCanvas(windowWidth, windowHeight);
  tela.parent('sketch-holder');
  tela.style('cursor', cursoreBomboletta);

  font = await loadFont(nomeFont);
  textFont(font);
  textAlign(CENTER, CENTER);
  textSize(dimensioneTesto);
  noStroke();

  contorni = font.textToContours(testo, 0, 0, {
    sampleFactor: densitaContorni
  });

  for (let contorno of contorni) {
    for (let punto of contorno) {
      particelle.push(new Particella(punto));
    }
  }

  fontGraffiti = await loadFont(nomeFontGraffiti);
  textFont(fontGraffiti);
  textSize(dimensioneTestoGraffiti);
  for (let carattere of testoGraffiti) {
    lettereGraffiti.push(new LetteraGraffiti(carattere));
  }
  impostaPosizioniLettere();

  textFont(font);
  textSize(dimensioneTesto);

  creaMuroDiCemento();
}

function impostaPosizioniLettere() {
  let passi = [];
  let larghezzaTotale = 0;
  for (let lettera of lettereGraffiti) {
    let passo = lettera.larghezzaDisegnata * (1 - sovrapposizioneLettere);
    passi.push(passo);
    larghezzaTotale += passo;
  }

  let x = -larghezzaTotale / 2;
  for (let i = 0; i < lettereGraffiti.length; i++) {
    lettereGraffiti[i].x = x + passi[i] / 2;
    x += passi[i];
  }
}

function creaMuroDiCemento() {
  graficaCemento = createGraphics(larghezzaContenuto, altezzaContenuto);
  graficaCemento.noStroke();
  graficaCemento.background(tonoCemento);

  for (let i = 0; i < numeroMacchie; i++) {
    let tono = tonoCemento + random(-variazioneTonoCemento, variazioneTonoCemento);
    graficaCemento.fill(tono, tono, tono, random(15, 55));
    graficaCemento.ellipse(
      random(larghezzaContenuto),
      random(altezzaContenuto),
      random(30, 160),
      random(20, 90)
    );
  }

  for (let i = 0; i < numeroGranuli; i++) {
    let tono = tonoCemento + random(-variazioneTonoCemento, variazioneTonoCemento);
    graficaCemento.fill(tono);
    graficaCemento.circle(
      random(larghezzaContenuto),
      random(altezzaContenuto),
      random(0.6, 2.4)
    );
  }

  graficaCemento.noFill();
  graficaCemento.stroke(tonoCemento - 30, 70);
  graficaCemento.strokeWeight(1);
  for (let i = 0; i < numeroCrepe; i++) {
    let x = random(larghezzaContenuto);
    let y = random(altezzaContenuto);
    graficaCemento.beginShape();
    for (let passo = 0; passo < lunghezzaCrepa / passoCrepa; passo++) {
      graficaCemento.vertex(x, y);
      x += random(-scartoCrepa, scartoCrepa) + passoCrepa * 0.3;
      y += random(-scartoCrepa, scartoCrepa) + passoCrepa * 0.8;
    }
    graficaCemento.endShape();
  }
}

function mouseSopraFoglio() {
  let x = mouseX - width / 2;
  let y = mouseY - height / 2;
  return abs(x) < larghezzaContenuto / 2 && abs(y) < altezzaContenuto / 2;
}

function draw() {
  background(coloreTavolo);
  translate(width / 2, height / 2);

  if (attesaUscitaMouse && !mouseSopraFoglio()) {
    attesaUscitaMouse = false;
  }

  if (!muroAttivo && !attesaUscitaMouse && mouseSopraFoglio()) {
    muroAttivo = true;
    frameAttivazione = frameCount;
    for (let particella of particelle) {
      particella.ripristina();
    }
  }

  progressoCemento = lerp(
    progressoCemento,
    muroAttivo ? 1 : 0,
    velocitaTransizione
  );

  disegnaFoglio();

  if (progressoCemento > 0) {
    drawingContext.globalAlpha = progressoCemento;
    image(
      graficaCemento,
      -larghezzaContenuto / 2,
      -altezzaContenuto / 2
    );
    drawingContext.globalAlpha = 1;
  }

  aggiornaSpugna();
  aggiornaScrittura();
  aggiornaCancellazione();
  disegnaParola();
  disegnaGraffiti();
  controllaFineCancellazione();
}

function aggiornaScrittura() {
  if (spugnaAttiva) {
    ultimoMouseX = null;
    ultimoMouseY = null;
    return;
  }

  if (!muroAttivo || progressoCemento < sogliaScrittura) {
    ultimoMouseX = null;
    ultimoMouseY = null;
    return;
  }

  if (!mouseSopraFoglio()) {
    ultimoMouseX = null;
    ultimoMouseY = null;
    return;
  }

  if (ultimoMouseX !== null) {
    let distanza = dist(mouseX, mouseY, ultimoMouseX, ultimoMouseY);
    if (distanza > movimentoMouseMinimo) {
      distanzaAccumulata += distanza;
      while (
        distanzaAccumulata >= distanzaPerLettera &&
        lettereScritte < lettereGraffiti.length
      ) {
        distanzaAccumulata -= distanzaPerLettera;
        lettereGraffiti[lettereScritte].iniziaFumo(
          mouseX - width / 2,
          mouseY - height / 2
        );
        if (lettereScritte === 0) {
          tempoPrimaLettera = millis();
        }
        lettereScritte++;
      }
    }
  }

  ultimoMouseX = mouseX;
  ultimoMouseY = mouseY;
}

function aggiornaSpugna() {
  if (
    tempoPrimaLettera !== null &&
    !spugnaAttiva &&
    millis() - tempoPrimaLettera >= ritardoSpugnaMs
  ) {
    spugnaAttiva = true;
    tela.style('cursor', cursoreSpugna);
  }
}

function aggiornaCancellazione() {
  if (!spugnaAttiva || !mouseSopraFoglio() || lettereScritte === 0) {
    return;
  }
  if (lettereCancellate >= lettereScritte) {
    return;
  }

  let indice = lettereScritte - 1 - lettereCancellate;
  let lettera = lettereGraffiti[indice];
  if (lettera.contienePunto(mouseX - width / 2, mouseY - height / 2)) {
    lettera.iniziaCancellazione();
    lettereCancellate++;
  }
}

function controllaFineCancellazione() {
  if (
    !spugnaAttiva ||
    lettereScritte === 0 ||
    lettereCancellate < lettereScritte
  ) {
    return;
  }
  for (let i = 0; i < lettereScritte; i++) {
    if (lettereGraffiti[i].opacita > 0) {
      return;
    }
  }
  ripristinaStatoIniziale();
}

function ripristinaStatoIniziale() {
  muroAttivo = false;
  attesaUscitaMouse = true;
  spugnaAttiva = false;
  tempoPrimaLettera = null;
  lettereScritte = 0;
  lettereCancellate = 0;
  distanzaAccumulata = 0;
  ultimoMouseX = null;
  ultimoMouseY = null;
  tela.style('cursor', cursoreBomboletta);
}

function disegnaGraffiti() {
  for (let i = 0; i < lettereScritte; i++) {
    lettereGraffiti[i].aggiorna();
    lettereGraffiti[i].disegnaFumo();
    lettereGraffiti[i].display();
  }
}

function disegnaFoglio() {
  rectMode(CENTER);

  for (let livello = sfocatureOmbra; livello > 0; livello--) {
    let avanzamento = livello / sfocatureOmbra;
    fill(coloreOmbra);
    drawingContext.globalAlpha = 0.035 * (1 - avanzamento);
    rect(
      scartoOmbraX * avanzamento,
      scartoOmbraY * avanzamento,
      larghezzaContenuto,
      altezzaContenuto,
      raggioFoglio
    );
  }
  drawingContext.globalAlpha = 1;

  fill(coloreFoglio);
  stroke(coloreBordoFoglio);
  strokeWeight(spessoreBordoFoglio);
  rect(0, 0, larghezzaContenuto, altezzaContenuto, raggioFoglio);

  noStroke();
}

function disegnaParola() {
  let alpha = 255 * (1 - progressoCemento);
  let colore = color(0);
  colore.setAlpha(alpha);

  // un solo tracciato per tutta la parola, riempito in nero pieno
  drawingContext.save();
  drawingContext.fillStyle = colore.toString();
  drawingContext.beginPath();
  for (let contorno of contorni) {
    if (contorno.length === 0) {
      continue;
    }
    drawingContext.moveTo(contorno[0].x, contorno[0].y);
    for (let i = 1; i < contorno.length; i++) {
      drawingContext.lineTo(contorno[i].x, contorno[i].y);
    }
    drawingContext.closePath();
  }
  drawingContext.fill('nonzero');
  drawingContext.restore();

  if (muroAttivo) {
    for (let particella of particelle) {
      particella.update();
      particella.display();
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
