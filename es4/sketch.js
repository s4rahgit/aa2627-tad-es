// Testo: "urban"
// Font: Roboto Bold — https://fonts.google.com/specimen/Roboto
// Font graffiti: Next Custom — https://www.dafont.com/next-custom.font
//   (Aerosoldier resta nella cartella per poter confrontare i due risultati)
// Trasformazione (consigliata): passando il mouse sopra "urban", la parola
//   si deforma e si divide in particelle che si disperdono fino alla
//   comparsa del muro di cemento; muovendo
//   il mouse sul muro, la parola torna da sinistra a destra una lettera alla
//   volta: sfere di vernice arrivano dal cursore e si fondono nella lettera; i contorni
//   di Next Custom restano quasi intatti, con corpo a gradiente arancione,
//   bordo esterno spesso e bordi interni scuri; i buchi delle lettere hanno
//   un riempimento scuro coerente con lo stile graffiti, colamenti spessi e precisi;
//   5,5 secondi dopo la formazione dell'ultima lettera, passando il cursore
//   sulla scritta si torna in dissolvenza alla parola iniziale e al foglio bianco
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

const coloreFoglio = '#faf8f2';
const coloreInchiostro = '#252a30';
const coloreInternoVernice = '#ffb23a';
const coloreContornoVernice = '#c44a00';
const coloreLuceVernice = '#fff3a6';
const coloreMedioVernice = '#ff8c1a';
const coloreBassoVernice = '#e86800';
const coloreFondoBuco = '#4a1f08';
const coloreFondoBucoChiaro = '#c96a24';

const dimensioneTesto = 190;
const densitaContorni = 0.25;

const velocitaTransizione = 0.025;
const margineParola = 10;
const velocitaMorphBase = 0.0015;
const velocitaMorphMouse = 0.00035;
const velocitaMorphMouseMassima = 0.004;
const inizioDistacco = 0.15;
const fasciaDistacco = 0.75;
const scartoDistacco = 0.08;
const ampiezzaDeformazione = 18;
const ampiezzaOnda = 8;
const scalaRumore = 70;
const velocitaRumore = 0.015;
const velocitaTurbolenza = 0.06;
const gravitaParticella = 0.045;
const scartoLateraleParticella = 0.6;
const velocitaParticellaMinima = 0.3;
const velocitaParticellaMassima = 1.2;
const attritoParticella = 0.992;
const diametroParticellaMinimo = 1.2;
const diametroParticellaMassimo = 3.4;

const tonoCemento = 146;
const variazioneTonoCemento = 18;
const numeroGranuli = 9000;
const numeroMacchie = 220;
const numeroCrepe = 24;
const lunghezzaCrepa = 90;
const passoCrepa = 6;
const scartoCrepa = 2.5;
const fattoreDensitaMassimo = 3;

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
const velocitaFormazioneSfere = 0.005;
const velocitaAssestamento = 0.012;
const numeroSfereLettera = 600;
const ritardoSfereMassimo = 0.7;
const scartoSfere = 16;
const diametroSferaMinimo = 3;
const diametroSferaMassimo = 6;
const fattoreFusioneSfere = 0.8;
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
const ritornoDopoMs = 5500;
const velocitaRitorno = 0.025;

let tela;
let font;
let fontGraffiti;
let contorni;
let contorniIndicizzati = [];
let particelle = [];
let lettereGraffiti = [];
let graficaCemento;
let muroAttivo = false;
let inRitorno = false;
let progressoRitorno = 0;
let progressoCemento = 0;
let progressoMorph = 0;
let limitiParola = { minX: -1, maxX: 1, minY: -1, maxY: 1 };
let limitiGraffiti = { minX: -1, maxX: 1, minY: -1, maxY: 1 };
let distanzaAccumulata = 0;
let lettereScritte = 0;
let tempoUltimaLettera = null;
let attesaUscitaMouse = false;
let ultimoMouseX = null;
let ultimoMouseY = null;

