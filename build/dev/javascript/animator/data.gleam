//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.

import examples
import gleam/list
import gleam/result
import gleam/string

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

// ── The drawing library ───────────────────────────────────────────────────────


/// One saved drawing: its name and the source of its draw function.
pub type Drawing {
  Drawing(name: String, source: String)
}

/// Every saved drawing, plus the name of the one currently open.
pub type Library {
  Library(drawings: List(Drawing), open: String)
}

// Everything is kept under this one localStorage key.
const storage_key = "animator-library"

// The library is stored as plain text so that the code the user typed appears
// in localStorage verbatim, with no escaping: the first line is the name of the
// open drawing, and each drawing after it is its name, a unit separator, and
// its source. These two control characters can't be typed into the editor, so
// no source can contain them.
const record_separator = "\u{001e}"

const unit_separator = "\u{001f}"

fn encode(library: Library) -> String {
  library.drawings
  |> list.map(fn(d) { d.name <> unit_separator <> d.source })
  |> list.prepend(library.open)
  |> string.join(record_separator)
}

fn decode(text: String) -> Result(Library, Nil) {
  case string.split(text, record_separator) {
    [open, ..records] -> {
      let drawings =
        list.filter_map(records, fn(record) {
          case string.split_once(record, unit_separator) {
            Ok(#(name, source)) -> Ok(Drawing(name, source))
            Error(Nil) -> Error(Nil)
          }
        })
      case drawings {
        [] -> Error(Nil)
        _ -> Ok(Library(drawings, open))
      }
    }
    [] -> Error(Nil)
  }
}

/// The library every browser starts with: the example drawings, with the first
/// one open.
pub fn starting_library() -> Library {
  let drawings =
    list.map(examples.all, fn(pair) { Drawing(pair.0, pair.1) })
  let open = case drawings {
    [first, ..] -> first.name
    [] -> ""
  }
  Library(drawings, open)
}

/// The library saved in localStorage, or the examples if nothing valid is
/// saved there.
pub fn load() -> Library {
  storage_get(storage_key)
  |> result.try(decode)
  |> result.unwrap(starting_library())
}

/// Write the whole library back to localStorage.
pub fn save(library: Library) -> Nil {
  storage_set(storage_key, encode(library))
}

/// The source of the named drawing, or "" if the library has no such drawing.
pub fn source_of(library: Library, name: String) -> String {
  case list.find(library.drawings, fn(d) { d.name == name }) {
    Ok(drawing) -> drawing.source
    Error(Nil) -> ""
  }
}

/// Replace the source of the open drawing. A library with no open drawing is
/// returned unchanged.
pub fn set_open_source(library: Library, source: String) -> Library {
  Library(
    ..library,
    drawings: list.map(library.drawings, fn(d) {
      case d.name == library.open {
        True -> Drawing(..d, source: source)
        False -> d
      }
    }),
  )
}

/// Open an existing drawing by name.
pub fn open_drawing(library: Library, name: String) -> Library {
  Library(..library, open: name)
}

/// Add an empty drawing under name and open it. A name already in the library
/// is just opened instead, so nothing saved is ever overwritten.
pub fn add_drawing(library: Library, name: String, source: String) -> Library {
  case list.any(library.drawings, fn(d) { d.name == name }) {
    True -> open_drawing(library, name)
    False ->
      Library(
        drawings: list.append(library.drawings, [Drawing(name, source)]),
        open: name,
      )
  }
}
