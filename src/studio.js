import { ShaderMaterial, Vector2, Vector3 } from 'three';

// Studio lighting in display space. The local position keeps the LEDs, seams
// and contact shadows attached to the right part as the robot turns.
export const eyes = { value: new Vector2() };
export const blink = { value: 1 };
export const expression = { value: 0 };

export function finish(rgb, gloss, metal = 0, detail = 0) {
  return new ShaderMaterial({
    uniforms: {
      color: { value: new Vector3(...rgb).divideScalar(255) },
      gloss: { value: gloss }, metal: { value: metal },
      detail: { value: detail }, eyes, blink, expression,
    },
    vertexShader: `
      varying vec3 pos, n;
      void main() {
        pos = position;
        n = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec3 pos, n;
      uniform vec3 color;
      uniform vec2 eyes;
      uniform float gloss, metal, detail, blink, expression;

      float sat(float v) { return clamp(v, 0., 1.); }
      float box(vec2 p, vec2 size) {
        vec2 d = abs(p) - size;
        return length(max(d, 0.)) + min(max(d.x, d.y), 0.);
      }
      float lightPanel(vec2 p, vec2 size, float blur) {
        return 1. - smoothstep(-blur, blur, box(p, size));
      }
      float face(vec2 p) {
        vec2 e = vec2(abs(p.x) - .483, p.y - .084);
        float d = length(e - vec2(0., clamp(e.y, -.118 * blink, .118 * blink))) - .086;
        if (expression == 1.) {
          // Happy eyes
          d = abs(length(e + vec2(0., .03)) - .145) - .043;
          d = max(d, -.03 - e.y);
        }
        if (expression == 2.) {
          // Pixel hearts
          vec2 h = e * 5.;
          h.y -= sqrt(abs(h.x)) * .76 - .35;
          d = (length(h) - .79) * .2;
        }
        if (blink < .3) d = box(e, vec2(.108,.018)) - .008;
        float smile = max(abs(length(p - vec2(0., .028)) - .325) - .034, abs(p.x) - .233);
        return min(d, max(smile, p.y + .147));
      }
      void main() {
        vec3 N = normalize(n);
        vec3 R = reflect(vec3(0.,0.,-1.), N);
        float edge = pow(1. - sat(N.z), 3.);
        vec3 key = normalize(vec3(-.52, .78, .5));
        float soft = dot(N, key);
        float bounce = pow(sat(-N.y), 3.);
        float fill = .51 + .28 * soft + .19 * smoothstep(-.33,.74,soft) + .23 * bounce;
        vec3 c = color * (vec3(fill) + vec3(-.025, .002, .055) * (1. - soft));
        c += vec3(.22,.21,.19) * pow(sat(dot(N,normalize(vec3(.85,.6,-.48)))), 3.);
        float rim = pow(sat(dot(N, normalize(vec3(1., .2, -.14)))), 4.);
        float top = pow(sat(dot(R, normalize(vec3(-.58,.79,.12)))), 5.);
        float left = lightPanel(R.xy - vec2(-.59,.66),vec2(.32,.13), .09);
        float right = lightPanel(R.xy - vec2(.87, .36), vec2(.085,.5), .065);
        float horizon = .5 + .45 * smoothstep(-.08, .04, R.y);
        c = mix(c, color * (horizon + .22 * sin(10. * R.y) + .2 * R.x), metal);
        c += gloss * (top * .38 + left * .24 + right * .44 + rim * .62 + edge * .24);
        c += .12 * edge;
        c -= max(c - .86, 0.) * .5;
        if (color.r > 1.) c.r = min(1.,c.r * 1.15);
        // Recessed display and wraparound glass
        if (detail == 1.) {
          c *= .64;
          c += vec3(.25,.27,.3) * smoothstep(.12, .86, R.y) * (.78 - .3 * R.x);
          c += .105 * lightPanel(vec2(R.x + .69,R.y + R.x*.23 - .55),vec2(.26,.067), .056);
          c += .045 * smoothstep(.57,.59, R.y + R.x*.16);
          if (pos.z > 0.) {
            vec2 pixel = floor(pos.xy * 34. + .5) / 34.;
            float d = face(pixel - eyes);
            vec2 g = abs(fract(pos.xy * 34. + .5)-.5);
            float dots = 1. - smoothstep(.35, .53, max(g.x, g.y));
            vec3 led = expression == 2. ? vec3(1.,.13,.25) : vec3(1.,.385,.03);
            c += led * (.39 * exp(-max(d,0.)*16.) + (.71 + dots * .49) * step(d, 0.));
            c += vec3(.05, .145, .10) * dots * step(d, 0.);
          }
        }
        if (detail == 2.) {
          // Chest occlusion under the helmet
          c *= .32 + .68 * smoothstep(-.015,.73, .69 - pos.y);
          c *= .76 + .24 * smoothstep(-.07, .46, .92 - abs(pos.x));
          c *= .77 + .23 * smoothstep(-.69,-.38,pos.y);
        }
        if (detail == 3.) {
          c *= .66 + .34 * smoothstep(-.16,.36,-pos.y);
        }
        if (detail == 4.) {
          // Two halves of the helmet
          c *= .76 + .24 * smoothstep(.50, .81, length(vec2(pos.y, pos.z * .84)) + max(0.,1.38 - abs(pos.x)));
          c *= .56 + .44 * smoothstep(.003,.022,abs(pos.z + .27));
        }
        if (detail == 5.) {
          c *= .72 + .28 * smoothstep(-.35, .32, pos.y);
        }
        float grain = fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
        gl_FragColor = vec4(c + .021 * (grain - .5), 1.);
      }
    `,
  });
}
