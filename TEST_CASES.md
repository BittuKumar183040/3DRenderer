# Test cases

Run all automated checks with `npm test`. The suite has 325 test cases in 81 files. All pass.

| # | Area | Test case |
|---|---|---|
| 1 | App | shows the home screen at the root path |
| 2 | App | opens the studio and changes the URL |
| 3 | App | leaves the studio back to the home screen |
| 4 | App | treats a trailing slash on the studio path as the studio |
| 5 | App | opens the viewer after a file is chosen |
| 6 | App | leaves the viewer back to the home screen |
| 7 | App | follows browser back and forward navigation |
| 8 | App | follows a popstate to the studio from a fresh mount |
| 9 | App | removes the is-viewing body class on unmount |
| 10 | App | blocks the browser context menu |
| 11 | CursorMenu | starts closed and opens from the trigger |
| 12 | CursorMenu | shows the cursor position with two decimals |
| 13 | CursorMenu | runs the reset action and closes the menu |
| 14 | CursorMenu | runs the snap to selection action when snapping is allowed |
| 15 | CursorMenu | disables Move to selection when there is no selection |
| 16 | CursorMenu | runs the snap to view centre action |
| 17 | CursorMenu | shows and toggles the cursor visibility |
| 18 | CursorMenu | shows the cursor as hidden when visible is false |
| 19 | CursorMenu | closes on Escape |
| 20 | CursorMenu | closes when the user clicks outside |
| 21 | CursorMenu | stays open when the user clicks inside the menu |
| 22 | ExportMenu | starts closed and opens from the trigger |
| 23 | ExportMenu | offers every export format |
| 24 | ExportMenu | shows the scope and object count |
| 25 | ExportMenu | uses the singular for one object |
| 26 | ExportMenu | disables every format when there is nothing to export |
| 27 | ExportMenu | exports the objects and reports the saved filename |
| 28 | ExportMenu | reports an export failure and keeps the menu open |
| 29 | ExportMenu | disables the formats while an export is running |
| 30 | ExportMenu | ignores a second export while one is running |
| 31 | ExportMenu | shows the viewport capture only when asked |
| 32 | ExportMenu | captures the viewport as a PNG |
| 33 | ExportMenu | reports a capture failure |
| 34 | ExportMenu | closes on Escape |
| 35 | ExportMenu | closes when the user clicks outside |
| 36 | ExportMenu | stays open when the user clicks inside the menu |
| 37 | ExportMenu | uses the requested label and opening direction |
| 38 | LightSection | renders nothing for an object without a light |
| 39 | LightSection | shows the type, colour and intensity of a point lamp |
| 40 | LightSection | changes the light colour |
| 41 | LightSection | changes the light intensity and shows the new value |
| 42 | LightSection | shows distance and decay for point and spot lamps |
| 43 | LightSection | changes the spot angle and penumbra |
| 44 | LightSection | toggles cast shadows |
| 45 | LightSection | hides shadow, distance and decay controls for an ambient lamp |
| 46 | LightSection | uses the sun intensity range |
| 47 | LightSection | lists every inserted lamp with its own intensity slider |
| 48 | LightSection | does not list lamps that belong to the studio |
| 49 | ParamFields | renders one labelled number input per field |
| 50 | ParamFields | passes the field constraints to the inputs |
| 51 | ParamFields | reports the field key and raw string value on change |
| 52 | ParamFields | shows an empty input for a missing value |
| 53 | ParamFields | sets the column count as a CSS variable |
| 54 | ParamFields | defaults to two columns |
| 55 | PrimitiveDialog | shows the shape name, fields and default values |
| 56 | PrimitiveDialog | creates the shape with the edited, normalized values |
| 57 | PrimitiveDialog | clamps out-of-range values before creating |
| 58 | PrimitiveDialog | renders the fields of other shapes |
| 59 | PrimitiveDialog | cancels with the Cancel button |
| 60 | PrimitiveDialog | cancels with the close button |
| 61 | PrimitiveDialog | cancels with Escape |
| 62 | PrimitiveDialog | cancels when the veil is clicked but not when the dialog is clicked |
| 63 | PrimitiveDialog | does not create when Cancel or Close is used |
| 64 | ResourceManager | shows the model count and the five tabs |
| 65 | ResourceManager | opens the upload picker from the Models tab |
| 66 | ResourceManager | expands the library and inserts a ready-made model |
| 67 | ResourceManager | collapses the library again |
| 68 | ResourceManager | passes dropped files to onFiles |
| 69 | ResourceManager | ignores drops that do not contain files |
| 70 | ResourceManager | highlights the drop zone while files are dragged over it |
| 71 | ResourceManager | lists every basic mesh and sends the picked one |
| 72 | ResourceManager | lists every lamp and sends the picked one |
| 73 | ResourceManager | lists every curve and sends the picked one |
| 74 | ResourceManager | adds typed text with the Text tab |
| 75 | ResourceManager | falls back to the default text when the input is empty |
| 76 | TransformBar | shows the four transform tools |
| 77 | TransformBar | marks the active tool as pressed |
| 78 | TransformBar | reports the tool key when a button is clicked |
| 79 | TransformBar | shows the keyboard shortcut in the tooltip |
| 80 | ViewMenu | starts closed and opens from the View trigger |
| 81 | ViewMenu | offers the four camera presets |
| 82 | ViewMenu | runs the camera preset and closes the menu |
| 83 | ViewMenu | shows the grid switch state and toggles it |
| 84 | ViewMenu | shows the grid switch as off when the grid is hidden |
| 85 | ViewMenu | shows helper and vibration switches only when the view defines them |
| 86 | ViewMenu | toggles helpers and vibration |
| 87 | ViewMenu | disables isolate selection when there is no selection |
| 88 | ViewMenu | enables isolate selection when there is a selection |
| 89 | ViewMenu | closes on Escape |
| 90 | ViewMenu | closes when the user clicks outside |
| 91 | ViewMenu | stays open when the user clicks inside the menu |
| 92 | clipboard | returns null for a missing object |
| 93 | clipboard | makes an independent copy of geometry, material and userData |
| 94 | clipboard | keeps the world position of a child object |
| 95 | clipboard | clones nested children and their materials |
| 96 | clipboard | clones an array of materials |
| 97 | clipboard | removes the model id and rebuilds animation state |
| 98 | clipboard | does not add animation state when the original has none |
| 99 | clipboard | clones every valid object and skips empty entries |
| 100 | clipboard | returns an empty list for missing input |
| 101 | clipboard | returns a single copy unchanged |
| 102 | clipboard | wraps several copies in one named group |
| 103 | curves | lists the four curve presets |
| 104 | curves | defines fields for every curve |
| 105 | curves | returns the default values when params are missing |
| 106 | curves | keeps valid values |
| 107 | curves | clamps values to the field range |
| 108 | curves | falls back to defaults for non-numeric input |
| 109 | curves | treats null as zero and clamps it to the minimum |
| 110 | curves | uses the bezier fields for an unknown key |
| 111 | curves | defaultCurveParams matches normalizeCurveParams with no input |
| 112 | curves | builds bezier as a named tube mesh resting on the ground |
| 113 | curves | builds helix as a named tube mesh resting on the ground |
| 114 | curves | builds wave as a named tube mesh resting on the ground |
| 115 | curves | builds circle as a named tube mesh resting on the ground |
| 116 | curves | uses the requested dimensions |
| 117 | curves | falls back to a bezier curve for an unknown key |
| 118 | curves | rebuilds the tube and keeps the name and material |
| 119 | curves | clamps reshaped values |
| 120 | curves | does nothing to a mesh that is not a studio curve |
| 121 | curves | returns four handles and a guide for a bezier curve |
| 122 | curves | returns the shape handles for circle, helix and wave |
| 123 | curves | applies the settle offset to handle positions |
| 124 | curves | returns no handles for an unknown curve |
| 125 | curves | round-trips every bezier handle through applyCurveHandle |
| 126 | curves | moves a bezier control point to the dragged position |
| 127 | curves | round-trips the circle, helix and wave handles |
| 128 | curves | clamps dragged values and ignores invalid input |
| 129 | exportScene | lists the five export formats |
| 130 | exportScene | slugifies a scene name |
| 131 | exportScene | falls back to studio for an empty or symbol-only name |
| 132 | exportScene | rejects an empty object list |
| 133 | exportScene | rejects an unknown format |
| 134 | exportScene | exports OBJ geometry and downloads it |
| 135 | exportScene | exports binary STL |
| 136 | exportScene | exports binary PLY |
| 137 | exportScene | exports GLTF JSON with the asset version |
| 138 | exportScene | exports binary GLB |
| 139 | exportScene | bakes the world transform into the exported file |
| 140 | exportScene | exports several objects together |
| 141 | exportScene | throws when there is no viewport canvas |
| 142 | exportScene | saves the canvas as a PNG |
| 143 | exportScene | rejects when the canvas cannot be captured |
| 144 | gemini | is false in a plain dev server without a dev key |
| 145 | gemini | posts the messages to the proxy and returns the plan |
| 146 | gemini | reports the error message from a JSON error response |
| 147 | gemini | explains when the dev server has no AI endpoint |
| 148 | gemini | rejects when the proxy returns no plan |
| 149 | gemini | uses a short plain-text error body as the message |
| 150 | gemini | uses a generic message for a long non-JSON error body |
| 151 | gemini | rejects when the network request fails |
| 152 | library | ships three ready-made GLB models |
| 153 | library | gives every model a name, format and url |
| 154 | library | exports the same list as the default and named export |
| 155 | lights | lists the four lamp types |
| 156 | lights | defines slider ranges for every lamp |
| 157 | lights | builds a point lamp as a named group with a hidden light |
| 158 | lights | builds a spot lamp with a target at the origin |
| 159 | lights | builds a sun lamp with a fitted orthographic shadow camera |
| 160 | lights | builds an ambient lamp without shadows |
| 161 | lights | falls back to a point lamp for an unknown key |
| 162 | lights | gives every shadow-casting lamp a small positive bias and a normal bias |
| 163 | lights | lightOf finds the real light inside a lamp group |
| 164 | lights | sceneLights lists every non-ambient light in the scene |
| 165 | lights | sceneLights returns an empty list for an empty or missing root |
| 166 | loadModel | lists every supported model format |
| 167 | loadModel | reads the extension in lower case |
| 168 | loadModel | accepts only supported extensions |
| 169 | loadModel | scales the longest edge to the target size |
| 170 | loadModel | centres in X/Z and rests on y=0 |
| 171 | loadModel | resets the previous transform before measuring |
| 172 | loadModel | handles an empty group without dividing by zero |
| 173 | loadModel | rejects an unsupported format and does not cache the failure |
| 174 | loadModel | releaseModel can be called for a missing entry |
| 175 | meshEdit | collects real meshes and skips helpers |
| 176 | meshEdit | returns an empty list for missing or empty objects |
| 177 | meshEdit | pushes vertices along their normals |
| 178 | meshEdit | grows a closed box on every side |
| 179 | meshEdit | ignores zero, non-numeric amounts and missing geometry |
| 180 | meshEdit | recomputes normals and turns off flat shading |
| 181 | meshEdit | returns the mesh unchanged when geometry is missing |
| 182 | meshEdit | splits long edges into more vertices |
| 183 | meshEdit | returns the mesh unchanged when geometry is missing |
| 184 | meshEdit | flips the scale on the chosen axis |
| 185 | meshEdit | ignores an invalid axis |
| 186 | meshEdit | moves an object down so its lowest point sits on y=0 |
| 187 | meshEdit | works for a group with children |
| 188 | meshEdit | ignores an empty object |
| 189 | meshEdit | clones the object with a copy name and the same transform |
| 190 | meshEdit | returns null for a missing object |
| 191 | meshEdit | unions two overlapping boxes |
| 192 | meshEdit | subtracts the second box from the first |
| 193 | meshEdit | intersects two overlapping boxes |
| 194 | meshEdit | returns null for fewer than two meshes |
| 195 | meshEdit | returns null for an unknown operation |
| 196 | meshEdit | ignores helper meshes |
| 197 | meshEdit | exposes labels for every operation |
| 198 | pointerDrag | reports false when the pointer did not move |
| 199 | pointerDrag | reports false for a small movement under the threshold |
| 200 | pointerDrag | reports true when the pointer moved more than 5 pixels |
| 201 | pointerDrag | resets the flag after it is read |
| 202 | pointerDrag | ignores movement when no button is down |
| 203 | pointerDrag | stops tracking after pointerup |
| 204 | pointerDrag | stops tracking after pointercancel |
| 205 | pointerDrag | starts a fresh gesture on the next pointerdown |
| 206 | primitives | lists the eight basic meshes with labels |
| 207 | primitives | defines fields for every primitive |
| 208 | primitives | returns the default values when params are missing |
| 209 | primitives | keeps valid user values |
| 210 | primitives | clamps values below the minimum |
| 211 | primitives | clamps values above the maximum |
| 212 | primitives | rounds integer fields |
| 213 | primitives | falls back to defaults for non-numeric input |
| 214 | primitives | treats null as zero and clamps it to the minimum |
| 215 | primitives | accepts numeric strings |
| 216 | primitives | uses the cube fields for an unknown key |
| 217 | primitives | defaultPrimitiveParams matches normalizeParams with no input |
| 218 | primitives | centres in X/Z and rests the lowest point on y=0 |
| 219 | primitives | computes a bounding sphere |
| 220 | primitives | builds cube as a named mesh resting on the ground |
| 221 | primitives | builds sphere as a named mesh resting on the ground |
| 222 | primitives | builds cylinder as a named mesh resting on the ground |
| 223 | primitives | builds cone as a named mesh resting on the ground |
| 224 | primitives | builds capsule as a named mesh resting on the ground |
| 225 | primitives | builds torus as a named mesh resting on the ground |
| 226 | primitives | builds knot as a named mesh resting on the ground |
| 227 | primitives | builds plane as a named mesh resting on the ground |
| 228 | primitives | uses the requested dimensions |
| 229 | primitives | clamps dimensions before building the geometry |
| 230 | primitives | makes the plane double sided and keeps it out of the shadow map |
| 231 | primitives | keeps solid meshes in the shadow map and single sided |
| 232 | primitives | falls back to a cube for an unknown key |
| 233 | primitives | rebuilds the geometry and keeps name, material and transform |
| 234 | primitives | clamps reshaped values |
| 235 | primitives | does nothing to a mesh that is not a studio primitive |
| 236 | sceneCommands | rejects a missing or non-object command |
| 237 | sceneCommands | rejects an unknown command type |
| 238 | sceneCommands | trims the command type |
| 239 | sceneCommands | routes every add kind to its handler |
| 240 | sceneCommands | defaults the add kind to mesh |
| 241 | sceneCommands | rejects an unknown add kind |
| 242 | sceneCommands | selects by names or by a single name |
| 243 | sceneCommands | routes every selection and scene command |
| 244 | sceneCommands | routes cursor, view and build commands with their payload |
| 245 | sceneCommands | returns the scene summary for describe |
| 246 | sceneCommands | uses the handler message when one is returned |
| 247 | sceneCommands | falls back to a default message when the handler returns nothing |
| 248 | sceneCommands | turns a handler error into a failed result |
| 249 | sceneCommands | uses a generic message when the thrown value has no message |
| 250 | sceneCommands | executeAll runs every command in order and returns each result |
| 251 | sceneCommands | executeAll returns an empty list for missing input |
| 252 | sceneCommands | returns null outside a provider |
| 253 | sceneCommands | returns the controller from the nearest provider |
| 254 | sceneSpec | lists the eight mesh keys |
| 255 | sceneSpec | maps every alias to a real mesh key |
| 256 | sceneSpec | defines parameters for every mesh |
| 257 | sceneSpec | defines the three materials and six default colours |
| 258 | sceneSpec | exposes the schema and system prompt |
| 259 | sceneSpec | keeps a six-digit hex colour in lower case |
| 260 | sceneSpec | expands a three-digit hex colour |
| 261 | sceneSpec | falls back to the default palette by index |
| 262 | sceneSpec | fills in the defaults for every mesh |
| 263 | sceneSpec | keeps valid values |
| 264 | sceneSpec | clamps values to the supported range |
| 265 | sceneSpec | rounds integer fields |
| 266 | sceneSpec | ignores fields that do not belong to the mesh |
| 267 | sceneSpec | falls back to defaults for invalid input |
| 268 | sceneSpec | passes through a plain object |
| 269 | sceneSpec | parses a bare JSON string |
| 270 | sceneSpec | parses a fenced json block |
| 271 | sceneSpec | parses JSON surrounded by chatter |
| 272 | sceneSpec | rejects an empty response |
| 273 | sceneSpec | rejects text without a JSON object |
| 274 | sceneSpec | rejects broken JSON |
| 275 | sceneSpec | builds a validated plan from a valid spec |
| 276 | sceneSpec | accepts JSON text as input |
| 277 | sceneSpec | resolves mesh aliases and common casing |
| 278 | sceneSpec | fills in defaults for missing fields |
| 279 | sceneSpec | uses the default plan name and summary |
| 280 | sceneSpec | makes duplicate ids unique |
| 281 | sceneSpec | slugifies ids and falls back when an id is empty |
| 282 | sceneSpec | clamps position, rotation, scale and params |
| 283 | sceneSpec | falls back to plastic for an unknown material |
| 284 | sceneSpec | rejects an empty node list |
| 285 | sceneSpec | rejects a plan over the node limit |
| 286 | sceneSpec | accepts a plan at the node limit |
| 287 | sceneSpec | rejects a node that is not an object |
| 288 | sceneSpec | rejects an unsupported mesh |
| 289 | sceneSpec | moves a node with a missing parent to the top level with a warning |
| 290 | sceneSpec | moves a node that is its own parent to the top level with a warning |
| 291 | sceneSpec | keeps a valid parent link |
| 292 | sceneSpec | rejects a parent cycle |
| 293 | sceneSpec | rejects nesting deeper than the limit |
| 294 | sceneSpec | accepts nesting at the limit |
| 295 | sceneSpec | summarises the plan with the top mesh counts |
| 296 | sceneSpec | uses the singular for one mesh |
| 297 | sceneSpec | falls back to a default name and handles an empty plan |
| 298 | sceneSpec | wraps a plan in one build command |
| 299 | sceneSpec | returns an empty list for an empty or missing plan |
| 300 | setObjectOrigin | returns false when the object has no parent |
| 301 | setObjectOrigin | returns false for an empty object |
| 302 | setObjectOrigin | moves the origin to the centre without moving the visible model |
| 303 | setObjectOrigin | moves the origin to the left, right, top and bottom faces |
| 304 | setObjectOrigin | moves the origin to the 3D cursor without moving the visible model |
| 305 | setObjectOrigin | keeps the visible model in place for a group with children |
| 306 | setObjectOrigin | works when the object sits inside a moved and rotated parent |
| 307 | texts | lists the available fonts with unique keys |
| 308 | texts | returns the defaults for empty input |
| 309 | texts | accepts a bare string |
| 310 | texts | keeps valid options |
| 311 | texts | falls back to roboto for an unknown font |
| 312 | texts | clamps size, depth, curve segments and bevel |
| 313 | texts | rounds curve segments |
| 314 | texts | falls back to defaults for non-numeric values |
| 315 | texts | treats null as zero and clamps it to the minimum |
| 316 | texts | replaces an empty value with Text and limits the length |
| 317 | texts | coerces flags to booleans |
| 318 | texts | builds a named extruded text mesh resting on the ground |
| 319 | texts | adds an underline child only when underline is on |
| 320 | texts | supports a different font and bold weight |
| 321 | texts | slants the geometry sideways when italic is on |
| 322 | texts | updates the letters and the stored parameters in place |
| 323 | texts | adds and removes the underline child |
| 324 | texts | keeps stored options that are not passed again |
| 325 | texts | resolves for a known font and falls back to roboto for an unknown one |
