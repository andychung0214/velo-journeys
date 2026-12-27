import * as T from 'three';
import { clamp, distance, RouteId, routes } from './ride';
function pathFor({ heading: turn, elevation, grade }: (typeof routes)[RouteId]) {
  const samples = Array.from({ length: distance + 450 }, () => new T.Vector3());
  for (let i = 1; i < samples.length; i++) {
    const a = turn(i - 100.5);
    samples[i].copy(samples[i - 1]).add(new T.Vector3(Math.sin(a), 0, -Math.cos(a)));
  }

  function point(s: number, x = 0, y = 0, target = new T.Vector3()) {
    const c = clamp(s + 100, 0, samples.length - 2),
      i = Math.floor(c);
    const p = target.lerpVectors(samples[i], samples[i + 1], c - i);
    const a = turn(s);
    p.x += x * Math.cos(a);
    p.z += x * Math.sin(a);
    p.y = elevation(s) + y;
    return p;
  }

  function place<O extends T.Object3D>(o: O, s: number, x = 0, y = 0, angle = 0, tilt = false) {
    point(s, x, y, o.position);
    o.rotation.set(tilt ? Math.atan(grade(s)) : 0, -turn(s), 0, 'YXZ');
    if (angle) o.rotateY(angle);
    return o;
  }

  return { point, place };
}
export const paths = {
  kyoto: pathFor(routes.kyoto),
  okinawa: pathFor(routes.okinawa),
  london: pathFor(routes.london),
  iceland: pathFor(routes.iceland),
  france: pathFor(routes.france),
  taipei: pathFor(routes.taipei),
};
