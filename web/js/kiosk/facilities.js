import { CAMPUS_OVERVIEW } from "/shared/campus.js";

// Metres east and south of map centre. Entrances estimated from the footprint edges.
function coordinates(x,z) {
  const {lat,lng} = CAMPUS_OVERVIEW.mapCenter;
  return {lat: lat-z/110574, lng: lng+x/(111320*Math.cos(lat*Math.PI/180))};
}
// Local axes parallel and perpendicular to Building 1, in metres.
const grid = (u,v) => [.96336*u+.26821*v, -.26821*u+.96336*v];
const wcU=-25.2, wcV=18.65;
export function cafeRestroomRing() {
  return [[-6.2,-2.45],[6.2,-2.45],[6.2,2.45],[-6.2,2.45]].map(([u,v])=>{
    const {lat,lng}=coordinates(...grid(wcU+u,wcV+v));
    return [lat,lng];
  });
}
const facilities = [
  ["wc-cafe","ห้องน้ำข้างร้านเพลินแฟ",...grid(wcU,wcV),"j-wc-side",[grid(wcU+6.5,wcV)]],
  ["wc-ict","ห้องน้ำระหว่างอาคาร 10 กับตึก ICT",105.38,4.09,"osm-7755990643",[[73.6,13.8],[101.3,5.5]]],
  ["wc-food","ห้องน้ำข้างแผนกอาหารและโภชนาการ",106.81,82.53,"osm-5039553235",[[92.4,86.9],[100,85]]],
];
export function addFacilities(buildings, graph) {
  const places = [...buildings], nodes = [...graph.nodes], edges = [...graph.edges];
  // Split the main walk so the two spurs are connected at real junctions.
  const north="j-walk-circle", south="j-walk-cross";
  const main=edges.findIndex(e=>[e.a,e.b].includes(north) && [e.a,e.b].includes(south));
  if(main>=0) {
    const a=nodes.find(n=>n.id===north), b=nodes.find(n=>n.id===south);
    const junction=(id,t)=>({id,lat:a.lat+t*(b.lat-a.lat),lng:a.lng+t*(b.lng-a.lng)});
    nodes.push(junction("j-cafe-front",.5),junction("j-wc-side",.723));
    edges.splice(main,1,...[north,"j-cafe-front","j-wc-side"].map((id,i)=>({
      a:id,b:["j-cafe-front","j-wc-side",south][i],kind:"walkway"
    })));
    const cafe=places.find(p=>p.id==="plernfae-cafe");
    if(cafe){
      const old=nodes.findIndex(n=>n.buildingId===cafe.id);
      const entrance={id:old<0?"entrance-plernfae-cafe":nodes[old].id,
        ...coordinates(...grid(-18.3,8.95)),buildingId:cafe.id,name:cafe.name};
      if(old<0) nodes.push(entrance);
      else {
        nodes[old]=entrance;
        for(let i=edges.length-1;i>=0;i--)
          if([edges[i].a,edges[i].b].includes(entrance.id)) edges.splice(i,1);
      }
      edges.push({a:"j-cafe-front",b:entrance.id,kind:"walkway"});
    }
  }
  const lotId = "parking-10", lotName = "ลานจอดรถหน้าอาคาร 10";
  const center = coordinates(53.59, -7.46);
  if (!places.some(b => b.id === lotId))
    places.push({id:lotId, name:lotName, shortName:lotName, category:"ที่จอดรถ",
      description:"ลานจอดรถกลางแจ้งระหว่างอาคาร 10 กับ สอฐ. ภาคกลาง 5",
      latitude:center.lat, longitude:center.lng, accent:"#1265ad", departments:[], floorsDetail:[]});
  if (nodes.some(n=>n.id==="j-building-10") && !nodes.some(n=>n.buildingId===lotId)) {
    nodes.push({id:"entrance-parking-10", ...coordinates(64.5,-3.2), buildingId:lotId, name:lotName});
    edges.push({a:"j-building-10", b:"entrance-parking-10", kind:"walkway"});
  }
  for (const [id,name,x,z,start,path] of facilities) {
    if (!places.some(b => b.id === id)) {
      const {lat,lng} = coordinates(x,z);
      places.push({id,name,shortName:name,category:"ห้องน้ำ",description:"จุดเข้าห้องน้ำโดยประมาณ",floors:1,
        latitude:lat,longitude:lng,accent:"#077c95",departments:[],floorsDetail:[],restroom:true});
    }
    if (!nodes.some(n=>n.id===start) || nodes.some(n=>n.buildingId===id)) continue;
    let a=start;
    path.forEach(([px,pz],i)=>{
      const end=i===path.length-1, b=(end?"entrance-":"j-")+id;
      nodes.push({id:b,...coordinates(px,pz),...(end?{buildingId:id,name}:{})});
      edges.push({a,b,kind:"walkway"});
      a=b;
    });
  }
  return {places,network:{...graph,nodes,edges}};
}
