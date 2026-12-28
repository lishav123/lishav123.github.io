import * as T from 'three'
import { elevation, clamp } from './roads.js'

// Oblique projection clips the mirrored view against the local road tangent.
// It keeps the underworld and the road itself out of the reflection pass.
export function monsoon(renderer, scene, camera, road, low) {
  const mirror = new T.PerspectiveCamera(),
    target = new T.WebGLRenderTarget(low ? 320 : 700, low ? 180 : 396, { depthBuffer: true })
  const vp = new T.Matrix4()
  const position = { value: new T.Vector4() },
    wet = { value: 0 },
    map = { value: target.texture },
    projection = { value: vp }
  road.material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      autoFootprint: position,
      waterFilm: wet,
      roadReflectionTex: map,
      viewToReflection: projection,
    })
    shader.vertexShader =
      'uniform mat4 viewToReflection; varying vec4 mirrored; varying vec2 surfaceCoords;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
   #include <project_vertex>
   surfaceCoords=transformed.xz;
   mirrored=viewToReflection*vec4(transformed,1.);
  `,
      )
    shader.fragmentShader =
      'varying vec2 surfaceCoords; uniform vec4 autoFootprint; uniform sampler2D roadReflectionTex; uniform float waterFilm; varying vec4 mirrored;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   if(waterFilm>0.001 && mirrored.w>0.){
    vec2 uv=mirrored.xy/mirrored.w*.5+.5;
    vec2 grain=texture2D(map,vMapUv*.37).rg;
    float rough=texture2D(map,vMapUv*.23+vec2(.35,.17)).g;
    float film=1.-smoothstep(.072,.26,rough);
    uv+=vec2(grain.x-.125,grain.y-.135)*vec2(.044,.137);
    float safe=smoothstep(.0,.052,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
    vec3 soft=texture2D(roadReflectionTex,uv).rgb*.4;
    for(int j=1;j<=2;j++){
      vec2 blur=vec2(0.,float(j)*.006);
      soft+=.15*(texture2D(roadReflectionTex,uv-blur).rgb+texture2D(roadReflectionTex,uv+blur).rgb);
    }
    float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    outgoingLight=mix(outgoingLight,soft,waterFilm*safe*(.125+.6*grazing*grazing)*(.25+.75*film));
   }
   vec2 delta=surfaceCoords-autoFootprint.xy;
   vec2 local=abs(vec2(dot(delta,autoFootprint.zw),dot(delta,vec2(-autoFootprint.w,autoFootprint.z))));
   vec2 ao=local/vec2(1.29,1.995);
   outgoingLight*=1.-.85*(1.-smoothstep(.08,1.04,dot(ao*ao,ao*ao)));
   #include <opaque_fragment>
  `,
      )
  }
  const n = new T.Vector3(),
    origin = new T.Vector3(),
    look = new T.Vector3()
  const plane = new T.Plane(),
    clip = new T.Vector4(),
    q = new T.Vector4()
  let count = 0
  return (p, dt, quality) => {
    position.value.set(p.x, p.z, Math.cos(p.yaw), -Math.sin(p.yaw))
    wet.value = clamp(wet.value + (p.weather === 2 ? dt * 1.38 : -dt * 0.56))
    if (wet.value < 0.002) {
      count = 0
      return
    }
    if (count++ % (low || !quality ? 4 : 2)) return
    const { x, z } = p
    origin.set(x, p.y + 0.022, z)
    n.set(
      (elevation(x - 1, z) - elevation(x + 1, z)) * 0.5,
      1,
      (elevation(x, z - 1) - elevation(x, z + 1)) * 0.5,
    ).normalize()
    mirror.position.copy(camera.position).sub(origin).reflect(n).add(origin)
    mirror.up.set(0, 1, 0).applyQuaternion(camera.quaternion).reflect(n)
    camera.getWorldDirection(look).reflect(n).add(mirror.position)
    mirror.lookAt(look)
    mirror.updateMatrixWorld()
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    vp.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    plane.setFromNormalAndCoplanarPoint(n, origin).applyMatrix4(mirror.matrixWorldInverse)
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
    const a = mirror.projectionMatrix.elements
    q.set((Math.sign(clip.x) + a[8]) / a[0], (Math.sign(clip.y) + a[9]) / a[5], -1, (1 + a[10]) / a[14])
    clip.multiplyScalar(2 / clip.dot(q))
    a[2] = clip.x
    a[6] = clip.y
    a[10] = clip.z + 1
    a[14] = clip.w
    const auto = renderer.shadowMap.autoUpdate,
      dirty = renderer.shadowMap.needsUpdate
    const oldTarget = renderer.getRenderTarget()
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = false
    road.visible = false
    camera.visible = false
    renderer.setRenderTarget(target)
    renderer.render(scene, mirror)
    renderer.setRenderTarget(oldTarget)
    road.visible = true
    camera.visible = true
    renderer.shadowMap.autoUpdate = auto
    renderer.shadowMap.needsUpdate = dirty
  }
}