class Particella {
  constructor(punto) {
    this.ancora = createVector(punto.x, punto.y);
    this.pos = createVector(punto.x, punto.y);
    this.vel = this.velocitaIniziale();
    this.diametroBase = random(diametroParticellaMinimo, diametroParticellaMassimo);
    this.diametro = this.diametroBase;
    this.seme = random(1000);
    this.spostamentoMorph = p5.Vector.random2D().mult(
      random(ampiezzaDeformazione)
    );
    this.sogliaDistacco = 0.5;
    this.staccata = false;
  }

  velocitaIniziale() {
    return createVector(
      random(-scartoLateraleParticella, scartoLateraleParticella),
      random(velocitaParticellaMinima, velocitaParticellaMassima)
    );
  }

  ripristina() {
    this.pos = createVector(this.ancora.x, this.ancora.y);
    this.vel = this.velocitaIniziale();
    this.diametro = this.diametroBase;
    this.staccata = false;
  }

  update() {
    let onda =
      (noise(
        this.ancora.x / scalaRumore,
        this.ancora.y / scalaRumore,
        frameCount * velocitaRumore + this.seme
      ) -
        0.5) *
      2;
    if (progressoMorph < this.sogliaDistacco) {
      this.pos.set(
        this.ancora.x +
          (this.spostamentoMorph.x + onda * ampiezzaOnda) * progressoMorph,
        this.ancora.y +
          (this.spostamentoMorph.y + onda * ampiezzaOnda) * progressoMorph
      );
      return;
    }
    if (!this.staccata) {
      this.staccata = true;
      this.vel.x += this.spostamentoMorph.x * 0.04;
      this.vel.y += abs(this.spostamentoMorph.y) * 0.04;
    }
    this.pos.add(this.vel);
    this.vel.mult(attritoParticella);
    this.vel.y += gravitaParticella;
    this.vel.x +=
      (noise(this.seme, frameCount * velocitaRumore) - 0.5) *
      2 *
      velocitaTurbolenza;
    this.diametro =
      this.diametroBase *
      max(0, 1 - (progressoMorph - this.sogliaDistacco) / (1 - this.sogliaDistacco));
  }

