const CultureArt = (() => {
  const theme = getComputedStyle(document.documentElement);
  const themeColor = name => theme.getPropertyValue("--" + name).trim();
  const berry=themeColor("berry"), forest=themeColor("forest"), sky=themeColor("sky");
  const ink=themeColor("ink"), paper=themeColor("paper");
  const tau=Math.PI*2;
  function ellipse(g,x,y,rx,ry,color,angle=0){
    g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);g.fillStyle=color;g.fill();
  }
  function line(g,color,width,draw){
    g.beginPath();draw(g);g.strokeStyle=color;g.lineWidth=width;g.lineCap="round";g.lineJoin="round";g.stroke();
  }
  function cloud(g,x,y,k,color=paper){
    g.save();g.translate(x,y);g.scale(k,k);
    g.fillStyle=color;g.beginPath();g.moveTo(-60,12);g.bezierCurveTo(-84,10,-76,-22,-53,-22);
    g.bezierCurveTo(-47,-55,-9,-53,-2,-29);g.bezierCurveTo(13,-65,52,-55,55,-22);
    g.bezierCurveTo(78,-23,87,12,63,12);g.closePath();g.fill();g.restore();
  }
  function sparkle(g,x,y,r,color){
    for(let i=0;i<3;i++){const a=i*Math.PI/3;line(g,color,r*.24,p=>{p.moveTo(x-r*Math.cos(a),y-r*Math.sin(a));p.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));});}
  }
  function notes(g,x,y,scale,color){
    g.save();g.translate(x,y);g.rotate(-.16);g.scale(scale,scale);
    line(g,color,9,p=>{p.moveTo(-22,22);p.lineTo(-22,-24);p.lineTo(22,-32);p.lineTo(22,14);});
    line(g,color,5,p=>{p.moveTo(-20,-15);p.lineTo(20,-22);});
    ellipse(g,-31,23,16,10,color,-.3);ellipse(g,13,16,16,10,color,-.3);g.restore();
  }
  function record(g,x,y,r){
    g.save();g.translate(x,y);g.rotate(-.13);
    ellipse(g,0,0,r,r,forest);
    for(const fraction of [.91,.84,.77,.69]){
      line(g,sky,r*.010,p=>p.arc(0,0,r*fraction,3.08,4.55));
      line(g,ink,r*.009,p=>p.arc(0,0,r*fraction,-.18,1.65));
    }
    ellipse(g,0,0,r*.52,r*.52,sky);
    ellipse(g,-r*.12,-r*.12,r*.044,r*.077,ink,.08);
    ellipse(g,r*.12,-r*.12,r*.044,r*.077,ink,.08);
    line(g,ink,r*.035,p=>{p.moveTo(-r*.20,r*.045);p.bezierCurveTo(-r*.13,r*.22,r*.10,r*.28,r*.23,r*.055);});
    line(g,ink,r*.024,p=>{p.moveTo(r*.203,r*.047);p.quadraticCurveTo(r*.223,r*.017,r*.255,r*.029);});
    g.restore();
  }
  function saechamiScene(g, w, h) {
    // Match the proportions of the reference around the mascot; extend the trail to each screen edge.
    const scale = h / 187;
    const edge = w / (2 * scale);
    const rightHandle = Math.min(32, (edge - 132) * .33);
    g.save();
    g.translate(w / 2, 0);
    g.scale(scale, scale);
    g.setLineDash([3.6, 5.4]);
    line(g, sky, 2.1, path => {
      path.moveTo(-edge - 8, 109);
      path.bezierCurveTo(-edge + (edge - 135) * .25, 147, -165, 139, -134, 108);
      path.bezierCurveTo(-103, 75, -105, 105, -134, 108);
      path.bezierCurveTo(-151, 110, -151, 152, -93, 157);
      path.bezierCurveTo(-51, 160, -4, 134, 37, 139);
      path.bezierCurveTo(78, 143, 104, 158, 132, 134);
      path.bezierCurveTo(132 + rightHandle, 134 - rightHandle * 24 / 28, 132 + (edge - 132) * .65, 89, edge + 8, 81);
    });
    g.setLineDash([]);
    cloud(g, -84, 49, .39, sky);
    cloud(g, 116, 106, .285, sky);
    notes(g, 149, 66, .23, berry);
    sparkle(g, -124, 83, 6.4, forest);
    sparkle(g, 96, 35, 6.9, berry);
    sparkle(g, 165, 140, 4.8, sky);
    g.restore();
  }

  function saechamiNameTag(g, width, height) {
    g.scale(width / 110, height / 54);
    g.translate(55, 27);
    g.rotate(-.085);
    g.translate(-55, -27);

    const paperEdge = new Path2D('M8 10 Q48 9 100 10 Q104 10 104 14 L103 41 Q103 45 99 45 Q51 44 10 45 Q6 45 6 41 L5 15 Q5 11 8 10 Z');
    g.save();
    g.translate(.5, 1.8);
    g.fillStyle = 'rgba(104, 67, 18, .24)';
    g.fill(paperEdge);
    g.restore();
    g.fillStyle = paper;
    g.fill(paperEdge);
    g.lineWidth = 1.2;
    g.strokeStyle = '#c6a474';
    g.stroke(paperEdge);
    line(g, sky, 1, p => { p.moveTo(12, 40); p.quadraticCurveTo(55, 39.5, 97, 40); });

    // A short piece of torn tape holds the top left corner.
    g.save();
    g.translate(23, 10);
    g.rotate(-.13);
    g.fillStyle = berry;
    g.fill(new Path2D('M-10 -4 L10 -4 L9 -2 L10 0 L9 2 L10 4 L-10 4 L-9 2 L-10 0 L-9 -2 Z'));
    line(g, paper, 1.2, p => {
      p.moveTo(-7, 2.5); p.lineTo(-3, -2.5);
      p.moveTo(-1, 2.5); p.lineTo(3, -2.5);
      p.moveTo(5, 2.5); p.lineTo(8, -1.5);
    });
    g.restore();

    // Handwritten 새, 참, 이 have independent strokes and slightly different baselines.
    const lettering = new Path2D();
    lettering.addPath(new Path2D(`M23 19 Q22 25 15 31 M21.5 23.5 Q23 27 27.2 30.8
      M30.8 17.2 Q31.4 25 30.4 35.3 M31 25.3 L36.7 24.9 M37 16 Q37.7 26.6 37 36.4`));
    lettering.addPath(new Path2D(`M51 15 Q53.1 16.2 54.7 16.1 M45.7 20.1 Q52 19.6 59 19.9
      M53.4 20.2 Q52.1 24.8 46 28.1 M52 23.4 Q55 25.3 58.8 27.2
      M64 15.7 Q65.2 21.8 64.5 28.3 M65 22 L70 21.5
      M48.6 31.6 L49.2 37.6 Q56.9 37 64.3 37.5 M48.4 31.1 Q56.7 30.6 64.6 31.2 L64.1 37.7`));
    lettering.addPath(new Path2D(`M83.5 20.1 C79.6 18.6 76.5 23 76.8 27.7 C77 32.6 80.5 34.1 84.1 32.2
      C88.3 30 88.4 22 83.4 20 M94.3 16.9 Q95.6 25.3 94.8 36.2`));
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = '#514741';
    g.lineWidth = 2.9;
    g.stroke(lettering);
    g.strokeStyle = 'rgba(255, 251, 239, .26)';
    g.lineWidth = .65;
    g.setLineDash([1.1, 2.7, .7, 3.1]);
    g.stroke(lettering);
  }
  function book(g){
    g.fillStyle=forest;g.fillRect(0,0,600,330);
    g.save();g.translate(302,177);g.rotate(-.12);
    for(const side of [-1,1]){g.save();g.scale(side,1);
      g.fillStyle=paper;g.beginPath();g.moveTo(1,-86);g.quadraticCurveTo(66,-123,154,-93);g.lineTo(154,75);g.quadraticCurveTo(62,56,1,92);g.closePath();g.fill();
      for(let j=0;j<3;j++)line(g,sky,4,p=>{p.moveTo(25,-51+j*32);p.quadraticCurveTo(76,-74+j*32,124,-61+j*32);});g.restore();}
    g.fillStyle=berry;g.beginPath();g.moveTo(47,-99);g.lineTo(75,-104);g.lineTo(76,-33);g.lineTo(62,-45);g.lineTo(47,-29);g.fill();g.restore();
    sparkle(g,100,66,19,sky);sparkle(g,511,246,21,sky);
  }
  function yarn(g){
    g.fillStyle=sky;g.fillRect(0,0,600,330);
    const cx=307,cy=165;ellipse(g,cx,cy,106,106,berry);g.save();g.beginPath();g.arc(cx,cy,104,0,tau);g.clip();
    for(let k=-7;k<7;k++)line(g,k<2?sky:ink,8,p=>{p.moveTo(145,78+k*16);p.bezierCurveTo(255,10+k*16,350,130+k*11,455,230+k*14);});
    for(let k=0;k<6;k++)line(g,paper,5,p=>{p.moveTo(208+k*7,235+k*5);p.quadraticCurveTo(296+k*8,206+k*7,341+k*7,112+k*6);});g.restore();
    line(g,berry,5,p=>{p.moveTo(217,218);p.bezierCurveTo(163,241,159,300,108,261);p.bezierCurveTo(75,235,124,208,131,240);p.bezierCurveTo(133,272,90,284,53,271);});
    line(g,ink,7,p=>{p.moveTo(333,80);p.lineTo(416,22);});ellipse(g,416,22,7,7,ink);sparkle(g,116,80,20,paper);sparkle(g,482,224,17,forest);
  }
  function speech(g){
    g.fillStyle=forest;g.fillRect(0,0,600,330);
    g.save();g.translate(276,147);g.rotate(-.13);g.fillStyle=sky;g.beginPath();g.roundRect(-140,-85,246,137,55);g.fill();
    g.beginPath();g.moveTo(-94,35);g.lineTo(-112,84);g.lineTo(-38,45);g.fill();
    for(const x of [-84,-29,26])ellipse(g,x,-18,11,11,ink);g.restore();
    g.save();g.translate(345,211);g.rotate(.12);g.fillStyle=berry;g.beginPath();g.roundRect(-85,-46,179,95,42);g.fill();g.beginPath();g.moveTo(48,36);g.lineTo(81,72);g.lineTo(78,33);g.fill();
    for(const x of [-39,0,39])ellipse(g,x,3,7,7,paper);g.restore();sparkle(g,100,208,20,sky);sparkle(g,505,74,23,paper);
  }
  function drawCanvas(canvas){
    const box=canvas.getBoundingClientRect();if(!box.width||!box.height)return;
    const ratio=Math.min(devicePixelRatio||1,2),w=box.width,h=box.height;
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    const g=canvas.getContext("2d");if(!g)return;
    g.scale(ratio,ratio);
    const kind=canvas.dataset.art;
    if(kind==="saechami-scene"){saechamiScene(g,w,h);return;}
    if(kind==="saechami-name-tag"){saechamiNameTag(g,w,h);return;}
    if(kind==="contact"){
      cloud(g,w*.53,h*.28,Math.min(w/950,.74),paper);
      sparkle(g,w*.93,h*.83,16,forest);
      notes(g,w*.5,h*.85,Math.min(w/880,.65),berry);
      return;
    }
    if(kind==="note"){notes(g,w*.51,h*.5,Math.min(w/115,h/90),berry);return;}
    const k=Math.max(w/600,h/330);g.translate((w-600*k)/2,(h-330*k)/2);g.scale(k,k);
    if(kind==="book")book(g);else if(kind==="yarn")yarn(g);else if(kind==="talk")speech(g);
    else{g.fillStyle=kind==="record"?sky:ink;g.fillRect(0,0,600,330);record(g,300,211,148);sparkle(g,90,85,19,kind==="record"?berry:sky);notes(g,498,135,.64,kind==="record"?berry:paper);}
  }
  let resize;
  function refresh(){resize?.disconnect();const items=[...document.querySelectorAll("canvas[data-art]")];if(typeof ResizeObserver==="function"){resize=new ResizeObserver(entries=>entries.forEach(e=>drawCanvas(e.target)));items.forEach(c=>resize.observe(c));}items.forEach(drawCanvas);}
  return {refresh};
})();
