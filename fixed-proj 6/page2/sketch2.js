const LINES = [
  { text: 'WHEN YOU',   color: [255, 255, 255] },
  { text: 'JUST WANNA', color: [255, 45, 154] },
  { text: 'BE',         color: [255, 255, 255] },
  { text: 'SOMEWHERE',  color: [255, 45, 154] },
];

const FONT_SIZE = 88;
const LINE_H    = 110;
const LEFT_PAD  = 40;

let revealed       = false;
let revealProgress = 0;
let glitchFrames   = 0;
let nextHover      = false;
let transitioning  = false;
let fadeAlpha      = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont('Arial Black');
  textStyle(BOLD);

  document.addEventListener('click', function(e) {
    if (isOverNext(e.clientX, e.clientY)) {
      transitioning = true;
    } else {
      revealed = !revealed;
      glitchFrames = 12;
    }
  });

  document.addEventListener('mousemove', function(e) {
    nextHover = isOverNext(e.clientX, e.clientY);
  });
}

function isOverNext(x, y) {
  return x > width - 130 && x < width - 20 && y > height - 65 && y < height - 18;
}

function getLineY(i) {
  const totalH = LINES.length * LINE_H;
  const startY = (height - totalH) / 2 + 70;
  return startY + i * LINE_H;
}

function draw() {
  background(10, 10, 10);

  // advance or retreat progress
  if (revealed) {
    revealProgress = min(1, revealProgress + 0.02);
  } else {
    revealProgress = max(0, revealProgress - 0.04);
  }

  if (glitchFrames > 0) glitchFrames--;

  // draw each line
  LINES.forEach(function(ln, i) {
    var delay  = i * 0.18;
    var lp     = constrain((revealProgress - delay) / (1 - delay + 0.01), 0, 1);
    var eased  = 1 - pow(2, -10 * lp);
    var alpha  = eased * 255;
    var y      = getLineY(i) + (1 - eased) * 50;

    if (alpha <= 1) return;

    // ghost
    push();
    fill(255, 45, 154, lp * 50);
    textFont('Arial Black');
    textSize(FONT_SIZE);
    translate(LEFT_PAD, y);
    scale(1, 1 + lp * 0.06);
    text(ln.text, 0, 0);
    pop();

    // main text
    push();
    fill(ln.color[0], ln.color[1], ln.color[2], alpha);
    textFont('Arial Black');
    textSize(FONT_SIZE);
    text(ln.text, LEFT_PAD, y);
    pop();
  });

  // scan line
  var t = (frameCount * 0.8) % height;
  push();
  noFill();
  stroke(255, 45, 154, 14);
  strokeWeight(1);
  line(0, t, width, t);
  pop();

  // glitch flash on tap
  if (glitchFrames > 0) {
    var fa = map(glitchFrames, 12, 0, 90, 0);
    push();
    noStroke();
    fill(255, 45, 154, fa);
    rect(0, 0, width, height);
    pop();
  }

  // hint text
  if (revealProgress < 0.3) {
    var pulse = map(sin(frameCount * 0.04), -1, 1, 60, 140);
    push();
    fill(255, 255, 255, pulse);
    textFont('Arial');
    textSize(11);
    text('TAP TO REVEAL', LEFT_PAD, height - 32);
    pop();
  }

  // next button
  var bx = width - 130;
  var by = height - 65;
  var bw = 110;
  var bh = 44;
  push();
  noFill();
  stroke(nextHover ? 255 : 80, nextHover ? 45 : 80, nextHover ? 154 : 80);
  strokeWeight(1);
  rect(bx, by, bw, bh);
  fill(nextHover ? 255 : 160, nextHover ? 45 : 160, nextHover ? 154 : 160);
  noStroke();
  textFont('Arial Black');
  textSize(13);
  textAlign(CENTER, CENTER);
  text('NEXT', bx + bw / 2, by + bh / 2);
  textAlign(LEFT, BASELINE);
  pop();

  // fade to page 3
  if (transitioning) {
    fadeAlpha += 5;
    push();
    fill(0, 0, 0, min(fadeAlpha, 255));
    noStroke();
    rect(0, 0, width, height);
    pop();
    if (fadeAlpha >= 255) {
      window.location.href = '../page3/index.html';
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
