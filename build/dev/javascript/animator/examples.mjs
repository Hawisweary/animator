//# sourceMappingURL=examples.mjs.map
import { List$Empty$const as $List$Empty$const, prepend as listPrepend } from "./gleam.mjs";

export const all = /* @__PURE__ */ listPrepend(
  [
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {\n  fan(30, Point(-200, -200))\n}\n\nfn fan(n: Int, start: Point) -> List(Path) {\n  case n > 0 {\n    True -> [Path(Line(start, Point(n * 10, 200)), 0, 30, 3), ..fan(n - 1, start)]\n    False -> []\n  }\n}\n",
  ],
  listPrepend(
    [
      "square_spiral",
      "fn draw(shape_slider: Int) -> List(Path) {\n  let turns = 20 + shape_slider / 4\n  spiral(Point(0, 0), Point(1, 0), 0, turns)\n}\n\nfn spiral(p: Point, d: Point, i: Int, n: Int) -> List(Path) {\n  case i == n {\n    True -> []\n    False -> {\n      let len = { i / 2 + 1 } * 24\n      let q = Point(p.x + d.x * len, p.y + d.y * len)\n      [\n        Path(Line(p, q), i * 3, i * 3 + 3, 3),\n        ..spiral(q, Point(0 - d.y, d.x), i + 1, n)\n      ]\n    }\n  }\n}\n",
    ],
    listPrepend(
      [
        "string_art",
        "fn draw(shape_slider: Int) -> List(Path) {\n  let n = 8 + shape_slider / 10\n  list.flatten([\n    quadrant(1, 1, n, 0),\n    quadrant(-1, 1, n, n + 1),\n    quadrant(-1, -1, n, { n + 1 } * 2),\n    quadrant(1, -1, n, { n + 1 } * 3),\n  ])\n}\n\nfn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {\n  strings(0, sx, sy, n, base)\n}\n\nfn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {\n  case i > n {\n    True -> []\n    False -> {\n      let a = Point(sx * 420 * i / n, 0)\n      let b = Point(0, sy * 420 * { n - i } / n)\n      let t = { base + i } * 2\n      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]\n    }\n  }\n}\n",
      ],
      listPrepend(
        [
          "tree",
          "fn draw(shape_slider: Int) -> List(Path) {\n  let depth = 4 + shape_slider / 20\n  branch(Point(0, 420), Point(0, -220), 0, depth)\n}\n\nfn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {\n  case level == depth {\n    True -> []\n    False -> {\n      let q = Point(p.x + d.x, p.y + d.y)\n      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)\n      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)\n      [\n        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),\n        ..list.append(\n          branch(q, left, level + 1, depth),\n          branch(q, right, level + 1, depth),\n        )\n      ]\n    }\n  }\n}\n",
        ],
        listPrepend(
          [
            "cat",
            "fn draw(shape_slider: Int) -> List(Path) {\n  let shift = { shape_slider - 50 } * 4\n  let fur = 30 + shift\n  let eye = 190 + shift\n  let pink = 340 + shift\n  [\n    Path(Circle(Point(0, -30), 180, fur), 0, 12, 5),\n    Path(Polygon(Point(-120, -172), 70, 3, fur), 12, 18, 5),\n    Path(Polygon(Point(120, -172), 70, 3, fur), 12, 18, 5),\n    Path(Circle(Point(-70, -60), 32, eye), 18, 23, 4),\n    Path(Circle(Point(70, -60), 32, eye), 18, 23, 4),\n    Path(Circle(Point(-70, -60), 9, eye), 23, 25, 7),\n    Path(Circle(Point(70, -60), 9, eye), 23, 25, 7),\n    Path(ColorLine(Point(-22, 10), Point(22, 10), pink), 25, 27, 4),\n    Path(ColorLine(Point(-22, 10), Point(0, 35), pink), 25, 27, 4),\n    Path(ColorLine(Point(22, 10), Point(0, 35), pink), 25, 27, 4),\n    Path(Curve(Point(0, 35), Point(-32, 78), Point(-62, 42), pink), 27, 31, 4),\n    Path(Curve(Point(0, 35), Point(32, 78), Point(62, 42), pink), 27, 31, 4),\n    Path(ColorLine(Point(-60, 18), Point(-235, -10), fur), 31, 36, 3),\n    Path(ColorLine(Point(-60, 34), Point(-245, 36), fur), 31, 36, 3),\n    Path(ColorLine(Point(-60, 50), Point(-232, 82), fur), 31, 36, 3),\n    Path(ColorLine(Point(60, 18), Point(235, -10), fur), 31, 36, 3),\n    Path(ColorLine(Point(60, 34), Point(245, 36), fur), 31, 36, 3),\n    Path(ColorLine(Point(60, 50), Point(232, 82), fur), 31, 36, 3),\n    Path(Curve(Point(-130, 130), Point(-175, 330), Point(-90, 400), fur), 36, 44, 5),\n    Path(Curve(Point(130, 130), Point(175, 330), Point(90, 400), fur), 36, 44, 5),\n    Path(ColorLine(Point(-90, 400), Point(90, 400), fur), 40, 44, 5),\n    Path(Curve(Point(90, 400), Point(305, 425), Point(262, 205), fur), 44, 54, 5),\n  ]\n}\n",
          ],
          $List$Empty$const,
        ),
      ),
    ),
  ),
);
