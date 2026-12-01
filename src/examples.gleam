//// The drawings that a browser with no saved library starts with: each one's
//// name and source.

pub const all = [
  #(
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {
  fan(30, Point(-200, -200))
}

fn fan(n: Int, start: Point) -> List(Path) {
  case n > 0 {
    True -> [Path(Line(start, Point(n * 10, 200)), 0, 30, 3), ..fan(n - 1, start)]
    False -> []
  }
}
",
  ),
  #(
    "square_spiral",
    "fn draw(shape_slider: Int) -> List(Path) {
  let turns = 20 + shape_slider / 4
  spiral(Point(0, 0), Point(1, 0), 0, turns)
}

fn spiral(p: Point, d: Point, i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let len = { i / 2 + 1 } * 24
      let q = Point(p.x + d.x * len, p.y + d.y * len)
      [
        Path(Line(p, q), i * 3, i * 3 + 3, 3),
        ..spiral(q, Point(0 - d.y, d.x), i + 1, n)
      ]
    }
  }
}
",
  ),
  #(
    "string_art",
    "fn draw(shape_slider: Int) -> List(Path) {
  let n = 8 + shape_slider / 10
  list.flatten([
    quadrant(1, 1, n, 0),
    quadrant(-1, 1, n, n + 1),
    quadrant(-1, -1, n, { n + 1 } * 2),
    quadrant(1, -1, n, { n + 1 } * 3),
  ])
}

fn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  strings(0, sx, sy, n, base)
}

fn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  case i > n {
    True -> []
    False -> {
      let a = Point(sx * 420 * i / n, 0)
      let b = Point(0, sy * 420 * { n - i } / n)
      let t = { base + i } * 2
      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]
    }
  }
}
",
  ),
  #(
    "tree",
    "fn draw(shape_slider: Int) -> List(Path) {
  let depth = 4 + shape_slider / 20
  branch(Point(0, 420), Point(0, -220), 0, depth)
}

fn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {
  case level == depth {
    True -> []
    False -> {
      let q = Point(p.x + d.x, p.y + d.y)
      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)
      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)
      [
        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),
        ..list.append(
          branch(q, left, level + 1, depth),
          branch(q, right, level + 1, depth),
        )
      ]
    }
  }
}
",
  ),
  #(
    "cat",
    "fn draw(shape_slider: Int) -> List(Path) {
  let shift = { shape_slider - 50 } * 4
  let fur = 30 + shift
  let eye = 190 + shift
  let pink = 340 + shift
  [
    Path(Circle(Point(0, -30), 180, fur), 0, 12, 5),
    Path(Polygon(Point(-120, -172), 70, 3, fur), 12, 18, 5),
    Path(Polygon(Point(120, -172), 70, 3, fur), 12, 18, 5),
    Path(Circle(Point(-70, -60), 32, eye), 18, 23, 4),
    Path(Circle(Point(70, -60), 32, eye), 18, 23, 4),
    Path(Circle(Point(-70, -60), 9, eye), 23, 25, 7),
    Path(Circle(Point(70, -60), 9, eye), 23, 25, 7),
    Path(ColorLine(Point(-22, 10), Point(22, 10), pink), 25, 27, 4),
    Path(ColorLine(Point(-22, 10), Point(0, 35), pink), 25, 27, 4),
    Path(ColorLine(Point(22, 10), Point(0, 35), pink), 25, 27, 4),
    Path(Curve(Point(0, 35), Point(-32, 78), Point(-62, 42), pink), 27, 31, 4),
    Path(Curve(Point(0, 35), Point(32, 78), Point(62, 42), pink), 27, 31, 4),
    Path(ColorLine(Point(-60, 18), Point(-235, -10), fur), 31, 36, 3),
    Path(ColorLine(Point(-60, 34), Point(-245, 36), fur), 31, 36, 3),
    Path(ColorLine(Point(-60, 50), Point(-232, 82), fur), 31, 36, 3),
    Path(ColorLine(Point(60, 18), Point(235, -10), fur), 31, 36, 3),
    Path(ColorLine(Point(60, 34), Point(245, 36), fur), 31, 36, 3),
    Path(ColorLine(Point(60, 50), Point(232, 82), fur), 31, 36, 3),
    Path(Curve(Point(-130, 130), Point(-175, 330), Point(-90, 400), fur), 36, 44, 5),
    Path(Curve(Point(130, 130), Point(175, 330), Point(90, 400), fur), 36, 44, 5),
    Path(ColorLine(Point(-90, 400), Point(90, 400), fur), 40, 44, 5),
    Path(Curve(Point(90, 400), Point(305, 425), Point(262, 205), fur), 44, 54, 5),
  ]
}
",
  ),
]
