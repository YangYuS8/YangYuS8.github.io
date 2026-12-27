#version 300 es
precision highp float;
precision highp int;
in vec2 st,world;
in float depth;
uniform int layer;
uniform float strands,pose,breath,tilt;
out vec4 color;

float spot(float x, float width) {
  float a = x / width;
  return exp(-a*a);
}

// Cylindrical wires. Antialias both sides of each groove at device resolution.
vec3 wires(float t,float v) {
  bool dark = layer == 1;
  float pitch = v + .022*sin(v*6.28318)*cos(6.28318*t);
  if (dark) pitch += v*(1.-v)*mix(-.12,.23,smoothstep(.35,.65,t));
  float filament = pitch*strands;
  float band = floor(filament);
  float phase = fract(filament);
  float aa = max(fwidth(filament),.001);
  float q = (band+.5)/strands;
  float normal = 2.*phase - 1.;
  float facing = sqrt(max(0.,1.-normal*normal));
  float view = tilt*.115 + depth*2.;
  float roll = .27 + .071*sin(t*12. + q*3. + pose*2.) + view;
  float shine = spot(phase-roll, .086 + aa*.31) / (1.+aa*.72);
  float soft = spot(phase-roll, .26 + aa*.18);
  float rim = spot(phase-.89,.058);
  float reflected = .052 + .112*facing + .23*soft + .68*shine + .049*rim;
  reflected = mix(reflected,.365,smoothstep(.19,.65,aa));
  float x=world.x+9.*breath+54.*tilt;
  float light, bounce;
  if (dark) {
    float high = spot(x-449.-q*152.,84.) * (1.-q) + spot(x-1000.-(1.-q)*239.,97.)*q;
    light=.35+.32*spot(q,.27)+.32*spot(q-1.,.19)+1.62*high
      +1.39*spot(x-81.,39.)+.89*spot(x-1408.,50.)
      +.40*spot(x-648.,162.)-.12*spot(x-845.,146.);
    bounce=.08*high+.025;
  } else {
    float lobe=spot(x-495.-(q-.5)*174.,140.) + spot(x-958.-(q-.5)*133.,148.);
    light=.36+.55*spot(q-.21,.39)+1.35*lobe
       +1.27*spot(x-128.-q*176.,77.)*spot(q-.28,.27)
       +1.2*spot(x-1305.+(.7-q)*176.,93.)*spot(q-.67,.24)
       +1.71*spot(x-1410.,58.)+.44*spot(x-80.,45.);
    bounce=.28*lobe+.29*spot(x-1240.,113.)*spot(v-.69,.14)
                 +.28*spot(x-180.,82.)*spot(v-.25,.16)+.08;
    float d=abs(world.y-465.-.79*(world.x-740.));
    float shadow=mix(.09,1.,smoothstep(55.,133.,d+pose*136.));
    light*=shadow;
    bounce*=shadow;
  }
  float value=reflected*light+bounce;
  if (value>.67) value=.67+.41*(1.-exp(-2.6*(value-.67)));
  vec3 rgb=vec3(.94,.968,1.03)*value+vec3(.004,.009,.021);
  if(dark){
    float blue=spot(filament-floor(strands*.5)-.38,.37+aa*.17);
    rgb=mix(rgb,vec3(.24,.39,.64),blue*.62)+blue*vec3(.32,.56,.87);
  }
  return rgb;
}

// Distance to a real border of the pen, independent of the internal strip
// joins. Refine the chord projection on the cubic using its local tangent.
float border(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d) {
  vec2 chord=d-a;
  float u=clamp(dot(p-a,chord)/dot(chord,chord),0.,1.);
  vec2 h=d-3.*c+3.*b-a, j=3.*(c-2.*b+a), k=3.*(b-a);
  for(int i=0;i<4;i++) {
    vec2 diff=((h*u+j)*u+k)*u+a-p;
    vec2 tangent=(3.*h*u+2.*j)*u+k;
    u=clamp(u-dot(diff,tangent)/max(dot(tangent,tangent),.01),0.,1.);
  }
  return length(((h*u+j)*u+k)*u+a-p);
}

// The broad starting stroke, its hook and the rising arm are one surface.
// Use the same reflection phase on all three meshes, even at grazing angles.
vec3 crown(vec2 p) {
  vec2 left=vec2(562,397), tip=vec2(898,149), apex=vec2(1189,119);
  float outer=border(p,left,vec2(581,292),vec2(748,212),tip);
  float inner=border(p,tip,vec2(793,207),vec2(718,308),vec2(714,367));
  inner=min(inner,border(p,vec2(714,367),vec2(712,398),vec2(727,402),vec2(750,387)));
  inner=min(inner,border(p,vec2(750,387),vec2(854,323),vec2(1054,186),apex));
  float under=border(p,left,vec2(573,363),vec2(616,331),vec2(653,333));
  under=min(under,border(p,vec2(653,333),vec2(705,335),vec2(666,391),vec2(661,425)));
  under=min(under,border(p,vec2(661,425),vec2(652,476),vec2(705,454),vec2(750,421)));
  under=min(under,border(p,vec2(750,421),vec2(795,389),vec2(835,363),vec2(868,344)));
  under=min(under,border(p,vec2(868,344),vec2(920,308),vec2(1025,251),apex));
  float edge=min(min(inner,outer),under);
  float hook=smoothstep(348.,401.,p.y)*smoothstep(614.,681.,p.x);
  float rise=smoothstep(720.,820.,p.x)*smoothstep(637.,709.,dot(p,vec2(.55,.84)));
  float elbow=1.-(length(p-vec2(734.,372.))-21.)/63.;
  float side=mix((p.x-641.+.95*(p.y-257.))/181.,elbow,hook);
  float v=mix(side,1.-inner/max(21.,inner+under),rise);
  float phase=(p.x-p.y)*.011;
  vec3 n=normalize(vec3(2.*v-1.,.17*sin(phase),sqrt(max(.01,4.*v*(1.-v)))));
  vec3 r=reflect(normalize(vec3(.09*tilt,.19,-1.)),n);
  float roll=tilt*.085+.04*r.y;
  float a=-.12+.31*spot(p.y-318.,47.);
  float b=mix(mix(.77,.46,hook),.76,rise);
  float lum=.079+.13*max(0.,r.z)
    +(1.-rise)*(1.-hook)*(.82*spot(v-a-roll,.14)+.2*spot(v-a-roll,.26))
    +(1.-.13*rise)*(.77*spot(v-b-roll,.302)+.28*spot(v-b-roll,.14));
  float rim=spot(edge-1.1,1.18);
  lum=mix(.065,lum,smoothstep(2.,10.,edge))+.84*rim;
  return vec3(lum)*vec3(.98,.988,1.)+vec3(.01,.017,.028)
    +vec3(.06,.22,.36)*spot(inner-2.,1.4)*spot(p.y-306.,81.);
}

