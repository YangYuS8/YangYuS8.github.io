#version 300 es
precision highp float;
uniform vec2 size, axis, pixels, clockEdge;
uniform bool moving;
uniform float start, radius, lean, free;
uniform sampler2D ink;
out vec4 pixel;
const float pi = 3.14159265;

float edge(vec2 p) {
  vec2 gap = min(p, size-p);
  return min(gap.x, gap.y);
}

void main() {
  vec2 p = size * vec2(gl_FragCoord.x / pixels.x, 1. - gl_FragCoord.y / pixels.y);
  float s = dot(size-p,axis);
  float along = dot(size-p,vec2(-axis.y,axis.x));
  // Slight taper along the generator. Each normal section preserves arc length.
  float r = radius * clamp(1.0 + along / length(size) * .48, .60, 1.4);
  float q = (start-s)/r;
  float shadow = (.58-.22*radius/(radius+35.))*exp(-max(q-1.,0.)*3.2);
  pixel = vec4(.012,.027,.062,shadow);
  float rim = 1.-smoothstep(-.5,.5,(q-1.)*r*pixels.x/size.x);
  if (rim<=0.) return;

  // Two inverse intersections with the roll. The lifted tail continues along
  // the tangent at pi-lean. The nearest valid point occludes the front ink.
  float theta = asin(clamp(q,0.,1.));
  float bend = pi-max(theta,lean);
  float slope = asin(min(.98,sin(lean)+max(0.,(sin(lean)-q)*r/free)));
  float tail = (slope-lean)*free;
  vec2 back = p + axis * (r*(bend-q)+tail);
  float margin = edge(back);
  float z = r*(1.-cos(bend)) + free*(cos(lean)-cos(slope));
  float penumbra = 2.+z*.22;
  float contact = .62*exp(-max(0.,-margin)/penumbra)/(1.+z*.004);
  // Derivative of the inverse projection along the sheet boundary.
  float aa = clamp(fwidth(margin)*.5,.15,2.);
  float coverage = smoothstep(-aa,aa,margin);
  float t = max(0.,q);
  vec2 uv = p + axis*r*(theta-t);
  float front = edge(uv);
  float width = clamp(fwidth(front)*.5,.15,2.);
  vec4 under = pixel;
  if (coverage < 1.) {
    if (q<0. && (!moving || all(lessThan(p,clockEdge)))) {
      // Keep the live split-flap clock and the idle ink in the DOM.
      under = vec4(.0,.01,.035,contact);
    } else {
      if(front > -width) {
        vec3 face = texture(ink, uv/size).rgb;
        face = face*(.52+.48*cos(theta)) + vec3(.17,.21,.26)*t*t;
        under = mix(under,vec4(face*(1.-contact),1.),smoothstep(-width,width,front));
      }
    }
  }
  if(coverage>0.) {
    float noise = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
    float phi = bend - tail/free;
    vec3 normal = vec3(axis*sin(phi),-cos(phi));
    vec3 light = normalize(vec3(.65,.38,1.));
    float lambert = dot(normal,light);
    float silk = pow(max(0.,dot(normal,normalize(vec3(.50,.42,.82)))),12.);
    float sky = .5 + .5*cos(along*.006 + axis.x*3. + slope*3.);
    vec3 matte = mix(vec3(.64,.70,.78),vec3(.84,.87,.91),sky);
    vec3 color = matte*(.29+.60*lambert) + .21*silk;
    color *= 1.-.42*smoothstep(.80,1.,q);
    color += vec3(.045,.067,.095)*exp(-tail/(r*.8));
    color += .014*noise;
    color = mix(vec3(.96,.98,1.), color, smoothstep(.0,1.2,margin));
    under = mix(under,vec4(color,1.),coverage);
  }
  pixel = mix(pixel,under,rim);
}
