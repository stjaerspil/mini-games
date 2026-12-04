/* Pixelmaleren: scenen som SVG i kortets isometriske dag-stil. Ingen afhængigheder.
   Bakkegaarden.scene(svg, goal) tegner Bakkegården (som på bykortet), kontorets store skærm, barnets computer
   og farverne. Bakkegaarden.grid/target tegner felterne til et billede på n x n. */
(function (global) {
  'use strict';
  var W = 800, H = 1400, T = 40, C = 0.866, OX = 400, OY = 150;
  var GX = 140, GY = 780, GS = 520;          // barnets skærm: øverste venstre hjørne og størrelse
  var MX = 400, MY = 570, MS = 250;          // kontorets store skærm: midte og størrelse
  var HEX = { '.': '#ffffff', r: '#e63b2e', y: '#ffd23f', b: '#2f66d0', g: '#3fa34d', n: '#8a5a2b', k: '#2b2f38' };
  var NAME = { r: 'Rød', y: 'Gul', b: 'Blå', g: 'Grøn', n: 'Brun', k: 'Sort' };
  var f = function (n) { return (+n).toFixed(1); };
  var hx = function (h) { return [1, 3, 5].map(function (k) { return parseInt(h.slice(k, k + 2), 16); }); };
  var toh = function (a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); };
  var shade = function (h, a) { return toh(hx(h).map(function (v) { return a < 0 ? v * (1 + a) : v + (255 - v) * a; })); };

  function office() { // samme Bakkegård som på bykortet (portalens kort.js, farm): tegnet efter Martins fotos
    var K = 1.3, Q = function (i, j, z) { return [(i - j) * C * T, (i + j) * 0.5 * T - (z || 0) * T]; }, P = Q;
    var pg = function (a, fill) { return '<polygon points="' + a.map(function (p) { return Q(p[0], p[1], p[2]).map(f).join(','); }).join(' ') + '" fill="' + fill + '"/>'; };
    var flat = function (i0, j0, i1, j1, c) { return pg([[i0, j0, 0], [i1, j0, 0], [i1, j1, 0], [i0, j1, 0]], c); };
    var box = function (i, j, w, d, h, c, z) { z = z || 0; return pg([[i + w, j, z], [i + w, j + d, z], [i + w, j + d, z + h], [i + w, j, z + h]], shade(c, -0.22)) + pg([[i, j + d, z], [i + w, j + d, z], [i + w, j + d, z + h], [i, j + d, z + h]], c) + pg([[i, j, z + h], [i + w, j, z + h], [i + w, j + d, z + h], [i, j + d, z + h]], shade(c, 0.25)); };
    var gable = function (i, j, w, d, h, r, c, wall) { return pg([[i, j, h], [i + w, j, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], shade(c, 0.2)) + pg([[i + w, j, h], [i + w, j + d, h], [i + w, j + d / 2, h + r]], shade(wall, -0.22)) + pg([[i, j + d, h], [i + w, j + d, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], c); };
    var gableJ = function (i, j, w, d, h, r, c, wall) { return pg([[i, j, h], [i, j + d, h], [i + w / 2, j + d, h + r], [i + w / 2, j, h + r]], shade(c, 0.2)) + pg([[i + w, j, h], [i + w, j + d, h], [i + w / 2, j + d, h + r], [i + w / 2, j, h + r]], shade(c, -0.12)) + pg([[i, j + d, h], [i + w, j + d, h], [i + w / 2, j + d, h + r]], wall); };
    var ln = function (a, b, c, w) { var p = Q(a[0], a[1], a[2]), q = Q(b[0], b[1], b[2]); return '<line x1="' + f(p[0]) + '" y1="' + f(p[1]) + '" x2="' + f(q[0]) + '" y2="' + f(q[1]) + '" stroke="' + c + '" stroke-width="' + (w || 4) + '" stroke-linecap="round"/>'; };
    /* Bakkegården efter Martins fotos (4/12-2026): L-formet gård i røde mursten med sort sokkel og lyst falstag.
       Hovedlængen (øst-vest) har tre store hvide trapezkviste, et højt glasparti over hovedindgangen, små buede
       staldvinduer og en gavl mod øst med buede vinduer. Sidelængen (nord-syd) er lavere og har én kvist.
       I gården: græs med kampesten, flisesti langs murene og asfalt med to parkerede biler.
       Bruger P, pg, flat, box, gable, gableJ, wL, wR, ln og shade fra kortet. */
    function farm(i,j){
      var br='#b5563c',lys='#d9906f',sok='#2b2d33',rf='#b9c1ca',hv='#f4f6f8',fr='#30343b',gl='#7591a8',W=3.2,D=1,hm=.9,rm=.9;
      var s='',k;
      var fS=function(J){return function(u,z){return [i+u,J,z]}};          // sydvendt mur: u langs øst
      var fE=function(I,j0){return function(u,z){return [I,j0+u,z]}};       // østvendt mur: u langs syd
      var poly=function(a,c){return pg(a,c)};
      var bue=function(F,u,v,ww,wh,a,c){var p=[F(u,v),F(u+ww,v)];for(var t=0;t<=6;t++){var g=t/6*Math.PI;p.push(F(u+ww/2+ww/2*Math.cos(g),v+wh-a+a*Math.sin(g)))}return poly(p,c)};
      var rund=function(F,u,v,r,c){var p=[];for(var t=0;t<12;t++){var g=t/12*2*Math.PI;p.push(F(u+r*Math.cos(g),v+r*1.1*Math.sin(g)))}return poly(p,c)};
      var streg=function(F,a,b,c,w){return ln(F(a[0],a[1]),F(b[0],b[1]),c,w)};
      // buet staldvindue: lys murstensbue, mørk ramme, glas og sprosser
      var vindue=function(F,u,v,ww,wh){return bue(F,u-.03,v,ww+.06,wh+.05,ww*.32,lys)+bue(F,u,v,ww,wh,ww*.28,fr)+bue(F,u+.025,v+.03,ww-.05,wh-.06,ww*.22,gl)+
        streg(F,[u+ww/2,v+.03],[u+ww/2,v+wh-.03],fr,1)+streg(F,[u+.02,v+wh*.48],[u+ww-.02,v+wh*.48],fr,1)};
      var dor=function(F,u,ww,wh,c){return poly([F(u,0),F(u+ww,0),F(u+ww,wh),F(u,wh)],c||'#4a4f57')+poly([F(u-.02,wh),F(u+ww+.02,wh),F(u+ww+.02,wh+.04),F(u-.02,wh+.04)],lys)};
      var mur=function(F,len,h){var o='';for(var v=.15;v<h;v+=.15)o+=poly([F(0,v),F(len,v),F(len,v+.012),F(0,v+.012)],shade(br,-.14));
        return o+poly([F(0,0),F(len,0),F(len,.1),F(0,.1)],sok)};
      // trapezkvist på sydsiden af hovedlængen: hvid ramme, bredest forneden; skrå side mod øst eller vest
      var kvist=function(u,bw,hh,skraa){var J=j+D-.12,z0=hm+rm*.24,z1=z0+hh,jb=j+D-(z1-hm)/rm*(D/2),F=fS(J);
        var bL=u,bR=u+bw,tL=skraa<0?u+bw*.3:u,tR=skraa<0?u+bw:u+bw*.7;
        if(skraa===0){tL=u+bw*.14;tR=u+bw*.86}
        var o=poly([[i+tL,J,z1],[i+tR,J,z1],[i+tR,jb,z1],[i+tL,jb,z1]],shade(rf,.3))+poly([[i+bR,J,z0],[i+tR,J,z1],[i+tR,jb,z1]],shade(rf,-.18));
        o+=poly([F(bL,z0),F(bR,z0),F(tR,z1),F(tL,z1)],hv);
        var e=.045,iL=bL+e,iR=bR-e,jL=tL+e*(tL>bL?1.6:1),jR=tR-e*(tR<bR?1.6:1);
        o+=poly([F(iL,z0+e),F(iR,z0+e),F(jR,z1-e),F(jL,z1-e)],gl);
        var m=(iL+iR+jL+jR)/4;o+=streg(F,[m,z0+e],[m,z1-e],fr,1.2)+streg(F,[(iL+jL)/2,z0+hh*.55],[(iR+jR)/2,z0+hh*.55],fr,1);
        return o};

      // gården: asfalt, flisesti langs murene, græs med kampesten og bede
      s+=flat(i+.9,j+1,i+W,j+2.8,'#7b8088')+flat(i+.9,j+1,i+W,j+1.16,'#cbbfa6')+flat(i+.9,j+1,i+1.06,j+2.8,'#cbbfa6');
      s+=flat(i+1.06,j+1.16,i+2.05,j+2.3,'#8fd16a');
      [[1.4,1.5],[1.75,1.85],[1.3,2.0]].forEach(function(p){var c=P(i+p[0],j+p[1]);s+='<ellipse cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'" rx="9" ry="4.5" fill="#4f8a3a"/>'});
      for(k=0;k<7;k++){var c=k<4?P(i+1.12+k*.29,j+2.3):P(i+2.05,j+2.3-(k-3)*.29);s+='<ellipse cx="'+c[0].toFixed(1)+'" cy="'+(c[1]-2).toFixed(1)+'" rx="5" ry="3.5" fill="'+(k%2?'#a7a29a':'#8f8a83')+'"/>'}

      // hovedlængen
      s+=box(i,j,W,D,hm,br)+mur(fS(j+D),W,hm)+mur(fE(i+W,j),D,hm);
      s+=gable(i-.04,j-.06,W+.08,D+.12,hm,rm*1.12,rf,br);
      for(k=.12;k<W;k+=.14)s+=ln([i+k,j+D+.06,hm],[i+k,j+D/2,hm+rm*1.12],shade(rf,-.07),1);
      var S=fS(j+D);
      [.98,1.28,2.12,2.68,2.95].forEach(function(u){s+=vindue(S,u,.3,.2,.36)});
      s+=dor(S,2.4,.17,.62);
      // gavlen mod øst: buede vinduer forneden, et højt buet vindue og et rundt vindue i gavltrekanten
      var E=fE(i+W+.04,j);
      s+=vindue(E,.16,.3,.18,.36)+vindue(E,.66,.3,.18,.36)+vindue(E,.42,.98,.16,.5)+rund(E,.5,1.68,.06,lys)+rund(E,.5,1.68,.04,fr);
      // det høje glasparti over hovedindgangen: mørk beklædning med dobbeltdør, hvid trapez med glas op mod rygningen
      var u0=1.62,bw=.36,zt=hm+rm*.95,jt=j+D-(zt-hm)/(rm*1.12)*(D/2),G=fS(j+D+.02),tl=u0+.05,tr=u0+bw-.05;
      s+=poly([G(u0,0),G(u0+bw,0),G(u0+bw,hm),G(u0,hm)],'#4a4f57')+poly([G(u0+.06,0),G(u0+bw-.06,0),G(u0+bw-.06,.62),G(u0+.06,.62)],'#30343b')+streg(G,[u0+bw/2,0],[u0+bw/2,.62],'#6b7078',1);
      s+=poly([[i+tl,j+D+.02,zt],[i+tr,j+D+.02,zt],[i+tr,jt,zt],[i+tl,jt,zt]],shade(rf,.3))+poly([[i+u0+bw,j+D+.02,hm],[i+tr,j+D+.02,zt],[i+tr,jt,zt]],shade(rf,-.18));
      s+=poly([G(u0,hm),G(u0+bw,hm),G(tr,zt),G(tl,zt)],hv)+poly([G(u0+.05,hm+.04),G(u0+bw-.05,hm+.04),G(tr-.04,zt-.05),G(tl+.04,zt-.05)],gl);
      s+=streg(G,[u0+bw/2,hm+.04],[u0+bw/2,zt-.05],fr,1.2)+streg(G,[u0+.05,hm+.3],[u0+bw-.05,hm+.3],fr,1);
      // tre trapezkviste
      s+=kvist(1.14,.38,.5,-1)+kvist(2.2,.4,.5,1)+kvist(2.72,.42,.5,1);

      // sidelængen (lavere, tag nord-syd) med flisesti og én kvist mod øst
      var I=i,J0=j+1,w2=.9,d2=1.8,h2=.75,r2=.65;
      s+=box(I,J0,w2,d2,h2,br)+mur(fE(I+w2,J0),d2,h2)+mur(fS(J0+d2),w2,h2);
      s+=gableJ(I-.05,J0,w2+.1,d2+.05,h2,r2*1.1,rf,br);
      for(k=.1;k<d2;k+=.14)s+=ln([I+w2+.05,J0+k,h2],[I+w2/2,J0+k,h2+r2*1.1],shade(rf,-.18),1);
      var Ost=fE(I+w2,J0);
      [.1,.38,.66].forEach(function(u){s+=vindue(Ost,u,.28,.18,.32)});
      s+=dor(Ost,.95,.16,.58)+poly([Ost(1.22,.28),Ost(1.38,.28),Ost(1.38,.6),Ost(1.22,.6)],fr)+poly([Ost(1.24,.3),Ost(1.36,.3),Ost(1.36,.58),Ost(1.24,.58)],gl)+dor(Ost,1.5,.24,.58,'#5c4a3d');
      var Sg=fS(J0+d2+.05);
      s+=vindue(Sg,.36,.28,.18,.32)+bue(Sg,.4,.95,.1,.18,.04,fr);
      // kvisten på sidelængens østside: hvid trapez, skrå side mod syd
      var I0=I+w2-.1,z0=h2+r2*1.1*(.1/(w2/2)),z1=z0+.4,ib=I+w2-(z1-h2)/(r2*1.1)*(w2/2),K=function(u,z){return [I0,J0+u,z]},a=.75,b=1.1;
      s+=poly([[I0,J0+a,z1],[I0,J0+b-.1,z1],[ib,J0+b-.1,z1],[ib,J0+a,z1]],shade(rf,.3))+poly([[I0,J0+b,z0],[I0,J0+b-.1,z1],[ib,J0+b-.1,z1]],shade(rf,-.05));
      s+=poly([K(a,z0),K(b,z0),K(b-.1,z1),K(a,z1)],shade(hv,-.12))+poly([K(a+.04,z0+.04),K(b-.04,z0+.04),K(b-.12,z1-.04),K(a+.04,z1-.04)],gl)+ln(K(a+.17,z0+.04),K(a+.17,z1-.04),fr,1);

      // to parkerede biler på asfalten
      [[2.35,1.75,'#f4f4f4'],[2.4,2.25,'#c3c9cf']].forEach(function(c){s+=box(i+c[0],j+c[1],.5,.26,.13,c[2],.04)+box(i+c[0]+.12,j+c[1]+.02,.26,.22,.1,'#9fb7c9',.17)+box(i+c[0]+.12,j+c[1]+.02,.26,.22,.02,shade(c[2],-.1),.27);
        [[.1,.26],[.4,.26]].forEach(function(h){var q=P(i+c[0]+h[0],j+c[1]+h[1],.04);s+='<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="3" fill="#222"/>'})});
      return s;
    }
    var s = farm(0, 0), c0 = Q(1.6, 1.4, 0);
    return '<ellipse cx="' + OX + '" cy="' + (OY + 64) + '" rx="270" ry="72" fill="#000" opacity=".08"/>' +
      '<g transform="translate(' + f(OX - c0[0] * K) + ',' + f(OY + 60 - c0[1] * K) + ') scale(' + K + ')">' + s + '</g>';
  }
  function tree(x, y, s) {
    var g = '#3fa34d';
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 26 * s + '" ry="' + 11 * s + '" fill="#000" opacity=".12"/><rect x="' + (x - 5 * s) + '" y="' + (y - 30 * s) + '" width="' + 10 * s + '" height="' + 30 * s + '" fill="#7a4b2a"/><circle cx="' + x + '" cy="' + (y - 52 * s) + '" r="' + 32 * s + '" fill="' + g + '"/><circle cx="' + (x - 10 * s) + '" cy="' + (y - 62 * s) + '" r="' + 14 * s + '" fill="' + shade(g, 0.25) + '"/>';
  }
  var STAR = 'M0 -30 L9 -10 L30 -9 L14 5 L19 27 L0 15 L-19 27 L-14 5 L-30 -9 L-9 -10Z';
  /** Farveknappernes midte: tre i venstre side og tre i højre side af computeren. */
  function swatch(k) { return [k < 3 ? 60 : 740, GY + 80 + (k % 3) * 170]; }

  global.Bakkegaarden = global.Bakkegaarden || {};
  var B = global.Bakkegaarden;
  B.HEX = HEX;
  B.scene = function (svg, goal, colors) {
    var X = 3000, s = '', k, r = 5;
    var R = function () { r = r * 16807 % 2147483647; return r / 2147483647; };
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    s += '<rect x="' + -X + '" y="' + -X + '" width="' + (W + 2 * X) + '" height="' + (X + 220) + '" fill="#7fd3ee"/><rect x="' + -X + '" y="100" width="' + (W + 2 * X) + '" height="120" fill="#a5e2f4"/>';
    for (k = 0; k < 20; k++) {
      var x = -300 + R() * 1400, y = 280 + R() * 400;
      s += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="9" ry="4" fill="#79c257"/><circle cx="' + f(x + 2) + '" cy="' + f(y - 3) + '" r="3.500" fill="' + ['#fff', '#ff8fab', '#ffd23f'][k % 3] + '"/>';
    }
    s += tree(-110, 420, 1.3) + tree(920, 400, 1.2) + office();
    s += '<g id="stars">';
    for (k = 0; k < goal; k++) s += '<path class="star" transform="translate(' + (400 + (k - (goal - 1) / 2) * 92) + ',382)" d="' + STAR + '"/>';
    s += '</g>';
    // kontorets store skærm på en fod: her står billedet, der skal males af
    s += '<rect x="' + (MX - 14) + '" y="' + (MY + MS / 2 + 10) + '" width="28" height="44" fill="#6b7280"/><rect x="' + (MX - 70) + '" y="' + (MY + MS / 2 + 50) + '" width="140" height="14" rx="7" fill="#4b5563"/>' +
      '<rect id="monitor" x="' + (MX - MS / 2 - 18) + '" y="' + (MY - MS / 2 - 18) + '" width="' + (MS + 36) + '" height="' + (MS + 36) + '" rx="18" fill="#2b2f38"/>' +
      '<g id="target"></g>';
    // barnets computer: skærm med felter og et tastatur under
    s += '<rect id="laptop" x="' + (GX - 22) + '" y="' + (GY - 22) + '" width="' + (GS + 44) + '" height="' + (GS + 44) + '" rx="22" fill="#4b5563"/>' +
      '<path d="M' + (GX - 60) + ' ' + (GY + GS + 22) + ' H' + (GX + GS + 60) + ' L' + (GX + GS + 90) + ' ' + (GY + GS + 70) + ' H' + (GX - 90) + 'Z" fill="#9ca3af"/>' +
      '<rect x="' + (GX + GS / 2 - 60) + '" y="' + (GY + GS + 44) + '" width="120" height="16" rx="6" fill="#6b7280"/>' +
      '<g id="grid"></g>';
    s += '<g id="palette">';
    colors.forEach(function (c, k) {
      var p = swatch(k);
      s += '<g class="swatch" data-color="' + c + '" role="button" tabindex="0" aria-label="' + NAME[c] + '" transform="translate(' + p[0] + ',' + p[1] + ')">' +
        '<circle class="ring" r="58"/><circle r="46" fill="' + HEX[c] + '" stroke="#1d3557" stroke-width="4"/></g>';
    });
    s += '</g>';
    svg.innerHTML = s;
  };
  /** Barnets felter til et billede på n x n. */
  B.grid = function (n) {
    var c = GS / n, s = '', k;
    for (k = 0; k < n * n; k++) {
      var x = GX + (k % n) * c, y = GY + Math.floor(k / n) * c;
      s += '<g class="cell" data-k="' + k + '" role="button" tabindex="0" aria-label="Felt ' + (k + 1) + '">' +
        '<rect class="hit" x="' + f(x) + '" y="' + f(y) + '" width="' + f(c) + '" height="' + f(c) + '"/>' +
        '<rect class="px" x="' + f(x + 3) + '" y="' + f(y + 3) + '" width="' + f(c - 6) + '" height="' + f(c - 6) + '" rx="8" fill="#ffffff"/>' +
        '<rect class="miss" x="' + f(x + 9) + '" y="' + f(y + 9) + '" width="' + f(c - 18) + '" height="' + f(c - 18) + '" rx="6"/></g>';
    }
    return s;
  };
  /** Billedet på den store skærm. */
  B.target = function (n, target) {
    var c = MS / n, x0 = MX - MS / 2, y0 = MY - MS / 2;
    return target.map(function (t, k) {
      return '<rect x="' + f(x0 + (k % n) * c + 1.5) + '" y="' + f(y0 + Math.floor(k / n) * c + 1.5) + '" width="' + f(c - 3) + '" height="' + f(c - 3) + '" rx="4" fill="' + HEX[t] + '"/>';
    }).join('');
  };
})(window);
