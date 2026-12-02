//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $option from "../gleam_stdlib/gleam/option.mjs";
import { Some, Option$None$const } from "../gleam_stdlib/gleam/option.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $keyed from "../lustre/lustre/element/keyed.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, error, shape_slider, speed, library, menu_uses) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.error = error;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.library = library;
    this.menu_uses = menu_uses;
  }
}
export const Model$Model = (source, code_open, error, shape_slider, speed, library, menu_uses) =>
  new Model(source, code_open, error, shape_slider, speed, library, menu_uses);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$error = (value) => value.error;
export const Model$Model$2 = (value) => value.error;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$3 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$4 = (value) => value.speed;
export const Model$Model$library = (value) => value.library;
export const Model$Model$5 = (value) => value.library;
export const Model$Model$menu_uses = (value) => value.menu_uses;
export const Model$Model$6 = (value) => value.menu_uses;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SetShapeSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShapeSlider = ($0) => new SetShapeSlider($0);
export const Msg$isSetShapeSlider = (value) => value instanceof SetShapeSlider;
export const Msg$SetShapeSlider$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class Replay extends $CustomType {}
export const Msg$Replay$const = new Replay();
export const Msg$Replay = () => Msg$Replay$const;
export const Msg$isReplay = (value) => value instanceof Replay;

export class OpenDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$OpenDrawing = ($0) => new OpenDrawing($0);
export const Msg$isOpenDrawing = (value) => value instanceof OpenDrawing;
export const Msg$OpenDrawing$0 = (value) => value[0];

export class AskForNewDrawing extends $CustomType {}
export const Msg$AskForNewDrawing$const = new AskForNewDrawing();
export const Msg$AskForNewDrawing = () => Msg$AskForNewDrawing$const;
export const Msg$isAskForNewDrawing = (value) =>
  value instanceof AskForNewDrawing;

export class CreateDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$CreateDrawing = ($0) => new CreateDrawing($0);
export const Msg$isCreateDrawing = (value) => value instanceof CreateDrawing;
export const Msg$CreateDrawing$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

/**
 * The colour every path is drawn in.
 * 
 * @ignore
 */
const stroke_color = "#89ddff";

/**
 * The code a brand-new drawing starts with.
 * 
 * @ignore
 */
const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

/**
 * The value of the drawing menu's last option, which starts a new drawing
 * instead of opening a saved one. The separators make it a name no drawing can
 * have, since neither character can be typed into the name prompt's text.
 */
export const new_drawing_option = "\u{001e}new\u{001f}";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://hawisweary.github.io/animator/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = true;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "https://drive.google.com/file/d/1FKRvaJ5qbXy9T6HtqXqyzmuIXEd_1Joy/view?usp=sharing";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

