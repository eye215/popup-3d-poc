/* The sky follows the clock in Korea, whatever the phone is set to, with the sun of late January in Seoul all year round (up about 7:40, down about 17:50):
   clear pale blue winter day, pink sunset, then a night with stars, a moon and lit street lamps. The night is a bright one: people and clothes keep their colours. */
window.setupDaylight=({gl,prog,use,night})=>{
const RAD=Math.PI/180,LAT=37.57*RAD,DEC=-18.3*RAD,NOON=12.75; // Seoul on 28 January
const height=h=>Math.asin(Math.sin(LAT)*Math.sin(DEC)+Math.cos(LAT)*Math.cos(DEC)*Math.cos((h-NOON)*15*RAD))/RAD;
const styles=getComputedStyle(document.documentElement);
const skyColor=name=>{
  const hex=styles.getPropertyValue('--ds-'+name).trim();
  return [1,3,5].map(offset=>parseInt(hex.slice(offset,offset+2),16)/255);
};
// sun height in degrees: sky above, sky at the horizon, light on everything, stars and lamps
const K=[[-15,[.55,.50,.77],[.88,.77,.86],[.95,.91,.945],1],[-7,[.59,.54,.79],[.92,.78,.85],[.95,.91,.94],.65],[-1.5,[.60,.59,.78],[.98,.80,.79],[.97,.92,.92],.2],[5,[.76,.73,.90],[.99,.87,.84],[1.,.96,.94],0],[14,skyColor('blue-sky'),skyColor('blue-horizon'),[1.,1.,1.],0]];
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const tone=a=>{let i=0;while(i<K.length-2&&a>K[i+1][0])i++;const p=K[i],q=K[i+1],k=Math.max(0,Math.min(1,(a-p[0])/(q[0]-p[0])));return{zen:mix(p[1],q[1],k),hor:mix(p[2],q[2],k),lit:mix(p[3],q[3],k),dark:p[4]+(q[4]-p[4])*k}};
const DAY=tone(90),SHOW=[[.31,.21,.44],[.52,.35,.55],[.60,.48,.70]]; // SHOW: the purple evening behind the fireworks in the picture
// EVE: while fruit is picked and the drink is made it never gets darker than this lilac evening with the shop's lights on
const EVE={zen:[.50,.47,.86],hor:[.95,.74,.90],lit:[1.,1.,1.],dark:.3};
const veil=prog(`void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,.99998,1);}`,`out vec4 o;uniform vec3 c;void main(){o=vec4(c,1);}`),none=gl.createVertexArray();
const D={at:null,height,tone:DAY,get hour(){return D.at??(Date.now()/36e5+9)%24},
  // plain: in the wardrobe and on the plan it is always day, so that colours can be judged
  begin(plain,cosy=0){let c=plain?DAY:tone(height(D.hour));const n=plain?0:night();if(n){const[a,b,l]=SHOW,low=(x,y)=>mix(x,x.map((v,i)=>Math.min(v,y[i])),n);c={zen:low(c.zen,a),hor:low(c.hor,b),lit:low(c.lit,l),dark:Math.max(c.dark,n*.35)}}if(cosy>0&&!plain){const k=cosy*Math.min(1,(1-c.lit[2])*24);c={zen:mix(c.zen,EVE.zen,k),hor:mix(c.hor,EVE.hor,k),lit:mix(c.lit,EVE.lit,k),dark:c.dark+(Math.min(c.dark,EVE.dark)-c.dark)*k}}D.tone=c},
  sky(u){const c=D.tone;gl.uniform3fv(u.zen,c.zen);gl.uniform3fv(u.hor,c.hor);gl.uniform3fv(u.lit,c.lit);gl.uniform1f(u.dark,c.dark)},
  // everything but the sky is multiplied by the light of the hour; flash: a firework lights the village for a moment
  shade(flash){const c=D.tone.lit;if(c[0]>.999&&c[1]>.999)return;gl.bindVertexArray(none);use(veil);gl.uniform3fv(veil.u.c,c.map((v,i)=>Math.min(1,v+[.16,.07,.12][i]*flash)));gl.depthFunc(gl.GREATER);gl.blendFunc(gl.DST_COLOR,gl.ZERO);gl.drawArrays(gl.TRIANGLES,0,3);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LESS)}};
return D};
