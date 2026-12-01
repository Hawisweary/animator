//# sourceMappingURL=render.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import {
  setDrawing as set_drawing,
  setSpeed as set_speed,
  resetClock as reset_clock,
} from "./canvas.mjs";
import {
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideFloat,
} from "./gleam.mjs";
import { sin, cos } from "./math_ffi.mjs";
import * as $shape from "./shape.mjs";
import { Arc, Circle, ColorLine, Curve, Line, Point, Polygon } from "./shape.mjs";

export { reset_clock, set_drawing, set_speed };

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, start, end) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.start = start;
    this.end = end;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, start, end) =>
  new RenderPath(points, thickness, color, start, end);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$3 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$4 = (value) => value.end;

const curve_segments = 40;

const pi = 3.141592653589793;

const circle_segments = 60;

/**
 * A hue (0-359 around the colour wheel) as a CSS colour. Saturation and
 * lightness are fixed so that every hue stays legible on the dark canvas, and
 * a hue outside the circle wraps around instead of being rejected.
 */
export function hue_color(hue) {
  let wrapped = ((hue % 360) + 360) % 360;
  return ("hsl(" + $int.to_string(wrapped)) + ", 80%, 60%)";
}

function bezier(a, control, b, i) {
  let $ = i > curve_segments;
  if ($) {
    return $List$Empty$const;
  } else {
    let t = divideFloat($int.to_float(i), $int.to_float(curve_segments));
    let u = 1.0 - t;
    let wa = u * u;
    let wc = (2.0 * u) * t;
    let wb = t * t;
    let p = new Point(
      ((wa * a.x) + (wc * control.x)) + (wb * b.x),
      ((wa * a.y) + (wc * control.y)) + (wb * b.y),
    );
    return listPrepend(p, bezier(a, control, b, i + 1));
  }
}

/**
 * The points along a quadratic bezier from a to b, bent towards control.
 * 
 * @ignore
 */
function curve_points(a, control, b) {
  return bezier(a, control, b, 0);
}

function sweep(center, radius, from_deg, to_deg, segments, i) {
  let $ = i > segments;
  if ($) {
    return $List$Empty$const;
  } else {
    let t = divideFloat($int.to_float(i), $int.to_float(segments));
    let angle = (((from_deg + ((to_deg - from_deg) * t)) * pi)) / 180.0;
    let p = new Point(
      center.x + (radius * cos(angle)),
      center.y + (radius * sin(angle)),
    );
    return listPrepend(
      p,
      sweep(center, radius, from_deg, to_deg, segments, i + 1),
    );
  }
}

/**
 * The points along an arc of a circle, from from_deg to to_deg, sampled at
 * segments + 1 points (both ends included). A full 0-360 sweep closes back on
 * its first point, which is what makes a circle a closed ring.
 * 
 * @ignore
 */
function arc_points(center, radius, from_deg, to_deg, segments) {
  return sweep(center, radius, from_deg, to_deg, segments, 0);
}

function arc_segments(from, to) {
  return $int.max(2, globalThis.Math.trunc($int.absolute_value(to - from) / 6));
}

export function render_path(path, color) {
  let $ = path.shape;
  if ($ instanceof Line) {
    let a = $.start;
    let b = $.end;
    return new RenderPath(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
      path.thickness,
      color,
      path.start,
      path.end,
    );
  } else if ($ instanceof ColorLine) {
    let a = $.start;
    let b = $.end;
    let hue = $.hue;
    return new RenderPath(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
      path.thickness,
      hue_color(hue),
      path.start,
      path.end,
    );
  } else if ($ instanceof Circle) {
    let center = $.center;
    let radius = $.radius;
    let hue = $.hue;
    return new RenderPath(
      arc_points(center, radius, 0.0, 360.0, circle_segments),
      path.thickness,
      hue_color(hue),
      path.start,
      path.end,
    );
  } else if ($ instanceof Arc) {
    let center = $.center;
    let radius = $.radius;
    let from = $.from;
    let to = $.to;
    let hue = $.hue;
    return new RenderPath(
      arc_points(
        center,
        radius,
        $int.to_float(from),
        $int.to_float(to),
        arc_segments(from, to),
      ),
      path.thickness,
      hue_color(hue),
      path.start,
      path.end,
    );
  } else if ($ instanceof Polygon) {
    let center = $.center;
    let radius = $.radius;
    let sides = $.sides;
    let hue = $.hue;
    return new RenderPath(
      arc_points(center, radius, -90.0, 270.0, sides),
      path.thickness,
      hue_color(hue),
      path.start,
      path.end,
    );
  } else {
    let a = $.start;
    let control = $.control;
    let b = $.end;
    let hue = $.hue;
    return new RenderPath(
      curve_points(a, control, b),
      path.thickness,
      hue_color(hue),
      path.start,
      path.end,
    );
  }
}

function radians(degrees) {
  return (($int.to_float(degrees) * pi)) / 180.0;
}

function scaled(x) {
  return $float.round(x * 1000.0);
}

/**
 * The cosine of an angle in degrees, scaled by 1000 and rounded.
 */
export function cos_degrees(degrees) {
  return scaled(cos(radians(degrees)));
}

/**
 * The sine of an angle in degrees, scaled by 1000 and rounded.
 */
export function sin_degrees(degrees) {
  return scaled(sin(radians(degrees)));
}