export function init(_) {
  let library = $data.load();
  let source = $data.source_of(library, library.open);
  return [
    new Model(source, true, Option$None$const, 50, 1.0, library, 0),
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(
          $effect.from((dispatch) => { return dispatch(new SetCode(source)); }),
          $List$Empty$const,
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function animate(paths, speed) {
  return $effect.from(
    (_) => {
      $render.set_drawing(
        $list.map(
          paths,
          (_capture) => { return $render.render_path(_capture, stroke_color); },
        ),
      );
      $render.reset_clock();
      return $render.set_speed(speed);
    },
  );
}

function show(model, source) {
  let $ = run_source(model.shape_slider, source);
  if ($ instanceof Ok) {
    let paths = $[0];
    return [
      new Model(
        source,
        model.code_open,
        Option$None$const,
        model.shape_slider,
        model.speed,
        model.library,
        model.menu_uses,
      ),
      animate(paths, model.speed),
    ];
  } else {
    let msg = $[0];
    return [
      new Model(
        source,
        model.code_open,
        new Some(msg),
        model.shape_slider,
        model.speed,
        model.library,
        model.menu_uses,
      ),
      animate($List$Empty$const, model.speed),
    ];
  }
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let library = $data.set_open_source(model.library, text);
    $data.save(library);
    return show(
      new Model(
        model.source,
        model.code_open,
        model.error,
        model.shape_slider,
        model.speed,
        library,
        model.menu_uses,
      ),
      text,
    );
  } else if (msg instanceof SetShapeSlider) {
    let n = msg[0];
    return show(
      new Model(
        model.source,
        model.code_open,
        model.error,
        n,
        model.speed,
        model.library,
        model.menu_uses,
      ),
      model.source,
    );
  } else if (msg instanceof SetSpeed) {
    let rate = msg[0];
    return [
      new Model(
        model.source,
        model.code_open,
        model.error,
        model.shape_slider,
        rate,
        model.library,
        model.menu_uses,
      ),
      $effect.from((_) => { return $render.set_speed(rate); }),
    ];
  } else if (msg instanceof Replay) {
    return show(model, model.source);
  } else if (msg instanceof OpenDrawing) {
    let name = msg[0];
    let model$1 = new Model(
      model.source,
      model.code_open,
      model.error,
      model.shape_slider,
      model.speed,
      model.library,
      model.menu_uses + 1,
    );
    let $ = name === new_drawing_option;
    if ($) {
      return [
        model$1,
        $effect.from(
          (dispatch) => { return dispatch(Msg$AskForNewDrawing$const); },
        ),
      ];
    } else {
      let library = $data.open_drawing(model$1.library, name);
      $data.save(library);
      let source = $data.source_of(library, name);
      let $1 = show(
        new Model(
          model$1.source,
          model$1.code_open,
          model$1.error,
          model$1.shape_slider,
          model$1.speed,
          library,
          model$1.menu_uses,
        ),
        source,
      );
      let model$2 = $1[0];
      let animation = $1[1];
      return [
        model$2,
        $effect.batch(
          listPrepend(
            $editor.mount(source, (var0) => { return new SetCode(var0); }),
            listPrepend(animation, $List$Empty$const),
          ),
        ),
      ];
    }
  } else if (msg instanceof AskForNewDrawing) {
    return [
      model,
      $effect.from(
        (dispatch) => {
          return dispatch(new CreateDrawing($data.prompt_drawing_name()));
        },
      ),
    ];
  } else if (msg instanceof CreateDrawing) {
    let $ = msg[0];
    if ($ === "") {
      return [model, $effect.none()];
    } else {
      let name = $;
      let library = $data.add_drawing(model.library, name, default_code);
      $data.save(library);
      let source = $data.source_of(library, name);
      let $1 = show(
        new Model(
          model.source,
          model.code_open,
          model.error,
          model.shape_slider,
          model.speed,
          library,
          model.menu_uses,
        ),
        source,
      );
      let model$1 = $1[0];
      let animation = $1[1];
      return [
        model$1,
        $effect.batch(
          listPrepend(
            $editor.mount(source, (var0) => { return new SetCode(var0); }),
            listPrepend(animation, $List$Empty$const),
          ),
        ),
      ];
    }
  } else {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.error,
        model.shape_slider,
        model.speed,
        model.library,
        model.menu_uses,
      ),
      $effect.none(),
    ];
  }
}

