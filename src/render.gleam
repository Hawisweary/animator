//// Convert each shape into a list of points called a RenderPath.

import gleam/float
import gleam/int
import shape.{
  type Path, type Point, Arc, Circle, ColorLine, Curve, Line, Point, Polygon,
}

/// One path as canvas.mjs setDrawing consumes it (field by field): the
/// polyline, stroke colour/width, and the start and end times (in tenths of a second)
/// between which the reveal runs — so the renderer's clock needs no shape
/// knowledge.
pub type RenderPath {
  RenderPath(
    points: List(Point),
    thickness: Float,
    color: String,
    start: Float,
    end: Float,
  )
}

// ── The canvas (canvas.mjs) ───────────────────────────────────────────────────

/// Replace the drawing being animated in the page's
/// `<canvas id="animation-canvas">` element. If that element doesn't appear within
/// about 10 seconds, this logs an error to the browser console. This keeps the
/// current time, so a drawing that replaces a finished one appears complete. To
/// animate it from the start, also call reset_clock.
@external(javascript, "./canvas.mjs", "setDrawing")
pub fn set_drawing(paths: List(RenderPath)) -> Nil

/// Set the animation's speed, as a multiple of its normal speed: 1.0 is normal and
/// is where it starts, 0.0 pauses, and a negative rate plays it backward.
/// Time stops at the start of the drawing and when its last path finishes, so
/// playing a finished drawing again takes a call to reset_clock.
@external(javascript, "./canvas.mjs", "setSpeed")
pub fn set_speed(rate: Float) -> Nil

/// Jump the animation back to its start, where the canvas is empty.
@external(javascript, "./canvas.mjs", "resetClock")
pub fn reset_clock() -> Nil

pub fn render_path(path: Path, color: String) -> RenderPath {
  case path.shape {
    Line(a, b) ->
      RenderPath([a, b], path.thickness, color, path.start, path.end)
    ColorLine(a, b, hue) ->
      RenderPath([a, b], path.thickness, hue_color(hue), path.start, path.end)
    Circle(center, radius, hue) ->
      RenderPath(
        arc_points(center, radius, 0.0, 360.0, circle_segments),
        path.thickness,
        hue_color(hue),
        path.start,
        path.end,
      )
    Arc(center, radius, from, to, hue) ->
      RenderPath(
        arc_points(
          center,
          radius,
          int.to_float(from),
          int.to_float(to),
          arc_segments(from, to),
        ),
        path.thickness,
        hue_color(hue),
        path.start,
        path.end,
      )
    // A regular polygon is the same ring as a circle, sampled at only as many
    // points as it has sides. Starting at -90 degrees puts a vertex at the top.
    Polygon(center, radius, sides, hue) ->
      RenderPath(
        arc_points(center, radius, -90.0, 270.0, sides),
        path.thickness,
        hue_color(hue),
        path.start,
        path.end,
      )
    Curve(a, control, b, hue) ->
      RenderPath(
        curve_points(a, control, b),
        path.thickness,
        hue_color(hue),
        path.start,
        path.end,
      )
  }
}

// ── Colour ────────────────────────────────────────────────────────────────────

/// A hue (0-359 around the colour wheel) as a CSS colour. Saturation and
/// lightness are fixed so that every hue stays legible on the dark canvas, and
/// a hue outside the circle wraps around instead of being rejected.
pub fn hue_color(hue: Int) -> String {
  let wrapped = { hue % 360 + 360 } % 360
  "hsl(" <> int.to_string(wrapped) <> ", 80%, 60%)"
}

// ── Curves ────────────────────────────────────────────────────────────────────

// The canvas only draws polylines, so a circle is approximated by a ring of
// this many segments: enough that the corners are invisible at canvas scale,
// few enough that a drawing full of circles stays well inside limits.path_limit
// (each circle is one path, not one path per segment).
const circle_segments = 60

const pi = 3.141592653589793

// gleam/float has no trigonometry, so these come from JavaScript's Math.
@external(javascript, "./math_ffi.mjs", "cos")
fn cos(radians: Float) -> Float

@external(javascript, "./math_ffi.mjs", "sin")
fn sin(radians: Float) -> Float

// ── Fixed-point trigonometry for the draw language ──────────────────────────
//
// The mini-language has no floats, so these scale by 1000: user code writes
// radius * cos(angle) / 1000 to turn an angle into a coordinate. builtins.gleam
// binds them as the language's cos and sin.

/// The cosine of an angle in degrees, scaled by 1000 and rounded.
pub fn cos_degrees(degrees: Int) -> Int {
  scaled(cos(radians(degrees)))
}

/// The sine of an angle in degrees, scaled by 1000 and rounded.
pub fn sin_degrees(degrees: Int) -> Int {
  scaled(sin(radians(degrees)))
}

fn radians(degrees: Int) -> Float {
  int.to_float(degrees) *. pi /. 180.0
}

fn scaled(x: Float) -> Int {
  float.round(x *. 1000.0)
}

// How finely an arc is sampled: about one segment every 6 degrees, so a short
// arc doesn't pay for a whole circle's worth of points, and even a sliver gets
// the two points it needs to exist at all.
fn arc_segments(from: Int, to: Int) -> Int {
  int.max(2, int.absolute_value(to - from) / 6)
}

/// The points along an arc of a circle, from from_deg to to_deg, sampled at
/// segments + 1 points (both ends included). A full 0-360 sweep closes back on
/// its first point, which is what makes a circle a closed ring.
fn arc_points(
  center: Point,
  radius: Float,
  from_deg: Float,
  to_deg: Float,
  segments: Int,
) -> List(Point) {
  sweep(center, radius, from_deg, to_deg, segments, 0)
}

fn sweep(
  center: Point,
  radius: Float,
  from_deg: Float,
  to_deg: Float,
  segments: Int,
  i: Int,
) -> List(Point) {
  case i > segments {
    True -> []
    False -> {
      let t = int.to_float(i) /. int.to_float(segments)
      let angle = { from_deg +. { to_deg -. from_deg } *. t } *. pi /. 180.0
      let p =
        Point(
          center.x +. radius *. cos(angle),
          center.y +. radius *. sin(angle),
        )
      [p, ..sweep(center, radius, from_deg, to_deg, segments, i + 1)]
    }
  }
}

// How finely a bezier is sampled. Curves are short enough on this canvas that a
// fixed count keeps them smooth without measuring their length.
const curve_segments = 40

/// The points along a quadratic bezier from a to b, bent towards control.
fn curve_points(a: Point, control: Point, b: Point) -> List(Point) {
  bezier(a, control, b, 0)
}

fn bezier(a: Point, control: Point, b: Point, i: Int) -> List(Point) {
  case i > curve_segments {
    True -> []
    False -> {
      let t = int.to_float(i) /. int.to_float(curve_segments)
      let u = 1.0 -. t
      // B(t) = u^2*a + 2*u*t*control + t^2*b
      let wa = u *. u
      let wc = 2.0 *. u *. t
      let wb = t *. t
      let p =
        Point(
          wa *. a.x +. wc *. control.x +. wb *. b.x,
          wa *. a.y +. wc *. control.y +. wb *. b.y,
        )
      [p, ..bezier(a, control, b, i + 1)]
    }
  }
}