// Curved silver leaf. The reflection of the softboxes follows the rounded
// cross-section and twists along the pen stroke. Widths are in local UV.
vec3 polish(float t,float v) {
  float x=world.x,y=world.y;
  float sweep=spot(x-.16*y-mix(1300.,130.,smoothstep(.76,1.,pose)),82.);
  if(layer>=3 && layer<=5) return crown(world)+vec3(.5,.7,.96)*sweep;
  float slope=tilt*.095;
  float a=.23, b=.77, shine=.85, fill=.7;
  float blue=0.;
  if(layer==1) {
    a=.18+.6*spot(t-.32,.102)+.17*spot(t-.49,.10);
    b=.87-.59*spot(t-.77,.13);
    shine=1.04-.77*spot(t-.40,.067);
    fill=.84-.77*spot(t-.59,.12);
    blue=spot(v-.37,.29)*spot(t-.14,.048);
  } else if(layer==0 || layer==2) {
    a=.73-.53*smoothstep(.04,.19,t);
    b=.77-.51*smoothstep(.54,.82,t);
    shine=.87;
    fill=.22+.59*smoothstep(.53,.82,t);
    if(layer==2) { a=.73+t*.53; b=.77; fill=.22*(1.-t); }
    if(layer==0) {
      float reverse=smoothstep(.24,.53,t);
      a=mix(a,1.-a,reverse);
      b=mix(b,1.-b,reverse);
    }
    blue=spot(t-.94,.11)*spot(v-.87,.083);
  } else {
    a=.60+.094*sin(t*7.);
    b=.12;
    fill=.31;
    shine=1.34;
    blue=spot(v-.049,.046)*spot(t-.28,.22);
  }
  // Both sides of the right turn share the same curved reflection.
  if(layer<2 && t>.73) {
    float turn=smoothstep(.73,1.,t);
    a=mix(a,layer==0?.68:.32,turn);
    b=mix(b,layer==0?.175:.825,turn);
    fill=mix(fill,.78,turn);
    shine=mix(shine,.45,turn);
    blue=spot(v-(layer==0?.16:.84),.107)*turn;
  }
  float normal = 2.*v-1.;
  vec3 n=normalize(vec3(normal,sin(t*9.)*.23,sqrt(max(.001,1.-normal*normal))));
  vec3 reflected=reflect(normalize(vec3(slope,.22,-1.)),n);
  float roll=slope+.037*reflected.y;
  float lum=.055+.09*max(0.,reflected.z)
    +shine*(.68*spot(v-a-roll,.253)+.38*spot(v-a-roll,.099))
    +fill*(.75*spot(v-b-roll,.24)+.36*spot(v-b-roll,.109));
  if(layer==6)lum*=1.-.93*spot(y-505.,16.);
  if(layer==0)lum*=1.-.83*spot(t-.31,.094);
  if(layer==1)lum+=.44*spot(t-.477,.084)*spot(v-.21,.19);
  float rim=min(st.y,1.-st.y);
  float aa=clamp(fwidth(st.y),.004,.18);
  float glint=spot(rim-.021,aa+.012);
  lum=mix(lum,.13,.75*spot(rim-.064,.026));
  lum+=.75*glint;
  return vec3(lum)*vec3(.98,.986,1.)+vec3(.011,.018,.033)
      +vec3(.17,.56,1.)*blue+vec3(.5,.7,.96)*sweep;
}

void main() {
  float t=st.x, v=st.y;
  if (layer==7) {
    float line=spot(fract(v*4.)-.5,.045+fwidth(v));
    color=vec4(.69,.77,.88,line*.76*spot(t-.50,.308)*smoothstep(.36,.73,pose));
    return;
  }
  if (layer==4 && t<1.-smoothstep(.20,.394,pose)) discard;
  // Start at the join with the tip and fan out along both sides of the nib.
  if (layer==3) {
    float cut=smoothstep(.392,.551,pose);
    if(t < (1.-min(1.,cut*2.))/3. || t > (1.+2.*cut)/3. || cut==0.) discard;
  }
  // The vertex stage closes the advancing arm and stem at the pen tip.
  vec3 rgb=polish(t,v);
  if(layer<2 && pose<.68) {
    float fuse=smoothstep(.26,.68,pose);
    float curl=smoothstep(.76,.997,t)*smoothstep(.09,.41,pose);
    rgb=mix(wires(t,v),rgb,max(fuse,curl));
  }
  color=vec4(rgb,1.);
}
