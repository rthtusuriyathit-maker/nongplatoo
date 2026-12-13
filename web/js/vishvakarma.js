import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Original stylised sculpture. Coordinates in metres, facing the GLB's local +Z.
export function sculptVishvakarma(group) {
  const parts = [], gold=0xffc552, brass=0xc7812d, skin=0xd89c52, shade=0x713d25,
    dark=0x392721, ruby=0xb52529, jade=0x046e71, silk=0x103d55;
  const v = a=>new T.Vector3(...a);
  function piece(g, color, at, rotation) {
    const shape=g.index?g.toNonIndexed():g;
    if (shape!==g) g.dispose();
    shape.deleteAttribute("uv");
    if(rotation)shape.applyQuaternion(rotation);
    shape.translate(...at);
    const rgb = new T.Color(color), n=shape.attributes.position.count;
    const data=new Float32Array(n*3);
    for(let i=0;i<n;i++)rgb.toArray(data,i*3);
    shape.setAttribute("color",new T.BufferAttribute(data,3));
    parts.push(shape);
  }
  function oval(c,x,y,z,w,h,d,angle=0) {
    piece(new T.SphereGeometry(1,12,9).scale(w,h,d).rotateZ(angle),c,[x,y,z]);
  }
  function band(c,y,top,bottom,h,z=0) {
    piece(new T.CylinderGeometry(top,bottom,h,28),c,[0,y,z]);
  }
  function rod(c,a,b,r,s=r) {
    const delta=v(b).sub(v(a));
    piece(new T.CylinderGeometry(s,r,delta.length(),10),c,v(a).lerp(v(b),.5).toArray(),
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));
  }
  function ring(c,x,y,z,r,t){
    piece(new T.TorusGeometry(r,t,6,48),c,[x,y,z]);
  }
  const tau=Math.PI*2;
  // Lotus plinth, pleated lower garment and a central brocade panel.
  band(brass,.055,.45,.49,.11);
  band(jade,.135,.39,.42,.11);
  band(gold,.197,.392,.42,.04);
  for(let i=0;i<18;i++){
    const a=i*tau/18;
    oval(gold,.4*Math.cos(a),.12,.4*Math.sin(a),.068,.081,.066);
  }
  for(const side of [-1,1]){
    const x=side*.138;
    oval(skin,x,.26,.056,.088,.054,.17);
    rod(skin,[x,.26,0],[x,.69,0],.058,.088);
    rod(gold,[x,.31,0],[x,.36,0],.076);
    oval(jade,x,.793,0,.16,.378,.17,-side*.067);
    for(let i=-1;i<=1;i++)rod(brass,[x+.039*i,.54,.125],[x+.056*i,.96,.15],.009);
    oval(silk,x,.588,.07,.135,.078,.1);
  }
  band(jade,1.055,.222,.291,.31);
  band(gold,1.19,.238,.239,.094);
  band(ruby,1.19,.243,.243,.039);
  for(const s of [-1,1])rod(gold,[.075*s,1.15,.228],[.052*s,.48,.198],.015);
  piece(new T.BoxGeometry(.123,.665,.035),ruby,[0,.82,.205]);
  for(let i=0;i<5;i++)oval(gold,0,.56+.13*i,.23,.03,.044,.014);
  oval(gold,0,1.19,.243,.094,.083,.03);
  oval(jade,0,1.19,.27,.048,.048,.018);
  // Torso, draped sash, arms, bracelets and hands.
  oval(skin,0,1.46,0,.26,.353,.177);
  oval(skin,0,1.62,.008,.342,.193,.186);
  band(skin,1.81,.107,.113,.22);
  for(const s of [-1,1]){
    const shoulder=[s*.315,1.64,0], elbow=[s*.467,1.277,.067],
      hand=s<0?[-.57,1.52,.337]:[.554,1.094,.342];
    oval(skin,...shoulder,.127,.13,.133);
    rod(skin,shoulder,elbow,.12,.084);
    oval(skin,...elbow,.087,.09,.092);
    rod(skin,elbow,hand,.093,.055);
    for(const [a,b,t,r] of [[shoulder,elbow,.38,.129],[elbow,hand,.82,.083]]){
      rod(gold,v(a).lerp(v(b),t-.065).toArray(),v(a).lerp(v(b),t+.065).toArray(),r);
    }
    oval(skin,...hand,.072,.092,.08);
    for(let i=-1;i<=1;i++)oval(brass,hand[0],hand[1]+i*.033,hand[2]+.065,.055,.017,.021);
    oval(gold,s*.32,1.717,0,.16,.072,.159,s*.3);
    oval(gold,s*.435,1.796,0,.038,.117,.065,-s*.42);
    rod(gold,[s*.145,1.762,.12],[0,1.55,.201],.021);
  }
  rod(ruby,[-.264,1.74,.147],[.195,1.23,.165],.066);
  rod(gold,[-.29,1.72,.195],[.14,1.246,.206],.012);
  oval(gold,0,1.544,.217,.064,.079,.027);
  oval(ruby,0,1.546,.24,.03,.046,.016);
  // A carpenter's square and suspended plumb bob.
  piece(new T.BoxGeometry(.046,.51,.04),gold,[-.57,1.574,.345]);
  piece(new T.BoxGeometry(.34,.047,.04),gold,[-.718,1.807,.345]);
  rod(brass,[.554,1.06,.35],[.554,.73,.35],.009);
  piece(new T.CylinderGeometry(.083,0,.211,12),gold,[.554,.636,.35]);
  oval(brass,.554,.74,.35,.081,.048,.081);
  // Face and layered headdress.
  oval(dark,0,2,-.042,.205,.234,.173);
  oval(skin,0,1.994,.028,.173,.216,.173);
  oval(skin,0,1.902,.071,.138,.129,.12);
  for(const s of [-1,1]){
    oval(skin,s*.171,1.998,0,.049,.08,.043);
    ring(gold,s*.186,1.914,.039,.041,.013);
    oval(gold,s*.186,1.854,.045,.024,.04,.02);
    oval(dark,s*.072,2.063,.18,.057,.012,.01,s*.16);
    oval(shade,s*.072,2.024,.186,.044,.012,.009,s*.09);
    oval(dark,s*.05,1.925,.194,.055,.014,.012,-s*.16);
  }
  oval(skin,0,1.99,.203,.025,.062,.027);
  oval(brass,0,1.956,.221,.035,.021,.016);
  oval(ruby,0,1.893,.192,.044,.009,.01);
  oval(dark,0,1.805,.14,.089,.061,.035);
  band(gold,2.163,.215,.201,.092);
  for(let i=0;i<5;i++){
    const r=.229-i*.039;
    band(i%2?brass:gold,2.24+i*.089,r-.061,r,.102);
    band(gold,2.202+i*.089,r+.005,r+.005,.019);
  }
  band(gold,2.737,.002,.062,.273);
  oval(gold,0,2.205,.211,.058,.102,.026);
  oval(ruby,0,2.2,.235,.032,.051,.013);
  // Gilded radial relief behind the crown, kept within the original gable.
  ring(brass,0,2.01,-.53,.694,.034);
  ring(gold,0,2.01,-.53,.61,.015);
  for(let i=0;i<32;i++){
    const a=i*tau/32, x=Math.cos(a),y=Math.sin(a);
    rod(gold,[x*.68,2.01+y*.68,-.53],[x*.86,2.01+y*.86,-.53],.047,.003);
    oval(gold,x*.61,2.01+y*.61,-.514,.025,.025,.025);
  }
  // Paired gilded leaf scrolls on the navy screen, clear of the silhouette.
  for(const s of [-1,1]){
    const point=(x,y)=>[s*x,y,-.675];
    const corners=[[.98,-.1],[2.12,-.1],[2.12,1.74],[1.01,2.41]];
    for(let i=0;i<3;i++)rod(brass,point(...corners[i]),point(...corners[i+1]),.016);
    const stem=new T.CatmullRomCurve3([
      point(1.06,.03),point(1.6,.33),point(1.76,.75),point(1.53,1.27),point(1.56,1.84)
    ].map(v));
    piece(new T.TubeGeometry(stem,28,.017,5,false),gold,[0,0,0]);
    for(const t of [.19,.38,.57,.76]){
      const pt=stem.getPoint(t);
      for(const d of [-1,1]){
        const x=pt.x+s*d*.131;
        oval(brass,x,pt.y+.125,-.675,.06,.176,.018,-s*d*.79);
        rod(gold,[pt.x,pt.y,-.65],[x+s*d*.115,pt.y+.26,-.65],.014,.003);
      }
    }
    oval(gold,s*1.56,1.78,-.675,.078,.177,.022);
    oval(ruby,s*1.56,1.78,-.65,.038,.083,.014);
  }
  const statue = new T.Mesh(mergeGeometries(parts), new T.MeshStandardMaterial({
    vertexColors:true,roughness:.48,metalness:.18
  }));
  parts.forEach(g=>g.dispose());
  statue.name="พระวิษณุกรรม";
  statue.position.set(0,1.81,-.33);
  statue.castShadow=statue.receiveShadow=true;
  group.add(statue);
  const canvas=document.createElement("canvas");
  canvas.width=768;canvas.height=132;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#10243b";ctx.fillRect(0,0,768,132);
  ctx.strokeStyle="#e3b35c";ctx.lineWidth=6;ctx.strokeRect(5,5,758,122);
  ctx.fillStyle="#ffe3a0";ctx.font='bold 78px Tahoma, sans-serif';
  ctx.textAlign="center";ctx.fillText("พระวิษณุกรรม",384,94,700);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const plaque=new T.Mesh(new T.PlaneGeometry(1.95,.335),new T.MeshBasicMaterial({map}));
  plaque.position.set(0,1.343,1.708);
  group.add(plaque);
}
