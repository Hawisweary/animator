//// The drawing Path types produced by the evaluator and rendered by the
//// animator.
////
//// The canvas maps a 1000-wide box centred on the origin onto its full size, and
//// x, y, and thickness are all in those units.

/// A point in world coordinates.
pub type Point {
  Point(x: Float, y: Float)
}

pub type Shape {
  Line(start: Point, end: Point)
  ColorLine(start: Point, end: Point, hue: Int)
  // A circle drawn as a closed ring of points, so the renderer still only ever
  // draws polylines. The reveal runs around the ring, like a compass sweep.
  Circle(center: Point, radius: Float, hue: Int)
  // A slice of a circle's rim, from one angle to another in degrees. 0 points
  // right and angles grow clockwise, since y grows downward on the canvas.
  Arc(center: Point, radius: Float, from: Int, to: Int, hue: Int)
  // A regular polygon with its first vertex at the top, inscribed in the
  // circle of this radius.
  Polygon(center: Point, radius: Float, sides: Int, hue: Int)
  // A quadratic bezier: it leaves start towards control and arrives at end
  // from the same direction, without passing through control itself.
  Curve(start: Point, control: Point, end: Point, hue: Int)
}

pub type Path {
  // start and end are the times (in tenths of a second) between which the path is
  // drawn: the reveal runs linearly from nothing at start to the complete shape at
  // end. A path with end <= start appears complete the moment it starts.
  Path(shape: Shape, start: Float, end: Float, thickness: Float)
}
