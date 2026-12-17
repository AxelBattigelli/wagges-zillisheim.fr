export type LatLng = [number, number];

type Edge = { to: string; meters: number };

const METERS_PER_DEGREE = 111_320;

function keyOf(point: LatLng) {
  return `${point[0].toFixed(6)},${point[1].toFixed(6)}`;
}

function meters(a: LatLng, b: LatLng) {
  const lat = ((a[0] + b[0]) / 2) * (Math.PI / 180);
  const dy = (b[0] - a[0]) * METERS_PER_DEGREE;
  const dx = (b[1] - a[1]) * METERS_PER_DEGREE * Math.cos(lat);
  return Math.hypot(dx, dy);
}

function project(a: LatLng, b: LatLng, point: LatLng) {
  const lat = (a[0] * Math.PI) / 180;
  const scaleX = METERS_PER_DEGREE * Math.cos(lat);
  const bx = (b[1] - a[1]) * scaleX;
  const by = (b[0] - a[0]) * METERS_PER_DEGREE;
  const px = (point[1] - a[1]) * scaleX;
  const py = (point[0] - a[0]) * METERS_PER_DEGREE;
  const length2 = bx * bx + by * by;
  const t = length2 === 0 ? 0 : Math.min(1, Math.max(0, (px * bx + py * by) / length2));
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] as LatLng;
}

function unlink(adj: Map<string, Edge[]>, from: string, to: string) {
  const edges = adj.get(from);
  if (!edges) return;
  adj.set(
    from,
    edges.filter((edge) => edge.to !== to),
  );
}

function link(adj: Map<string, Edge[]>, from: string, to: string, length: number) {
  const edges = adj.get(from) ?? [];
  edges.push({ to, meters: length });
  adj.set(from, edges);
}

/** Relie des points de passage en suivant le réseau de rues local. */
export function followStreets(waypoints: LatLng[], streets: LatLng[][]): LatLng[] {
  if (waypoints.length === 0 || streets.length === 0) return waypoints;

  const coord = new Map<string, LatLng>();
  const adj = new Map<string, Edge[]>();

  for (const street of streets) {
    for (let index = 0; index < street.length - 1; index += 1) {
      const start = street[index];
      const end = street[index + 1];
      const startKey = keyOf(start);
      const endKey = keyOf(end);
      if (startKey === endKey) continue;
      coord.set(startKey, start);
      coord.set(endKey, end);
      const length = meters(start, end);
      link(adj, startKey, endKey, length);
      link(adj, endKey, startKey, length);
    }
  }

  const segments: [string, string][] = [];
  for (const [startKey, edges] of adj) {
    for (const edge of edges) {
      if (startKey < edge.to) segments.push([startKey, edge.to]);
    }
  }

  function snap(point: LatLng) {
    let best = Infinity;
    let nearest = point;
    let segment: [string, string] | null = null;

    for (const [startKey, endKey] of segments) {
      const start = coord.get(startKey);
      const end = coord.get(endKey);
      if (!start || !end) continue;
      const projected = project(start, end, point);
      const distance = meters(point, projected);
      if (distance < best) {
        best = distance;
        nearest = projected;
        segment = [startKey, endKey];
      }
    }

    if (!segment) return keyOf(point);
    const [startKey, endKey] = segment;
    const start = coord.get(startKey)!;
    const end = coord.get(endKey)!;
    if (meters(nearest, start) < 2) return startKey;
    if (meters(nearest, end) < 2) return endKey;

    const midKey = keyOf(nearest);
    if (coord.has(midKey)) return midKey;

    coord.set(midKey, nearest);
    unlink(adj, startKey, endKey);
    unlink(adj, endKey, startKey);
    const splitAt = segments.findIndex(
      ([from, to]) =>
        (from === startKey && to === endKey) || (from === endKey && to === startKey),
    );
    if (splitAt >= 0) segments.splice(splitAt, 1);
    const toStart = meters(start, nearest);
    const toEnd = meters(nearest, end);
    link(adj, startKey, midKey, toStart);
    link(adj, midKey, startKey, toStart);
    link(adj, midKey, endKey, toEnd);
    link(adj, endKey, midKey, toEnd);
    segments.push([startKey < midKey ? startKey : midKey, startKey < midKey ? midKey : startKey]);
    segments.push([endKey < midKey ? endKey : midKey, endKey < midKey ? midKey : endKey]);
    return midKey;
  }

  function shortest(from: string, to: string) {
    const distance = new Map<string, number>([[from, 0]]);
    const previous = new Map<string, string>();
    const pending = new Set(coord.keys());

    while (pending.size > 0) {
      let current: string | null = null;
      let best = Infinity;
      for (const candidate of pending) {
        const value = distance.get(candidate);
        if (value !== undefined && value < best) {
          best = value;
          current = candidate;
        }
      }
      if (current === null || current === to) break;
      pending.delete(current);
      for (const edge of adj.get(current) ?? []) {
        const next = best + edge.meters;
        if (next < (distance.get(edge.to) ?? Infinity)) {
          distance.set(edge.to, next);
          previous.set(edge.to, current);
        }
      }
    }

    if (!previous.has(to) && from !== to) return null;
    const path = [to];
    while (path[path.length - 1] !== from) {
      const prior = previous.get(path[path.length - 1]);
      if (!prior) return null;
      path.push(prior);
    }
    path.reverse();
    return path;
  }

  const snapped = waypoints.map(snap);
  const line: LatLng[] = [];
  for (let index = 0; index < snapped.length - 1; index += 1) {
    const path = shortest(snapped[index], snapped[index + 1]);
    if (!path) continue;
    const points = path.map((id) => coord.get(id)!);
    if (line.length > 0 && keyOf(line[line.length - 1]) === keyOf(points[0])) {
      line.push(...points.slice(1));
    } else {
      line.push(...points);
    }
  }

  return line.length > 0 ? line : waypoints;
}
