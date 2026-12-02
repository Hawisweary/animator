//// Animator -- an application for program-generated drawings.

import builtins
import data.{type Library}
import drawing
import editor
import errors
import gleam/float
import gleam/int
import gleam/list
import gleam/option.{type Option, None, Some}
import gleam/result
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/element/keyed
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://hawisweary.github.io/animator/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = True

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = "https://drive.google.com/file/d/1FKRvaJ5qbXy9T6HtqXqyzmuIXEd_1Joy/view?usp=sharing"

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

/// The code a brand-new drawing starts with.
const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    // The parse or evaluation error to report, if the code is broken.
    error: Option(String),
    // The value passed to the user's draw function, in [0, 100].
    shape_slider: Int,
    // The animation's speed, as a multiple of normal speed.
    speed: Float,
    // Every saved drawing, and which one is open.
    library: Library,
    // Bumped every time the drawing menu is used. The menu's own DOM value
    // follows the user's click, so after one that opens nothing — cancelling
    // the new-drawing prompt — it would still read "+ new drawing…" while a
    // different drawing is open. Keying the menu on this rebuilds it, putting
    // it back in step with the model.
    menu_uses: Int,
  )
}

pub type Msg {
  SetCode(String)

  // Control panel
  SetShapeSlider(Int)
  SetSpeed(Float)
  Replay

  // Drawing library
  OpenDrawing(String)
  AskForNewDrawing
  CreateDrawing(String)

  // Layout controls
  ToggleCode
}

/// The value of the drawing menu's last option, which starts a new drawing
/// instead of opening a saved one. The separators make it a name no drawing can
/// have, since neither character can be typed into the name prompt's text.
pub const new_drawing_option = "\u{001e}new\u{001f}"


// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  // Pick up the library saved by an earlier visit, so a reload loses no code
  // and reopens the same drawing. A browser with nothing saved starts with the
  // examples.
  let library = data.load()
  let source = data.source_of(library, library.open)
  #(
    Model(
      source: source,
      code_open: True,
      error: None,
      shape_slider: 50,
      speed: 1.0,
      library: library,
      menu_uses: 0,
    ),
    // Effects that happen automatically at the start go here.
    effect.batch([
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(source)) }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

/// The colour every path is drawn in.
const stroke_color = "#89ddff"

// Hand the paths to the canvas, restarting the animation from the beginning so
// that the drawing is revealed again after each edit, and at whatever speed the
// speed slider is set to.
fn animate(paths: List(Path), speed: Float) -> Effect(Msg) {
  effect.from(fn(_dispatch) {
    render.set_drawing(list.map(paths, render.render_path(_, stroke_color)))
    render.reset_clock()
    render.set_speed(speed)
  })
}

// Evaluate source at the model's shape-slider value, then record either the
// paths or the error and animate the result. Broken code clears the canvas.
fn show(model: Model, source: String) -> #(Model, Effect(Msg)) {
  case run_source(model.shape_slider, source) {
    Ok(paths) -> #(
      Model(..model, error: None, source: source),
      animate(paths, model.speed),
    )
    Error(msg) -> #(
      Model(..model, error: Some(msg), source: source),
      animate([], model.speed),
    )
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    // After each keystroke in the editor, save the code under the open drawing
    // and evaluate it, reporting any error.
    SetCode(text) -> {
      let library = data.set_open_source(model.library, text)
      data.save(library)
      show(Model(..model, library: library), text)
    }

    // A new shape-slider value is a new argument to draw, so the drawing is
    // rebuilt from the same code.
    SetShapeSlider(n) -> show(Model(..model, shape_slider: n), model.source)

    // Speed takes effect immediately, without restarting the animation.
    SetSpeed(rate) -> #(
      Model(..model, speed: rate),
      effect.from(fn(_dispatch) { render.set_speed(rate) }),
    )

    // Play the current drawing again from its start.
    Replay -> show(model, model.source)

    // Opening a saved drawing loads its code into the editor and animates it,
    // error and all if it no longer parses or evaluates.
    OpenDrawing(name) -> {
      let model = Model(..model, menu_uses: model.menu_uses + 1)
      case name == new_drawing_option {
        True -> #(model, effect.from(fn(dispatch) { dispatch(AskForNewDrawing) }))
        False -> {
          let library = data.open_drawing(model.library, name)
          data.save(library)
          let source = data.source_of(library, name)
          let #(model, animation) = show(Model(..model, library: library), source)
          #(model, effect.batch([editor.mount(source, SetCode), animation]))
        }
      }
    }

    // Ask the browser for a name; "" means the user cancelled.
    AskForNewDrawing -> #(
      model,
      effect.from(fn(dispatch) {
        dispatch(CreateDrawing(data.prompt_drawing_name()))
      }),
    )

    CreateDrawing("") -> #(model, effect.none())

    CreateDrawing(name) -> {
      let library = data.add_drawing(model.library, name, default_code)
      data.save(library)
      let source = data.source_of(library, name)
      let #(model, animation) = show(Model(..model, library: library), source)
      #(model, effect.batch([editor.mount(source, SetCode), animation]))
    }
  }
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    view_anim(model),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("anim-col")], [
    view_controls(model),
    html.div([attr.class("canvas-area")], [
      view_reveal_code(model),
      html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
      view_error(model),
    ]),
  ])
}

