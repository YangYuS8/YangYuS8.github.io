#version 300 es
layout(location=0) in vec2 start;
layout(location=1) in vec2 end;
layout(location=2) in vec2 uv;
layout(location=3) in vec2 center;
layout(location=4) in float arc;
uniform vec2 frame;
uniform vec3 scale;
uniform float pose, breath, tilt;
uniform int layer;
out vec2 st, world;
out float depth;

void main() {
  st = uv;
  float turn = smoothstep(0.,.65,pose);
  vec2 rest = start * scale.xy;
  rest.y *= 1. + .008 * breath;
  float shift = clamp((scale.z / scale.x - 1.)*85.,0.,50.);
  vec2 ink = (end-vec2(shift,0.))*scale.z;
  vec2 point = ink;
  depth = 0.;
  // The moving pen runs to a point. At rest the exact outline is restored.
  if (layer == 5 || layer == 6) {
    float cut = layer==5 ? smoothstep(.55,.695,pose) : smoothstep(.694,.874,pose);
    float width = smoothstep(0.,.124,cut-uv.x+.124*smoothstep(.83,1.,cut));
    point = mix((center-vec2(shift,0.))*scale.z,ink,width);
  }
  if (layer < 2) {
    st.x=mix(uv.x,arc,turn);
    // Project the two counter-rotating strips with opposite depths at the junction.
    float angle = sin(turn * 3.14159265);
    float endWeight = sin(uv.x*3.14159265);
    float side = layer == 0 ? -1. : 1.;
    depth = endWeight * side * angle * (.05 + .095*sin(uv.x*6.28318));
    point = mix(rest,ink,turn);
    point.y += side*angle*point.x*.072*endWeight;
    // Align the tangents as the two right tips close into the small loop.
    float endBend = smoothstep(.68,1.,uv.x);
    point.x += endBend*angle*(14.+26.*(1.-uv.x))*scale.z;
    if (layer==0) {
      // Keep the lower strand tucked into the left bend as the counter opens.
      point += vec2(-81.,32.)*scale.z*(1.-uv.y)*(1.-smoothstep(0.,.11,uv.x))*turn*(1.-smoothstep(.47,.66,pose));
    }
    point.x += frame.x*depth*.05*tilt;
  }
  if (layer == 2) {
    vec2 base = mix(vec2(495.,645.),vec2(414.,677.),uv.y);
    vec2 from = mix(vec2(-675.,-7.)*scale.xy,(base-vec2(744.+shift,478.))*scale.z,turn);
    // Grow from the left bend rather than translating a detached inner edge.
    float grow=smoothstep(.47,.66,pose);
    from+=vec2(-81.,32.)*scale.z*(1.-uv.y)*turn;
    point=mix(from,ink,grow);
    point.y-=sin(grow*3.14159265)*uv.x*59.*scale.z;
  }
  if (layer == 7) point = end*scale.xy;
  world = mix(start,end,layer<2?turn:1.) + vec2(744.,478.);
  gl_Position = vec4(point * vec2(2.,-2.) / frame, depth, 1.-depth);
}
