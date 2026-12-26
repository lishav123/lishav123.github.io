import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { finish } from './studio.js';

const white = [250, 248, 243];
const ivory = finish(white, .28);
const helmet = finish(white, .26, 0, 4);
const chest = finish(white, .24, 0, 2);
const boot = finish(white, .26, 0, 3);
const glove = finish(white, .24, 0, 5);
const orange = finish([326, 85, 5], .41);
const rubber = finish([31, 31, 34], .16);
const steel = finish([116, 118, 126], .48, .62);
const dark = finish([64, 64, 68], .29, .28);
const glass = finish([12, 14, 21], .22, 0, 1);
const black = finish([5, 6, 11], .06);
const halfPi = Math.PI / 2;

function place(parent, item, x, y, z) {
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}
function group(parent, x, y, z) {
  return place(parent, new Group(), x, y, z);
}
function part(parent, geometry, material, x, y, z) {
  return place(parent, new Mesh(geometry, material), x, y, z);
}

// Superellipsoids keep the shell, visor and joints curved all the way to
// their centers. The analytic normals preserve soft highlights at the seams.
const cache = new Map();
function shell(parent, mat, x, y, z, w, h, d, exponent = 1, segments = 32) {
  const id = [w, h, d, exponent, segments].join();
  if (!cache.has(id)) {
    const positions = [], normals = [], indices = [];
    const power = (a, e) => Math.sign(a) * Math.abs(a) ** e;
    const rows = segments / 2;
    for (let j = 0; j <= rows; j++) {
      const v = Math.PI * (j / rows - .5);
      for (let i = 0; i <= segments; i++) {
        const u = 2 * Math.PI * i / segments;
        const a = Math.cos(v) * Math.cos(u), b = Math.sin(v), c = Math.cos(v) * Math.sin(u);
        positions.push(w * power(a, exponent) / 2, h * power(b, exponent) / 2, d * power(c, exponent) / 2);
        normals.push(power(a, 2-exponent) / w, power(b, 2-exponent) / h, power(c, 2-exponent) / d);
        if (i < segments && j < rows) {
          const k = j * (segments + 1) + i, l = k + segments + 1;
          indices.push(k, l, k + 1, l, l + 1, k + 1);
        }
      }
    }
    const geom = new BufferGeometry();
    geom.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geom.setAttribute('normal', new Float32BufferAttribute(normals, 3));
    geom.normalizeNormals();
    geom.setIndex(indices);
    cache.set(id, geom);
  }
  return part(parent, cache.get(id), mat, x, y, z);
}

function box(parent, mat, x, y, z, w, h, d, radius) {
  return part(parent, new RoundedBoxGeometry(w, h, d, 3, radius), mat, x, y, z);
}

function disk(parent, mat, x, y, z, r, depth, axis = 'y') {
  const item = part(parent, new CylinderGeometry(r, r, depth, 48), mat, x, y, z);
  if (axis === 'x') item.rotation.z = halfPi;
  if (axis === 'z') item.rotation.x = halfPi;
  return item;
}

function brand(parent, x, y, z, scale) {
  const badge = group(parent, x, y, z);
  badge.scale.setScalar(scale);
  box(badge,rubber,-.094,0,0,.059,.22,.024,.006).rotation.z = -.43;
  box(badge,rubber,-.018,0,0,.059,.22,.024,.006).rotation.z = .34;
  box(badge,rubber,.096,0,0,.059,.22,.024,.006).rotation.z = -.43;
  box(badge,rubber,.139,.073,0,.16,.058,.024,.006).rotation.z = 0;
  disk(badge,orange,.208,-.075,0,.035,.024,'z');
}

function makeHead(root) {
  const head = group(root, 0, 1.02, 0);
  shell(head, helmet, 0, 0, 0, 3.06, 2.21, 2.38, .64, 112);
  shell(head, dark, 0, -.04, .615, 2.72, 1.80, 1.53, .7, 96);
  shell(head, rubber, 0, -.04, .677, 2.665, 1.74, 1.47, .705, 96);
  shell(head, glass, 0, -.04, .74, 2.61, 1.68, 1.42, .71, 128);
  for (const side of [-1, 1]) {
    const ear = group(head, 1.446 * side, -.05, -.04);
    ear.rotation.y = side * halfPi;
    disk(ear, rubber, 0,0,0,.58,.18,'z');
    disk(ear, steel, 0,0,.09,.55,.085,'z');
    shell(ear, orange, 0,0,.164,1.06,1.06,.31,.81,64);
    part(ear, new TorusGeometry(.332,.022,12,48),rubber,0,0,.299);
    disk(ear, rubber, 0,0,.30,.332,.029,'z');
    shell(ear, ivory, 0,0,.314,.574,.574,.122,.72,48);
    for (const i of [-1,0,1]) {
      box(ear,dark,i*.093,0,.374,.04,.14+Number(i===0)*.09,.024,.012).rotation.z = -.18;
    }
  }
  const aerial = group(head, -.79,.91,-.12);
  aerial.rotation.z = .29;
  disk(aerial,rubber,0,.024,0,.148,.15);
  disk(aerial,steel,0,.106,0,.10,.082);
  disk(aerial,dark,0,.346,0,.048,.43);
  disk(aerial,rubber,0,.498,0,.09,.069);
  shell(aerial,orange,0,.673,0,.399,.399,.399);
  for (let i = -3; i <= 3; i++) {
    box(head,dark,i*.12,-.12,-1.18,.055,.306,.032,.016);
  }
  return head;
}

