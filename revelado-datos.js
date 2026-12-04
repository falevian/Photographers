/* Datos de revelado compartidos por revelado-hc110.html y recomendador-revelador.html.
   Tiempos en minutos a 20 °C, tanque pequeño, tal como los publica cada fuente. Nada de memoria:
   donde la fuente no da cifra, no hay entrada y las páginas dicen «sin dato». */
(function(){
const K='Kodak J-24 / F-4017',I='Ilford, hoja técnica';
const FILMS=[
 {id:'hp5',iso:400,name:'Ilford HP5 Plus',eis:[{ei:400,refs:[{d:'B',t:5,s:I+' (nov 2018)',a:'ilford'},{d:'H',t:11,s:'FilmDev, receta de usuario',a:'ilford'}]},{ei:800,refs:[{d:'B',t:7.5,s:I,a:'ilford'}]},{ei:1600,refs:[{d:'B',t:11,s:I,a:'ilford'}]}]},
 {id:'trix',iso:400,name:'Kodak Tri-X 400',eis:[{ei:400,refs:[{d:'B',t:3.75,s:K,a:'kodak'},{d:'B',t:4.5,s:'MDC, 4,5 a 6 min (el de Kodak se considera corto)',a:'kodak'}]}]},
 {id:'sp',iso:400,name:'JCH StreetPan 400',eis:[{ei:400,refs:[{d:'B',t:5,s:'FilmDev, receta de usuario',a:'cont'}]}]},
 {id:'tp',iso:25,name:'Kodak Technical Pan 2415',lock:['F'],note:'Technical Pan solo en dilución F: es la que Kodak da para contraste pictórico (índice 0,80 a 0,95). Aun así queda contrastada; pensada para escanear.',eis:[{ei:32,refs:[{d:'F',t:6,s:'Kodak P-255, extremo bajo del rango',a:'kodak'}]},{ei:64,refs:[{d:'F',t:12,s:'Kodak P-255, extremo alto del rango',a:'kodak'}]}]},
 {id:'fp4',iso:125,name:'Ilford FP4 Plus',eis:[{ei:50,refs:[{d:'B',t:6,s:I,a:'ilford'}]},{ei:125,refs:[{d:'B',t:9,s:I,a:'ilford'},{d:'B',t:5,s:'Photrio, datos de un usuario (Ilford resulta contrastado)',a:'ilford'}]},{ei:200,refs:[{d:'B',t:12,s:I,a:'ilford'}]}]},
 {id:'panf',iso:50,name:'Ilford Pan F Plus',eis:[{ei:50,refs:[{d:'B',t:4,s:I,a:'ilford'}]}]},
 {id:'d100',iso:100,name:'Ilford Delta 100',eis:[{ei:50,refs:[{d:'B',t:5,s:I,a:'ilford'}]},{ei:100,refs:[{d:'B',t:6,s:I,a:'ilford'}]},{ei:200,refs:[{d:'B',t:8,s:I,a:'ilford'}]}]},
 {id:'d400',iso:400,name:'Ilford Delta 400',eis:[{ei:200,refs:[{d:'B',t:5,s:I,a:'ilford'}]},{ei:400,refs:[{d:'B',t:7.5,s:I+' (nov 2018)',a:'ilford'}]},{ei:800,refs:[{d:'B',t:10,s:I,a:'ilford'}]},{ei:1600,refs:[{d:'B',t:13.5,s:I,a:'ilford'}]}]},
 {id:'d3200',iso:3200,name:'Ilford Delta 3200',eis:[{ei:800,refs:[{d:'B',t:7.5,s:I,a:'ilford'}]},{ei:1600,refs:[{d:'B',t:9,s:I,a:'ilford'}]},{ei:3200,refs:[{d:'B',t:14.5,s:I,a:'ilford'}]}]},
 {id:'tx320',iso:320,name:'Kodak Tri-X 320',eis:[{ei:320,refs:[{d:'B',t:4.75,s:K,a:'kodak'}]}]},
 {id:'tmx',iso:100,name:'Kodak T-Max 100',eis:[{ei:100,refs:[{d:'B',t:6,s:'Kodak J-24',a:'kodak'}]}]},
 {id:'tmy',iso:400,name:'Kodak T-Max 400',eis:[{ei:400,refs:[{d:'B',t:6,s:'Kodak J-24',a:'kodak'}]}]},
 {id:'k400',iso:400,name:'Kentmere Pan 400',eis:[{ei:400,refs:[{d:'F',t:16,s:'MDC, citado en Photrio',a:'ilford'}]}]}
];
/* Reveladores. dils: [etiqueta, partes de agua por parte de revelador]. need: ml de stock o concentrado por rollo. */
const DEVS={
 hc110:{name:'Kodak HC-110',short:'HC-110',conc:'jarabe',concEn:'syrup'},
 d76:{name:'Kodak D-76 / Ilford ID-11',short:'D-76 / ID-11',conc:'stock',concEn:'stock',dils:[['stock',0],['1+1',1],['1+3',3]],need:118},
 xtol:{name:'Kodak XTOL / Adox XT-3',short:'XTOL / XT-3',conc:'stock',concEn:'stock',dils:[['stock',0],['1+1',1]],need:100},
 rod:{name:'Rodinal (Adox, Agfa)',short:'Rodinal',conc:'concentrado',concEn:'concentrate',dils:[['1+25',25],['1+50',50]]}
};
/* Fuentes: nombre, agitación de la fuente y enlace. */
const SRC={
 IH:{es:'Ilford, hoja de HP5 Plus (nov 2018)',en:'Ilford, HP5 Plus data sheet (Nov 2018)',a:'ilford'},
 IC:{es:'Ilford, carta de procesado (ago 2004)',en:'Ilford film processing chart (Aug 2004)',a:'ilford'},
 II:{es:'Ilford, para ID-11',en:'Ilford, for ID-11',a:'ilford'},
 ID:{es:'Ilford, para D-76',en:'Ilford, for D-76',a:'ilford'},
 KT:{es:'Kodak F-4017, Tri-X (oct 2021)',en:'Kodak F-4017, Tri-X (Oct 2021)',a:'kodak'},
 KM:{es:'Kodak F-4016, T-Max (oct 2007)',en:'Kodak F-4016, T-Max (Oct 2007)',a:'kodak'},
 KY:{es:'Kodak F-4043, T-Max 400 (oct 2007)',en:'Kodak F-4043, T-Max 400 (Oct 2007)',a:'kodak'},
 KX:{es:'Kodak J-109, XTOL',en:'Kodak J-109, XTOL',a:'kodak'},
 BE:{es:'Bellini, hoja de Eco Film (2021)',en:'Bellini, Eco Film data sheet (2021)',a:'bellini'},
 AG:{es:'Agfa, folleto de Rodinal (γ 0,65)',en:'Agfa Rodinal leaflet (γ 0.65)',a:'agfa'},
 JC:{es:'JCH, nota de lanzamiento (2016), sin temperatura ni agitación',en:'JCH launch note (2016), no temperature or agitation given',a:'ilford',soft:1},
 HK:{es:'Harman, citado por Parallax y T. Pinte (hoja no leída)',en:'Harman, as quoted by Parallax and T. Pinte (sheet not read)',a:'ilford',soft:1}
};
/* OT[revelador][película] = [[EI, fuente, tiempos en el orden de dils, '-' si la fuente no lo da]] */
const OT={
 d76:{
  hp5:[[400,'II','7.5/13/20'],[800,'II','10.5/16.5/-'],[1600,'II','14/-/-'],[400,'ID','7.5/11/22'],[800,'ID','9.5/13/-'],[1600,'ID','12.5/-/-']],
  fp4:[[50,'II','6.5/8/17'],[125,'II','8.5/11/20'],[200,'II','10/15/-'],[50,'ID','6/9/14'],[125,'ID','8/11/16'],[200,'ID','9/15/20']],
  panf:[[25,'II','4.5/6/12.5'],[50,'II','6.5/8.5/15'],[25,'ID','4.5/6/12.5'],[50,'ID','6.5/8.5/15']],
  d100:[[50,'II','7/10/15'],[100,'II','8.5/11/20'],[200,'II','10.5/13/-'],[50,'ID','7/9.5/14'],[100,'ID','9/12/22'],[200,'ID','11/14/-']],
  d400:[[200,'II','7/10/18'],[400,'II','9.5/14/-'],[800,'II','11.5/17.5/-'],[1600,'II','14.5/-/-'],[3200,'II','19/-/-'],[200,'ID','7/10/18'],[400,'ID','9.5/14/-'],[800,'ID','11.5/17.5/-'],[1600,'ID','14.5/-/-'],[3200,'ID','19/-/-']],
  d3200:[[400,'II','7/-/-'],[800,'II','8/-/-'],[1600,'II','9.5/-/-'],[3200,'II','10.5/-/-'],[6400,'II','13/-/-'],[400,'ID','7/-/-'],[800,'ID','8/-/-'],[1600,'ID','9.5/-/-'],[3200,'ID','10.5/-/-'],[6400,'ID','13/-/-']],
  trix:[[400,'KT','6.75/9.75/-'],[800,'KT','6.75/9.75/-'],[1600,'KT','9.5/13.25/-'],[3200,'KT','11/16/-']],
  tmx:[[100,'KM','6.5/9.5/-'],[200,'KM','6.5/-/-'],[400,'KM','8.25/-/-']],
  tmy:[[400,'KY','7.5/10.25/-'],[800,'KY','7.5/10.25/-'],[1600,'KY','9.25/-/-']],
  k400:[[400,'HK','9.5/16.5/25.5'],[800,'HK','13/20.5/-']],
  sp:[[400,'JC','-/10.83/-']]
 },
 xtol:{
  hp5:[[200,'KX','7.5/10.25'],[400,'KX','8.5/12'],[800,'KX','10.5/14.25'],[1600,'KX','13/18'],[3200,'KX','17.5/22.5'],[400,'IH','8/12'],[800,'IH','11/17'],[1600,'IH','14/-'],[3200,'IH','19/-'],[400,'BE','8/-']],
  fp4:[[64,'KX','6.5/8.5'],[125,'KX','8/10'],[250,'KX','9/12'],[500,'KX','11/14.5'],[125,'IC','8.5/-'],[200,'IC','10/-'],[125,'BE','7/-']],
  panf:[[25,'KX','6/6.75'],[50,'KX','7/7.75'],[100,'KX','8/9.5'],[25,'IC','5.5/-'],[50,'IC','6.75/-']],
  d100:[[50,'KX','6.75/9'],[100,'KX','8/10.5'],[200,'KX','9.5/12'],[400,'KX','11.5/14'],[50,'IC','6.5/-'],[100,'IC','7.5/-'],[200,'IC','9.5/-']],
  d400:[[200,'KX','6/9'],[400,'KX','7/10.5'],[800,'KX','8/12.25'],[1600,'KX','10/14.5'],[3200,'KX','12/17'],[200,'IC','6/9'],[400,'IC','7.5/11.5'],[800,'IC','10/15.5'],[1600,'IC','13/20'],[3200,'IC','17/-']],
  d3200:[[400,'IC','5/-'],[800,'IC','6/-'],[1600,'IC','6.5/-'],[3200,'IC','7.5/-'],[6400,'IC','10/-']],
  trix:[[400,'KX','7/9'],[800,'KX','7/9'],[1600,'KX','9.75/13.25'],[3200,'KX','11.5/15.5']],
  tx320:[[320,'KX','7.75/11.25'],[640,'KX','7.75/11.25'],[1250,'KX','12/15.75']],
  tmx:[[50,'KX','6.75/9'],[100,'KX','7.5/9.5'],[200,'KX','8/10.5'],[400,'KX','9.5/12.25'],[800,'KX','10.5/13.25'],[100,'BE','7.5/-'],[200,'BE','7.5/-']],
  tmy:[[400,'KX','6.5/9.25'],[800,'KX','6.5/9.25'],[1600,'KX','8.5/12.25'],[400,'BE','7/-']],
  sp:[[400,'JC','-/17']]
 },
 rod:{
  hp5:[[400,'IH','6/11'],[800,'IH','8/-'],[400,'AG','8/-']],
  fp4:[[125,'IC','9/15'],[200,'IC','13/20'],[125,'AG','8/18']],
  panf:[[50,'IC','6/11'],[50,'AG','6/12']],
  d100:[[50,'IC','7/10'],[100,'IC','9/14'],[100,'AG','9/16']],
  d400:[[200,'IC','6.5/11'],[400,'IC','9/20'],[400,'AG','8/18']],
  d3200:[[400,'IC','5.5/-'],[800,'IC','7/-'],[1600,'IC','9/-'],[3200,'IC','11/-'],[6400,'IC','20/-'],[3200,'AG','11/-']],
  trix:[[400,'AG','7/14']],
  tmx:[[100,'AG','5.5/15']],
  tmy:[[400,'AG','6/11']],
  sp:[[400,'JC','10.5/22']]
 }
};
/* Lista de EI con sus fuentes para un revelador distinto de HC-110: [{ei, refs:[{src, s, a, tt:{dil:min}}]}] */
/* Kodak J-109 (febrero de 2018), tabla 2: películas en rollo en tubo rotatorio, revelador fresco, a 20 °C.
   Mismo formato que OT: stock/1+1. Las filas de Ilford son de 35 mm. */
const ROT={
 xtol:{
  trix:[[400,'7/9'],[800,'7/9'],[1600,'9.75/13.25'],[3200,'11.5/15.5']],
  tx320:[[320,'7.75/11.25'],[640,'7.75/11.25'],[1250,'12/15.75']],
  tmx:[[50,'6.75/9'],[100,'7.25/9.75'],[200,'8/10.5'],[400,'9.5/12.25'],[800,'10.5/13.25']],
  tmy:[[400,'6.5/9.25'],[800,'6.5/9.25'],[1600,'8.5/12.25'],[3200,'9.75/13.75']],
  panf:[[25,'4.75/5'],[50,'5.5/5.75'],[100,'6.5/6.5'],[200,'7.5/7.5'],[400,'8.75/8.5']],
  fp4:[[64,'5.25/6.25'],[125,'6/7.25'],[250,'7.5/8.25'],[500,'9/9.75'],[1000,'11/11.25']],
  hp5:[[200,'5/7.5'],[400,'6.25/9'],[800,'7.5/10.5'],[1600,'9.5/12.5'],[3200,'11.5/15']],
  d100:[[50,'5/6.75'],[100,'6/7.75'],[200,'7.5/8.75'],[400,'9/11'],[800,'11.5/13.5']],
  d400:[[200,'5.25/7'],[400,'6.25/8'],[800,'7/9'],[1600,'8/11'],[3200,'9.25/13.5']]
 }
};
function rotFor(dev,filmId,ei){
 const r=((ROT[dev]||{})[filmId]||[]).find(x=>x[0]==ei);if(!r)return null;
 const ids=DEVS[dev].dils.map(d=>d[0]),tt={};r[1].split('/').forEach((v,i)=>{if(v!=='-'&&ids[i])tt[ids[i]]=+v});return tt}
function eisFor(dev,filmId){
 const rows=(OT[dev]||{})[filmId]||[],dl=DEVS[dev].dils,by={};
 for(const [ei,src,ts] of rows){const tt={};ts.split('/').forEach((x,i)=>{if(x!=='-')tt[dl[i][0]]=+x});
  (by[ei]=by[ei]||[]).push({src,s:SRC[src].es,a:SRC[src].a,tt})}
 return Object.keys(by).map(Number).sort((a,b)=>a-b).map(ei=>({ei,refs:by[ei]}));
}
window.REV={FILMS,DEVS,SRC,OT,ROT,eisFor,rotFor};
})();