  display(colore) {
    if (this.diametro <= 0) {
      return;
    }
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

    let centroX = (minX + maxX) / 2;
    let centroY = (minY + maxY) / 2;
    this.minY = minY - centroY;
    this.maxY = maxY - centroY;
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

    this.minX = minX - centroX;
    this.maxX = maxX - centroX;
    this.percorsoLettera = new Path2D();
    for (let contorno of this.contorni) {
      if (contorno.punti.length === 0) {
        continue;
      }
      this.percorsoLettera.moveTo(
        contorno.punti[0].x,
        contorno.punti[0].y
      );
      for (let i = 1; i < contorno.punti.length; i++) {
        this.percorsoLettera.lineTo(
          contorno.punti[i].x,
          contorno.punti[i].y
        );
      }
      this.percorsoLettera.closePath();
    }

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
    this.opacita = 255;
    this.inFormazione = false;
    this.inAssestamento = false;
    this.formata = false;
    this.avanzamento = 0;
    this.assestamento = 0;
    this.sfere = [];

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

  coloreSfera(y) {
    let fermate = [
      coloreLuceVernice,
      coloreInternoVernice,
      coloreMedioVernice,
      coloreBassoVernice,
      coloreContornoVernice
    ];
    let t = constrain((y - this.minY) / (this.maxY - this.minY), 0, 1);
    let posizione = t * (fermate.length - 1);
    let indice = min(fermate.length - 2, floor(posizione));
    return lerpColor(
      color(fermate[indice]),
      color(fermate[indice + 1]),
      posizione - indice
    );
  }

  puntoInterno() {
    let trovato = null;
    drawingContext.save();
    drawingContext.setTransform(1, 0, 0, 1, 0, 0);
    for (let tentativo = 0; tentativo < 100; tentativo++) {
      let x = random(this.minX, this.maxX);
      let y = random(this.minY, this.maxY);
      if (
        drawingContext.isPointInPath(this.percorsoLettera, x, y, 'nonzero')
      ) {
        trovato = { x, y };
        break;
      }
    }
    drawingContext.restore();
    if (trovato === null) {
      trovato = random(this.puntiPieni);
    }
    return trovato;
  }

  iniziaComparsa(origineX, origineY) {
    this.inFormazione = true;
    this.inAssestamento = false;
    this.formata = false;
    this.opacita = 255;
    this.avanzamento = 0;
    this.assestamento = 0;
    this.sfere = [];
    let origineLocaleX = origineX - this.x;
    let origineLocaleY = origineY - this.scartoY;
    for (let i = 0; i < numeroSfereLettera; i++) {
      let punto = this.puntoInterno();
      this.sfere.push({
        origineX: origineLocaleX,
        origineY: origineLocaleY,
        obiettivoX: punto.x,
        obiettivoY: punto.y,
        x: origineLocaleX,
        y: origineLocaleY,
        t: 0,
        diametro: random(diametroSferaMinimo, diametroSferaMassimo),
        ritardo: random(0, ritardoSfereMassimo),
        seme: random(TWO_PI),
        colore: this.coloreSfera(punto.y)
      });
    }
  }

  aggiorna() {
    if (!this.inFormazione) {
      return;
    }

    if (this.inAssestamento) {
      this.assestamento = min(1, this.assestamento + velocitaAssestamento);
      if (this.assestamento >= 1) {
        this.inFormazione = false;
        this.inAssestamento = false;
        this.formata = true;
      }
      return;
    }

    this.avanzamento = min(
      1,
      this.avanzamento + velocitaFormazioneSfere
    );

    for (let sfera of this.sfere) {
      sfera.t = constrain(
        (this.avanzamento - sfera.ritardo) / (1 - sfera.ritardo),
        0,
        1
      );
      let easing = 1 - pow(1 - sfera.t, 3);
      let oscillazione = (1 - sfera.t) * scartoSfere;
      sfera.x =
        lerp(sfera.origineX, sfera.obiettivoX, easing) +
        sin(frameCount * 0.08 + sfera.seme) * oscillazione;
      sfera.y =
        lerp(sfera.origineY, sfera.obiettivoY, easing) +
        cos(frameCount * 0.06 + sfera.seme) * oscillazione;
    }

    if (this.avanzamento >= 1) {
      this.inAssestamento = true;
    }
  }

  disegnaSfere(fattoreFinale) {
    noStroke();
    for (let sfera of this.sfere) {
      let diametro =
        sfera.diametro *
        (1 + fattoreFusioneSfere * this.avanzamento) *
        fattoreFinale;
      if (diametro <= 0) {
        continue;
      }
      fill(sfera.colore);
      circle(sfera.x, sfera.y, diametro);
      if (diametro > 4) {
        fill(coloreLuceVernice);
        circle(
          sfera.x - diametro * 0.18,
          sfera.y - diametro * 0.18,
          diametro * 0.24
        );
      }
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
    drawingContext.save();
    drawingContext.globalAlpha = this.opacita / 255;
    noStroke();

    if (this.inAssestamento) {
      this.disegnaLettera();
      this.disegnaSfere(1 - this.assestamento);
      drawingContext.restore();
      pop();
      return;
    }

    if (!this.formata) {
      this.disegnaSfere(1);
      drawingContext.restore();
      pop();
      return;
    }

    this.disegnaLettera();
    drawingContext.restore();
    pop();
  }

  disegnaLettera() {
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

  font = await loadFont(nomeFont);
  textFont(font);
  textAlign(CENTER, CENTER);
  textSize(dimensioneTesto);
  noStroke();

  contorni = font.textToContours(testo, 0, 0, {
    sampleFactor: densitaContorni
  });

  for (let contorno of contorni) {
    let indici = [];
    for (let punto of contorno) {
      indici.push(particelle.length);
      particelle.push(new Particella(punto));
    }
    contorniIndicizzati.push(indici);
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let particella of particelle) {
    minX = min(minX, particella.ancora.x);
    maxX = max(maxX, particella.ancora.x);
    minY = min(minY, particella.ancora.y);
    maxY = max(maxY, particella.ancora.y);
  }
  limitiParola = { minX, maxX, minY, maxY };
  for (let particella of particelle) {
    let avanzamentoX = (particella.ancora.x - minX) / (maxX - minX);
    particella.sogliaDistacco = constrain(
      inizioDistacco +
        avanzamentoX * fasciaDistacco +
        random(-scartoDistacco, scartoDistacco),
      0.05,
      0.95
    );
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
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < lettereGraffiti.length; i++) {
    let lettera = lettereGraffiti[i];
    lettera.x = x + passi[i] / 2;
    minX = min(minX, x);
    maxX = max(maxX, x + passi[i]);
    minY = min(minY, lettera.scartoY - lettera.altezzaDisegnata / 2);
    maxY = max(maxY, lettera.scartoY + lettera.altezzaDisegnata / 2);
    x += passi[i];
  }
  limitiGraffiti = { minX, maxX, minY, maxY };
}

function creaMuroDiCemento() {
  if (graficaCemento) {
    graficaCemento.remove();
  }
  // il muro copre tutta la finestra, mentre la parola resta nell'area 800x600
  let fattoreArea = min(
    fattoreDensitaMassimo,
    (width * height) / (larghezzaContenuto * altezzaContenuto)
  );
  graficaCemento = createGraphics(width, height);
  graficaCemento.noStroke();
  graficaCemento.background(tonoCemento);

  for (let i = 0; i < numeroMacchie * fattoreArea; i++) {
    let tono = tonoCemento + random(-variazioneTonoCemento, variazioneTonoCemento);
    graficaCemento.fill(tono, tono, tono, random(15, 55));
    graficaCemento.ellipse(
      random(width),
      random(height),
      random(30, 160),
      random(20, 90)
    );
  }

  for (let i = 0; i < numeroGranuli * fattoreArea; i++) {
    let tono = tonoCemento + random(-variazioneTonoCemento, variazioneTonoCemento);
    graficaCemento.fill(tono);
    graficaCemento.circle(
      random(width),
      random(height),
      random(0.6, 2.4)
    );
  }

  graficaCemento.noFill();
  graficaCemento.stroke(tonoCemento - 30, 70);
  graficaCemento.strokeWeight(1);
  for (let i = 0; i < numeroCrepe * fattoreArea; i++) {
    let x = random(width);
    let y = random(height);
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

function mouseSopraParola() {
  let x = mouseX - width / 2;
  let y = mouseY - height / 2;
  return (
    x >= limitiParola.minX - margineParola &&
    x <= limitiParola.maxX + margineParola &&
    y >= limitiParola.minY - margineParola &&
    y <= limitiParola.maxY + margineParola
  );
}

function mouseSopraGraffiti() {
  let x = mouseX - width / 2;
  let y = mouseY - height / 2;
  return (
    x >= limitiGraffiti.minX - margineParola &&
    x <= limitiGraffiti.maxX + margineParola &&
    y >= limitiGraffiti.minY - margineParola &&
    y <= limitiGraffiti.maxY + margineParola
  );
}

function draw() {
  background(coloreFoglio);
  translate(width / 2, height / 2);

  if (attesaUscitaMouse && !mouseSopraParola()) {
    attesaUscitaMouse = false;
  }

  if (
    !muroAttivo &&
    !inRitorno &&
    !attesaUscitaMouse &&
    mouseSopraParola()
  ) {
    muroAttivo = true;
    progressoMorph = 0;
    for (let particella of particelle) {
      particella.ripristina();
    }
  }

  aggiornaMorph();
  aggiornaRitorno();

  progressoCemento = lerp(
    progressoCemento,
    muroAttivo ? progressoMorph : 0,
    velocitaTransizione
  );

  if (progressoCemento > 0) {
    drawingContext.globalAlpha = progressoCemento;
    image(graficaCemento, -width / 2, -height / 2);
    drawingContext.globalAlpha = 1;
  }

  aggiornaScrittura();
  disegnaParola();
  disegnaGraffiti();
  controllaRitorno();
}

function aggiornaScrittura() {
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
        lettereGraffiti[lettereScritte].iniziaComparsa(
          mouseX - width / 2,
          mouseY - height / 2
        );
        lettereScritte++;
      }
    }
  }

  ultimoMouseX = mouseX;
  ultimoMouseY = mouseY;
}

function controllaRitorno() {
  if (!muroAttivo || inRitorno) {
    return;
  }
  if (
    tempoUltimaLettera === null &&
    lettereScritte === lettereGraffiti.length &&
    lettereGraffiti[lettereGraffiti.length - 1].formata
  ) {
    tempoUltimaLettera = millis();
  }
  if (
    tempoUltimaLettera !== null &&
    millis() - tempoUltimaLettera >= ritornoDopoMs &&
    mouseSopraGraffiti()
  ) {
    iniziaRitorno();
  }
}

function iniziaRitorno() {
  inRitorno = true;
  progressoRitorno = 0;
  muroAttivo = false;
  progressoMorph = 0;
  for (let particella of particelle) {
    particella.ripristina();
  }
}

function aggiornaRitorno() {
  if (!inRitorno) {
    return;
  }
  progressoRitorno = min(1, progressoRitorno + velocitaRitorno);
  if (progressoRitorno >= 1) {
    ripristinaStatoIniziale();
  }
}

function ripristinaStatoIniziale() {
  muroAttivo = false;
  inRitorno = false;
  progressoRitorno = 0;
  attesaUscitaMouse = true;
  progressoMorph = 0;
  tempoUltimaLettera = null;
  lettereScritte = 0;
  distanzaAccumulata = 0;
  ultimoMouseX = null;
  ultimoMouseY = null;
  for (let particella of particelle) {
    particella.ripristina();
  }
}

function disegnaGraffiti() {
  let alphaRitorno = inRitorno ? 255 * (1 - progressoRitorno) : 255;
  for (let i = 0; i < lettereScritte; i++) {
    lettereGraffiti[i].opacita = alphaRitorno;
    lettereGraffiti[i].aggiorna();
    lettereGraffiti[i].display();
  }
}

function aggiornaMorph() {
  if (!muroAttivo) {
    return;
  }
  let velocitaMouse = min(
    dist(0, 0, movedX, movedY) * velocitaMorphMouse,
    velocitaMorphMouseMassima
  );
  progressoMorph = min(1, progressoMorph + velocitaMorphBase + velocitaMouse);
}

function disegnaParola() {
  if (muroAttivo) {
    for (let particella of particelle) {
      particella.update();
    }
  }

  disegnaContorniParola(inRitorno ? progressoRitorno : 1);

  if (muroAttivo) {
    let colore = lerpColor(
      color(coloreInchiostro),
      color(tonoCemento),
      progressoMorph
    );
    noStroke();
    for (let particella of particelle) {
      particella.display(colore);
    }
  }
}

function disegnaContorniParola(alpha) {
  // restano unite solo le parti di contorno i cui punti non si sono ancora staccati
  drawingContext.save();
  drawingContext.globalAlpha = alpha;
  drawingContext.fillStyle = coloreInchiostro.toString();
  drawingContext.beginPath();
  for (let indici of contorniIndicizzati) {
    let aperto = false;
    for (let indice of indici) {
      let particella = particelle[indice];
      if (particella.staccata) {
        aperto = false;
        continue;
      }
      if (!aperto) {
        drawingContext.moveTo(particella.pos.x, particella.pos.y);
        aperto = true;
      } else {
        drawingContext.lineTo(particella.pos.x, particella.pos.y);
      }
    }
  }
  drawingContext.fill('nonzero');
  drawingContext.restore();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  creaMuroDiCemento();
}