// ── Control panel ─────────────────────────────────────────────────────────
//
// The bar above the canvas: which drawing is open, the argument passed to draw,
// and how fast the animation runs.

fn view_controls(model: Model) -> Element(Msg) {
  html.div([attr.class("controls")], [
    keyed.div([attr.class("menu-slot")], [
      #(int.to_string(model.menu_uses), view_drawing_select(model)),
    ]),
    slider(
      "shape-slider",
      "shape",
      int.to_string(model.shape_slider),
      "0",
      "100",
      "1",
      fn(text) { SetShapeSlider(result.unwrap(int.parse(text), 0)) },
    ),
    slider(
      "speed-slider",
      "speed",
      float.to_string(model.speed),
      "-3",
      "3",
      "0.1",
      fn(text) { SetSpeed(parse_speed(text)) },
    ),
    html.span([attr.class("control-reading")], [
      html.text(float.to_string(model.speed) <> "x"),
    ]),
    html.button(
      [
        attr.class("icon-btn"),
        attr.title("Play from the start"),
        event.on_click(Replay),
      ],
      [html.text("↻")],
    ),
  ])
}

// A range input's value arrives as text, and a whole number arrives without a
// decimal point ("-3", not "-3.0"), which float.parse rejects. Fall back to
// reading it as an Int so the ends of the speed slider aren't lost.
fn parse_speed(text: String) -> Float {
  case float.parse(text) {
    Ok(rate) -> rate
    Error(Nil) ->
      case int.parse(text) {
        Ok(rate) -> int.to_float(rate)
        Error(Nil) -> 1.0
      }
  }
}

// One labelled range input. on_input is given the slider's value as text.
fn slider(
  test_id: String,
  label: String,
  value: String,
  min: String,
  max: String,
  step: String,
  on_input: fn(String) -> Msg,
) -> Element(Msg) {
  html.label([attr.class("control")], [
    html.span([attr.class("control-label")], [html.text(label)]),
    html.input([
      attr.attribute("data-test-id", test_id),
      attr.class("control-slider"),
      attr.type_("range"),
      attr.min(min),
      attr.max(max),
      attr.step(step),
      attr.value(value),
      // Both events, so the slider responds while it is being dragged and
      // also when its value is set in one step.
      event.on_input(on_input),
      event.on_change(on_input),
    ]),
  ])
}

// The drawing menu: every saved drawing, then an entry that starts a new one.
fn view_drawing_select(model: Model) -> Element(Msg) {
  let options =
    list.map(model.library.drawings, fn(d) {
      html.option(
        [attr.value(d.name), attr.selected(d.name == model.library.open)],
        d.name,
      )
    })
  html.select(
    [
      attr.attribute("data-test-id", "drawing-select"),
      attr.class("drawing-select"),
      attr.title("Open a drawing"),
      event.on_change(OpenDrawing),
    ],
    list.append(options, [
      html.option([attr.value(new_drawing_option)], "+ new drawing…"),
    ]),
  )
}

// An error banner across the bottom of the animation pane, shown only while the
// user's code fails to parse or evaluate.
fn view_error(model: Model) -> Element(Msg) {
  case model.error {
    None -> element.none()
    Some(msg) ->
      html.div([attr.class("error-banner")], [
        html.span([attr.class("error-label")], [html.text("Error")]),
        html.pre([attr.class("error-message")], [html.text(msg)]),
      ])
  }
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
