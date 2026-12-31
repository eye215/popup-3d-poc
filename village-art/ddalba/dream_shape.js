// Shared triangle buffer, glass shading, step timing and sparkle system.
const nFruit=P.length/3;
for(const shade of [[1,.46,.67],[1,.81,.32]]) {
  const sole=Array.from({length:24},(_,i)=>{
    const a=i*TAU/24;
    return [.29*sin(a)*(1+.19*cos(a)),.41*cos(a)-.1];
  });
  cushion(sole,()=>[0,-.1],.065,z=>mixc(shade,[1,.97,.9],.27+.46*z));
  for(let i=-1;i<=1;i++)gem(i*.18,.08,.42-.04*abs(i),.08,.105,-i*.24,shade,0);
  for(const a of [0,PI/2])gem(0,.145,-.04,.055,.17,a,[1,.98,.82],1);
}
const nFoot=(P.length/3-nFruit)/2;