function makeArm(root, side) {
  const arm = group(root,side*.84,-.46,0);
  const raised = side === 1;
  arm.rotation.z = raised ? 1.40 : -.73;
  arm.rotation.x = raised ? -.35 : -.24;
  shell(arm, rubber, 0,0,0,.59,.59,.59);
  disk(arm, dark, 0,-.33,0,.199,.47);
  shell(arm, boot,0,-.3,0,.56,.53,.58,.63);
  disk(arm, orange,0,-.501,0,.26,.079);
  shell(arm, rubber,0,-.69,0,.5,.5,.5);
  disk(arm, steel,0,-.69, .197,.134,.052,'z');
  disk(arm, dark,0,-.69, .232,.089,.029,'z');
  const forearm = group(arm,0,-.69,0);
  forearm.rotation.z = raised ? 1.215 : .32;
  forearm.rotation.x = raised ? -.20 : -.7;
  shell(forearm, ivory,0,-.445,0,.64,.742,.65,.71);
  disk(forearm, orange,0,-.7,0,.312,.136);
  disk(forearm, rubber,0,-.822,0,.215,.135);
  const palm = group(forearm,0,-1.094,0);
  if (raised) {
    palm.rotation.z = Math.PI;
    palm.rotation.y = .4;
    shell(palm,rubber,0,0,0,.631,.52,.384,.65);
    shell(palm,dark,0,.012,.115,.52,.38,.17,.61);
    for (let i = -1; i <= 1; i++) {
      const finger = group(palm,.211*i,.189,0);
      finger.rotation.z = -.24*i;
      const length = i === 0 ? .49 : .398;
      shell(finger,rubber,0,length*.4,0,.175,length,.198,.59);
      shell(finger,glove,0,length*.78,0,.19,.31,.205,.68);
    }
    shell(palm,rubber,-.317,.05,.063,.21,.284,.187,.68).rotation.z = .81;
    shell(palm,glove,-.426,.151,.091,.197,.293,.198,.71).rotation.z = .64;
  } else {
    shell(palm,rubber,0,0,0,.517,.458,.458,.74);
    for (let i = -1; i <= 1; i++) {
      shell(palm,dark,i*.169,-.12,.107,.16,.364,.265,.64);
    }
    shell(palm,rubber,.212,.025,.22,.213,.28,.168,.75).rotation.z = .65;
  }
  return forearm;
}

function makeLeg(root, side) {
  const leg = group(root,.438*side,-1.365,0);
  leg.rotation.z = .22 * side;
  leg.rotation.x = side === -1 ? -.83 : -.27;
  shell(leg,rubber,0,-.14,0,.539,.576,.551);
  disk(leg,steel,0,-.321,0,.239,.182);
  shell(leg,boot,0,-.524,0,.678,.543,.71,.77);
  disk(leg,orange,0,-.663,0,.331,.138);
  shell(leg,rubber,0,-.805,.066,.744,.394,.887,.688);
  const shoe = group(leg,0,-.884,.141);
  shoe.rotation.x = .15;
  shell(shoe,ivory,0,0,.026,.779,.5,1.067,.7,48);
  shell(shoe,dark,0,-.163,.034,.771,.273,1.043,.59);
  shell(shoe,rubber,0,-.221,.05,.706,.174,.961,.56);
  for (let j = -2; j <= 2; j++) box(shoe,dark,0,-.307,j*.144,.479,.037,.063,.018);
}

export function makeRobot(scene) {
  const root = group(scene,0,0,0);
  const head = makeHead(root);
  disk(root, rubber,0,-.097,0,.421,.405);
  disk(root,orange,0,-.197,0,.513,.124);
  shell(root,dark,0,-1.23,0,1.54,.596,1.24,.74);
  shell(root,chest,0,-.787,0,1.84,1.386,1.446,.77,72);
  brand(root,0,-.653,.72,1.255);
  for (let i = -1; i <= 1; i++) {
    box(root,i===-1 ? orange : dark,.074*i,-1.117,.668,.043,.102,.026,.012).rotation.x = .32;
  }
  box(root,dark,0,-.802,-.699,1.082,.738,.336,.128);
  for (let i = -2; i <= 2; i++) {
    box(root,black,0,-.8+.1*i,-.869,.679,.054,.036,.017);
  }
  makeArm(root,-1);
  const wave = makeArm(root,1);
  makeLeg(root,-1);
  makeLeg(root,1);
  return { root, head, wave };
}
