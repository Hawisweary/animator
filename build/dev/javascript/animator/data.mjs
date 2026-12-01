//# sourceMappingURL=data.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

export class Drawing extends $CustomType {
  constructor(name, source) {
    super();
    this.name = name;
    this.source = source;
  }
}
export const Drawing$Drawing = (name, source) => new Drawing(name, source);
export const Drawing$isDrawing = (value) => value instanceof Drawing;
export const Drawing$Drawing$name = (value) => value.name;
export const Drawing$Drawing$0 = (value) => value.name;
export const Drawing$Drawing$source = (value) => value.source;
export const Drawing$Drawing$1 = (value) => value.source;

export class Library extends $CustomType {
  constructor(drawings, open) {
    super();
    this.drawings = drawings;
    this.open = open;
  }
}
export const Library$Library = (drawings, open) => new Library(drawings, open);
export const Library$isLibrary = (value) => value instanceof Library;
export const Library$Library$drawings = (value) => value.drawings;
export const Library$Library$0 = (value) => value.drawings;
export const Library$Library$open = (value) => value.open;
export const Library$Library$1 = (value) => value.open;

const record_separator = "\u{001e}";

const unit_separator = "\u{001f}";

const storage_key = "animator-library";

function encode(library) {
  let _pipe = library.drawings;
  let _pipe$1 = $list.map(
    _pipe,
    (d) => { return (d.name + unit_separator) + d.source; },
  );
  let _pipe$2 = $list.prepend(_pipe$1, library.open);
  return $string.join(_pipe$2, record_separator);
}

function decode(text) {
  let $ = $string.split(text, record_separator);
  if ($ instanceof $Empty) {
    return new Error(undefined);
  } else {
    let open = $.head;
    let records = $.tail;
    let drawings = $list.filter_map(
      records,
      (record) => {
        let $1 = $string.split_once(record, unit_separator);
        if ($1 instanceof Ok) {
          let name = $1[0][0];
          let source = $1[0][1];
          return new Ok(new Drawing(name, source));
        } else {
          return $1;
        }
      },
    );
    if (drawings instanceof $Empty) {
      return new Error(undefined);
    } else {
      return new Ok(new Library(drawings, open));
    }
  }
}

/**
 * The library every browser starts with: the example drawings, with the first
 * one open.
 */
export function starting_library() {
  let drawings = $list.map(
    $examples.all,
    (pair) => { return new Drawing(pair[0], pair[1]); },
  );
  let _block;
  if (drawings instanceof $Empty) {
    _block = "";
  } else {
    let first = drawings.head;
    _block = first.name;
  }
  let open = _block;
  return new Library(drawings, open);
}

/**
 * The library saved in localStorage, or the examples if nothing valid is
 * saved there.
 */
export function load() {
  let _pipe = storage_get(storage_key);
  let _pipe$1 = $result.try$(_pipe, decode);
  return $result.unwrap(_pipe$1, starting_library());
}

/**
 * Write the whole library back to localStorage.
 */
export function save(library) {
  return storage_set(storage_key, encode(library));
}

/**
 * The source of the named drawing, or "" if the library has no such drawing.
 */
export function source_of(library, name) {
  let $ = $list.find(library.drawings, (d) => { return d.name === name; });
  if ($ instanceof Ok) {
    let drawing = $[0];
    return drawing.source;
  } else {
    return "";
  }
}

/**
 * Replace the source of the open drawing. A library with no open drawing is
 * returned unchanged.
 */
export function set_open_source(library, source) {
  return new Library(
    $list.map(
      library.drawings,
      (d) => {
        let $ = d.name === library.open;
        if ($) {
          return new Drawing(d.name, source);
        } else {
          return d;
        }
      },
    ),
    library.open,
  );
}

/**
 * Open an existing drawing by name.
 */
export function open_drawing(library, name) {
  return new Library(library.drawings, name);
}

/**
 * Add an empty drawing under name and open it. A name already in the library
 * is just opened instead, so nothing saved is ever overwritten.
 */
export function add_drawing(library, name, source) {
  let $ = $list.any(library.drawings, (d) => { return d.name === name; });
  if ($) {
    return open_drawing(library, name);
  } else {
    return new Library(
      $list.append(
        library.drawings,
        listPrepend(new Drawing(name, source), $List$Empty$const),
      ),
      name,
    );
  }
}