function view_error(model) {
  let $ = model.error;
  if ($ instanceof Some) {
    let msg = $[0];
    return $html.div(
      listPrepend($attr.class$("error-banner"), $List$Empty$const),
      listPrepend(
        $html.span(
          listPrepend($attr.class$("error-label"), $List$Empty$const),
          listPrepend($html.text("Error"), $List$Empty$const),
        ),
        listPrepend(
          $html.pre(
            listPrepend($attr.class$("error-message"), $List$Empty$const),
            listPrepend($html.text(msg), $List$Empty$const),
          ),
          $List$Empty$const,
        ),
      ),
    );
  } else {
    return $element.none();
  }
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function parse_speed(text) {
  let $ = $float.parse(text);
  if ($ instanceof Ok) {
    let rate = $[0];
    return rate;
  } else {
    let $1 = $int.parse(text);
    if ($1 instanceof Ok) {
      let rate = $1[0];
      return $int.to_float(rate);
    } else {
      return 1.0;
    }
  }
}

function slider(test_id, label, value, min, max, step, on_input) {
  return $html.label(
    listPrepend($attr.class$("control"), $List$Empty$const),
    listPrepend(
      $html.span(
        listPrepend($attr.class$("control-label"), $List$Empty$const),
        listPrepend($html.text(label), $List$Empty$const),
      ),
      listPrepend(
        $html.input(
          listPrepend(
            $attr.attribute("data-test-id", test_id),
            listPrepend(
              $attr.class$("control-slider"),
              listPrepend(
                $attr.type_("range"),
                listPrepend(
                  $attr.min(min),
                  listPrepend(
                    $attr.max(max),
                    listPrepend(
                      $attr.step(step),
                      listPrepend(
                        $attr.value(value),
                        listPrepend(
                          $event.on_input(on_input),
                          listPrepend(
                            $event.on_change(on_input),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function view_drawing_select(model) {
  let options = $list.map(
    model.library.drawings,
    (d) => {
      return $html.option(
        listPrepend(
          $attr.value(d.name),
          listPrepend(
            $attr.selected(d.name === model.library.open),
            $List$Empty$const,
          ),
        ),
        d.name,
      );
    },
  );
  return $html.select(
    listPrepend(
      $attr.attribute("data-test-id", "drawing-select"),
      listPrepend(
        $attr.class$("drawing-select"),
        listPrepend(
          $attr.title("Open a drawing"),
          listPrepend(
            $event.on_change((var0) => { return new OpenDrawing(var0); }),
            $List$Empty$const,
          ),
        ),
      ),
    ),
    $list.append(
      options,
      listPrepend(
        $html.option(
          listPrepend($attr.value(new_drawing_option), $List$Empty$const),
          "+ new drawing…",
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function view_controls(model) {
  return $html.div(
    listPrepend($attr.class$("controls"), $List$Empty$const),
    listPrepend(
      $keyed.div(
        listPrepend($attr.class$("menu-slot"), $List$Empty$const),
        listPrepend(
          [$int.to_string(model.menu_uses), view_drawing_select(model)],
          $List$Empty$const,
        ),
      ),
      listPrepend(
        slider(
          "shape-slider",
          "shape",
          $int.to_string(model.shape_slider),
          "0",
          "100",
          "1",
          (text) => {
            return new SetShapeSlider($result.unwrap($int.parse(text), 0));
          },
        ),
        listPrepend(
          slider(
            "speed-slider",
            "speed",
            $float.to_string(model.speed),
            "-3",
            "3",
            "0.1",
            (text) => { return new SetSpeed(parse_speed(text)); },
          ),
          listPrepend(
            $html.span(
              listPrepend($attr.class$("control-reading"), $List$Empty$const),
              listPrepend(
                $html.text($float.to_string(model.speed) + "x"),
                $List$Empty$const,
              ),
            ),
            listPrepend(
              $html.button(
                listPrepend(
                  $attr.class$("icon-btn"),
                  listPrepend(
                    $attr.title("Play from the start"),
                    listPrepend(
                      $event.on_click(Msg$Replay$const),
                      $List$Empty$const,
                    ),
                  ),
                ),
                listPrepend($html.text("↻"), $List$Empty$const),
              ),
              $List$Empty$const,
            ),
          ),
        ),
      ),
    ),
  );
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("anim-col"), $List$Empty$const),
    listPrepend(
      view_controls(model),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("canvas-area"), $List$Empty$const),
          listPrepend(
            view_reveal_code(model),
            listPrepend(
              $html.canvas(
                listPrepend(
                  $attr.id("animation-canvas"),
                  listPrepend($attr.class$("canvas"), $List$Empty$const),
                ),
              ),
              listPrepend(view_error(model), $List$Empty$const),
            ),
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      390,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 13215,
        end: 13264,
        pattern_start: 13226,
        pattern_end: 13231
      }
    )
  }
  return undefined;
}
