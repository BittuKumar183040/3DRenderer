# Test cases

Run all automated checks with `npm test`. The suite has 347 test cases in 24 files. All pass.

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
| 11 | clipboard | returns null for a missing object |
| 12 | clipboard | makes an independent copy of geometry, material and userData |
| 13 | clipboard | keeps the world position of a child object |
| 14 | clipboard | clones nested children and their materials |
| 15 | clipboard | clones an array of materials |
| 16 | clipboard | removes the model id and rebuilds animation state |
| 17 | clipboard | does not add animation state when the original has none |
| 18 | clipboard | clones every valid object and skips empty entries |
| 19 | clipboard | returns an empty list for missing input |
| 20 | clipboard | returns a single copy unchanged |
| 21 | clipboard | wraps several copies in one named group |
| 22 | CursorMenu | starts closed and opens from the trigger |
| 23 | CursorMenu | shows the cursor position with two decimals |
| 24 | CursorMenu | runs the reset action and closes the menu |
| 25 | CursorMenu | runs the snap to selection action when snapping is allowed |
| 26 | CursorMenu | disables Move to selection when there is no selection |
| 27 | CursorMenu | runs the snap to view centre action |
| 28 | CursorMenu | shows and toggles the cursor visibility |
| 29 | CursorMenu | shows the cursor as hidden when visible is false |
| 30 | CursorMenu | closes on Escape |
| 31 | CursorMenu | closes when the user clicks outside |
| 32 | CursorMenu | stays open when the user clicks inside the menu |
| 33 | curves | lists the four curve presets |
| 34 | curves | defines fields for every curve |
| 35 | curves | returns the default values when params are missing |
| 36 | curves | keeps valid values |
| 37 | curves | clamps values to the field range |
| 38 | curves | falls back to defaults for non-numeric input |
| 39 | curves | treats null as zero and clamps it to the minimum |
| 40 | curves | uses the bezier fields for an unknown key |
| 41 | curves | defaultCurveParams matches normalizeCurveParams with no input |
| 42 | curves | builds bezier as a named tube mesh resting on the ground |
| 43 | curves | builds helix as a named tube mesh resting on the ground |
| 44 | curves | builds wave as a named tube mesh resting on the ground |
| 45 | curves | builds circle as a named tube mesh resting on the ground |
| 46 | curves | uses the requested dimensions |
| 47 | curves | falls back to a bezier curve for an unknown key |
| 48 | curves | rebuilds the tube and keeps the name and material |
| 49 | curves | clamps reshaped values |
| 50 | curves | does nothing to a mesh that is not a studio curve |
| 51 | curves | returns four handles and a guide for a bezier curve |
| 52 | curves | returns the shape handles for circle, helix and wave |
| 53 | curves | applies the settle offset to handle positions |
| 54 | curves | returns no handles for an unknown curve |
| 55 | curves | round-trips every bezier handle through applyCurveHandle |
| 56 | curves | moves a bezier control point to the dragged position |
| 57 | curves | round-trips the circle, helix and wave handles |
| 58 | curves | clamps dragged values and ignores invalid input |
| 59 | ExportMenu | starts closed and opens from the trigger |
| 60 | ExportMenu | offers every export format |
| 61 | ExportMenu | shows the scope and object count |
| 62 | ExportMenu | uses the singular for one object |
| 63 | ExportMenu | disables every format when there is nothing to export |
| 64 | ExportMenu | exports the objects and reports the saved filename |
| 65 | ExportMenu | reports an export failure and keeps the menu open |
| 66 | ExportMenu | disables the formats while an export is running |
| 67 | ExportMenu | ignores a second export while one is running |
| 68 | ExportMenu | shows the viewport capture only when asked |
| 69 | ExportMenu | captures the viewport as a PNG |
| 70 | ExportMenu | reports a capture failure |
| 71 | ExportMenu | closes on Escape |
| 72 | ExportMenu | closes when the user clicks outside |
| 73 | ExportMenu | stays open when the user clicks inside the menu |
| 74 | ExportMenu | uses the requested label and opening direction |
| 75 | exportScene | lists the five export formats |
| 76 | exportScene | slugifies a scene name |
| 77 | exportScene | falls back to studio for an empty or symbol-only name |
| 78 | exportScene | rejects an empty object list |
| 79 | exportScene | rejects an unknown format |
| 80 | exportScene | exports OBJ geometry and downloads it |
| 81 | exportScene | exports binary STL |
| 82 | exportScene | exports binary PLY |
| 83 | exportScene | exports GLTF JSON with the asset version |
| 84 | exportScene | exports binary GLB |
| 85 | exportScene | bakes the world transform into the exported file |
| 86 | exportScene | exports several objects together |
| 87 | exportScene | throws when there is no viewport canvas |
| 88 | exportScene | saves the canvas as a PNG |
| 89 | exportScene | rejects when the canvas cannot be captured |
| 90 | gemini | is false in a plain dev server without a dev key |
| 91 | gemini | posts the messages to the proxy and returns the plan |
| 92 | gemini | reports the error message from a JSON error response |
| 93 | gemini | explains when the dev server has no AI endpoint |
| 94 | gemini | rejects when the proxy returns no plan |
| 95 | gemini | uses a short plain-text error body as the message |
| 96 | gemini | uses a generic message for a long non-JSON error body |
| 97 | gemini | rejects when the network request fails |
| 98 | library | ships three ready-made GLB models |
| 99 | library | gives every model a name, format and url |
| 100 | library | exports the same list as the default and named export |
| 101 | lights | lists the four lamp types |
| 102 | lights | defines slider ranges for every lamp |
| 103 | lights | builds a point lamp as a named group with a hidden light |
| 104 | lights | builds a spot lamp with a target at the origin |
| 105 | lights | builds a sun lamp with a fitted orthographic shadow camera |
| 106 | lights | builds an ambient lamp without shadows |
| 107 | lights | falls back to a point lamp for an unknown key |
| 108 | lights | gives every shadow-casting lamp a small positive bias and a normal bias |
| 109 | lights | lightOf finds the real light inside a lamp group |
| 110 | lights | sceneLights lists every non-ambient light in the scene |
| 111 | lights | sceneLights returns an empty list for an empty or missing root |
| 112 | LightSection | renders nothing for an object without a light |
| 113 | LightSection | shows the type, colour and intensity of a point lamp |
| 114 | LightSection | changes the light colour |
| 115 | LightSection | changes the light intensity and shows the new value |
| 116 | LightSection | shows distance and decay for point and spot lamps |
| 117 | LightSection | changes the spot angle and penumbra |
| 118 | LightSection | toggles cast shadows |
| 119 | LightSection | hides shadow, distance and decay controls for an ambient lamp |
| 120 | LightSection | uses the sun intensity range |
| 121 | LightSection | lists every inserted lamp with its own intensity slider |
| 122 | LightSection | does not list lamps that belong to the studio |
| 123 | loadModel | lists every supported model format |
| 124 | loadModel | reads the extension in lower case |
| 125 | loadModel | accepts only supported extensions |
| 126 | loadModel | scales the longest edge to the target size |
| 127 | loadModel | centres in X/Z and rests on y=0 |
| 128 | loadModel | resets the previous transform before measuring |
| 129 | loadModel | handles an empty group without dividing by zero |
| 130 | loadModel | rejects an unsupported format and does not cache the failure |
| 131 | loadModel | releaseModel can be called for a missing entry |
| 132 | meshEdit | collects real meshes and skips helpers |
| 133 | meshEdit | returns an empty list for missing or empty objects |
| 134 | meshEdit | pushes vertices along their normals |
| 135 | meshEdit | grows a closed box on every side |
| 136 | meshEdit | ignores zero, non-numeric amounts and missing geometry |
| 137 | meshEdit | recomputes normals and turns off flat shading |
| 138 | meshEdit | returns the mesh unchanged when geometry is missing |
| 139 | meshEdit | splits long edges into more vertices |
| 140 | meshEdit | returns the mesh unchanged when geometry is missing |
| 141 | meshEdit | flips the scale on the chosen axis |
| 142 | meshEdit | ignores an invalid axis |
| 143 | meshEdit | moves an object down so its lowest point sits on y=0 |
| 144 | meshEdit | works for a group with children |
| 145 | meshEdit | ignores an empty object |
| 146 | meshEdit | clones the object with a copy name and the same transform |
| 147 | meshEdit | returns null for a missing object |
| 148 | meshEdit | unions two overlapping boxes |
| 149 | meshEdit | subtracts the second box from the first |
| 150 | meshEdit | intersects two overlapping boxes |
| 151 | meshEdit | returns null for fewer than two meshes |
| 152 | meshEdit | returns null for an unknown operation |
| 153 | meshEdit | ignores helper meshes |
| 154 | meshEdit | exposes labels for every operation |
| 155 | ParamFields | renders one labelled number input per field |
| 156 | ParamFields | passes the field constraints to the inputs |
| 157 | ParamFields | reports the field key and raw string value on change |
| 158 | ParamFields | shows an empty input for a missing value |
| 159 | ParamFields | sets the column count as a CSS variable |
| 160 | ParamFields | defaults to two columns |
| 161 | pointerDrag | reports false when the pointer did not move |
| 162 | pointerDrag | reports false for a small movement under the threshold |
| 163 | pointerDrag | reports true when the pointer moved more than 5 pixels |
| 164 | pointerDrag | resets the flag after it is read |
| 165 | pointerDrag | ignores movement when no button is down |
| 166 | pointerDrag | stops tracking after pointerup |
| 167 | pointerDrag | stops tracking after pointercancel |
| 168 | pointerDrag | starts a fresh gesture on the next pointerdown |
| 169 | PrimitiveDialog | shows the shape name, fields and default values |
| 170 | PrimitiveDialog | creates the shape with the edited, normalized values |
| 171 | PrimitiveDialog | clamps out-of-range values before creating |
| 172 | PrimitiveDialog | renders the fields of other shapes |
| 173 | PrimitiveDialog | cancels with the Cancel button |
| 174 | PrimitiveDialog | cancels with the close button |
| 175 | PrimitiveDialog | cancels with Escape |
| 176 | PrimitiveDialog | cancels when the veil is clicked but not when the dialog is clicked |
| 177 | PrimitiveDialog | does not create when Cancel or Close is used |
| 178 | primitives | lists the nine basic meshes with labels |
| 179 | primitives | defines fields for every primitive |
| 180 | primitives | returns the default values when params are missing |
| 181 | primitives | keeps valid user values |
| 182 | primitives | clamps values below the minimum |
| 183 | primitives | clamps values above the maximum |
| 184 | primitives | rounds integer fields |
| 185 | primitives | falls back to defaults for non-numeric input |
| 186 | primitives | treats null as zero and clamps it to the minimum |
| 187 | primitives | accepts numeric strings |
| 188 | primitives | uses the cube fields for an unknown key |
| 189 | primitives | defaultPrimitiveParams matches normalizeParams with no input |
| 190 | primitives | centres in X/Z and rests the lowest point on y=0 |
| 191 | primitives | computes a bounding sphere |
| 192 | primitives | builds cube as a named mesh resting on the ground |
| 193 | primitives | builds sphere as a named mesh resting on the ground |
| 194 | primitives | builds cylinder as a named mesh resting on the ground |
| 195 | primitives | builds cone as a named mesh resting on the ground |
| 196 | primitives | builds capsule as a named mesh resting on the ground |
| 197 | primitives | builds torus as a named mesh resting on the ground |
| 198 | primitives | builds knot as a named mesh resting on the ground |
| 199 | primitives | builds star as a named mesh resting on the ground |
| 200 | primitives | builds plane as a named mesh resting on the ground |
| 201 | primitives | uses the requested dimensions |
| 202 | primitives | clamps dimensions before building the geometry |
| 203 | primitives | makes the plane double sided and keeps it out of the shadow map |
| 204 | primitives | keeps solid meshes in the shadow map and single sided |
| 205 | primitives | falls back to a cube for an unknown key |
| 206 | primitives | builds a five-point star as an extruded mesh |
| 207 | primitives | uses the requested number of star points |
| 208 | primitives | rebuilds the geometry and keeps name, material and transform |
| 209 | primitives | clamps reshaped values |
| 210 | primitives | does nothing to a mesh that is not a studio primitive |
| 211 | ResourceManager | shows the model count and the five tabs |
| 212 | ResourceManager | opens the upload picker from the Models tab |
| 213 | ResourceManager | expands the library and inserts a ready-made model |
| 214 | ResourceManager | collapses the library again |
| 215 | ResourceManager | expands templates and builds the rescue helicopter plan |
| 216 | ResourceManager | collapses the template list again |
| 217 | ResourceManager | passes dropped files to onFiles |
| 218 | ResourceManager | ignores drops that do not contain files |
| 219 | ResourceManager | highlights the drop zone while files are dragged over it |
| 220 | ResourceManager | lists every basic mesh and sends the picked one |
| 221 | ResourceManager | lists every lamp and sends the picked one |
| 222 | ResourceManager | lists every curve and sends the picked one |
| 223 | ResourceManager | adds typed text with the Text tab |
| 224 | ResourceManager | falls back to the default text when the input is empty |
| 225 | sceneCommands | rejects a missing or non-object command |
| 226 | sceneCommands | rejects an unknown command type |
| 227 | sceneCommands | trims the command type |
| 228 | sceneCommands | routes every add kind to its handler |
| 229 | sceneCommands | defaults the add kind to mesh |
| 230 | sceneCommands | rejects an unknown add kind |
| 231 | sceneCommands | selects by names or by a single name |
| 232 | sceneCommands | routes every selection and scene command |
| 233 | sceneCommands | routes cursor, view and build commands with their payload |
| 234 | sceneCommands | returns the scene summary for describe |
| 235 | sceneCommands | uses the handler message when one is returned |
| 236 | sceneCommands | falls back to a default message when the handler returns nothing |
| 237 | sceneCommands | turns a handler error into a failed result |
| 238 | sceneCommands | uses a generic message when the thrown value has no message |
| 239 | sceneCommands | executeAll runs every command in order and returns each result |
| 240 | sceneCommands | executeAll returns an empty list for missing input |
| 241 | sceneCommands | returns null outside a provider |
| 242 | sceneCommands | returns the controller from the nearest provider |
| 243 | sceneSpec | lists the nine mesh keys |
| 244 | sceneSpec | maps every alias to a real mesh key |
| 245 | sceneSpec | defines parameters for every mesh |
| 246 | sceneSpec | defines the seven materials and six default colours |
| 247 | sceneSpec | exposes the schema and system prompt |
| 248 | sceneSpec | keeps a six-digit hex colour in lower case |
| 249 | sceneSpec | expands a three-digit hex colour |
| 250 | sceneSpec | falls back to the default palette by index |
| 251 | sceneSpec | fills in the defaults for every mesh |
| 252 | sceneSpec | keeps valid values |
| 253 | sceneSpec | clamps values to the supported range |
| 254 | sceneSpec | rounds integer fields |
| 255 | sceneSpec | ignores fields that do not belong to the mesh |
| 256 | sceneSpec | falls back to defaults for invalid input |
| 257 | sceneSpec | passes through a plain object |
| 258 | sceneSpec | parses a bare JSON string |
| 259 | sceneSpec | parses a fenced json block |
| 260 | sceneSpec | parses JSON surrounded by chatter |
| 261 | sceneSpec | rejects an empty response |
| 262 | sceneSpec | rejects text without a JSON object |
| 263 | sceneSpec | rejects broken JSON |
| 264 | sceneSpec | builds a validated plan from a valid spec |
| 265 | sceneSpec | accepts JSON text as input |
| 266 | sceneSpec | resolves mesh aliases and common casing |
| 267 | sceneSpec | fills in defaults for missing fields |
| 268 | sceneSpec | uses the default plan name and summary |
| 269 | sceneSpec | makes duplicate ids unique |
| 270 | sceneSpec | slugifies ids and falls back when an id is empty |
| 271 | sceneSpec | clamps position, rotation, scale and params |
| 272 | sceneSpec | falls back to plastic for an unknown material |
| 273 | sceneSpec | accepts glass, paint, chrome and rubber materials |
| 274 | sceneSpec | parses star params and clamps its point count |
| 275 | sceneSpec | rejects an empty node list |
| 276 | sceneSpec | rejects a plan over the node limit |
| 277 | sceneSpec | accepts a plan at the node limit |
| 278 | sceneSpec | rejects a node that is not an object |
| 279 | sceneSpec | rejects an unsupported mesh |
| 280 | sceneSpec | moves a node with a missing parent to the top level with a warning |
| 281 | sceneSpec | moves a node that is its own parent to the top level with a warning |
| 282 | sceneSpec | keeps a valid parent link |
| 283 | sceneSpec | rejects a parent cycle |
| 284 | sceneSpec | rejects nesting deeper than the limit |
| 285 | sceneSpec | accepts nesting at the limit |
| 286 | sceneSpec | summarises the plan with the top mesh counts |
| 287 | sceneSpec | uses the singular for one mesh |
| 288 | sceneSpec | falls back to a default name and handles an empty plan |
| 289 | sceneSpec | wraps a plan in one build command |
| 290 | sceneSpec | returns an empty list for an empty or missing plan |
| 291 | setObjectOrigin | returns false when the object has no parent |
| 292 | setObjectOrigin | returns false for an empty object |
| 293 | setObjectOrigin | moves the origin to the centre without moving the visible model |
| 294 | setObjectOrigin | moves the origin to the left, right, top and bottom faces |
| 295 | setObjectOrigin | moves the origin to the 3D cursor without moving the visible model |
| 296 | setObjectOrigin | keeps the visible model in place for a group with children |
| 297 | setObjectOrigin | works when the object sits inside a moved and rotated parent |
| 298 | templates | validates as a portable scene plan with no warnings |
| 299 | templates | uses only supported meshes and materials |
| 300 | templates | has the parts that identify a helicopter |
| 301 | templates | has four main rotor blades and three tail rotor blades |
| 302 | templates | has two skid rails, four struts and two cross tubes |
| 303 | templates | puts the glazing on glass and keeps it out of the shadow map |
| 304 | templates | is published as a studio template |
| 305 | templates | rests on the ground at y = 0 |
| 306 | templates | has realistic overall proportions |
| 307 | templates | keeps every part finite and inside a sane local position range |
| 308 | templates | places the rotor above the fuselage and the skids below it |
| 309 | templates | centres the four-blade rotor on the mast |
| 310 | templates | puts the tail rotor behind the cabin and beside the fin |
| 311 | templates | spans the cockpit with glass in front of the body |
| 312 | templates | mounts a star emblem on both flanks outside the fuselage |
| 313 | texts | lists the available fonts with unique keys |
| 314 | texts | returns the defaults for empty input |
| 315 | texts | accepts a bare string |
| 316 | texts | keeps valid options |
| 317 | texts | falls back to roboto for an unknown font |
| 318 | texts | clamps size, depth, curve segments and bevel |
| 319 | texts | rounds curve segments |
| 320 | texts | falls back to defaults for non-numeric values |
| 321 | texts | treats null as zero and clamps it to the minimum |
| 322 | texts | replaces an empty value with Text and limits the length |
| 323 | texts | coerces flags to booleans |
| 324 | texts | builds a named extruded text mesh resting on the ground |
| 325 | texts | adds an underline child only when underline is on |
| 326 | texts | supports a different font and bold weight |
| 327 | texts | slants the geometry sideways when italic is on |
| 328 | texts | updates the letters and the stored parameters in place |
| 329 | texts | adds and removes the underline child |
| 330 | texts | keeps stored options that are not passed again |
| 331 | texts | resolves for a known font and falls back to roboto for an unknown one |
| 332 | TransformBar | shows the four transform tools |
| 333 | TransformBar | marks the active tool as pressed |
| 334 | TransformBar | reports the tool key when a button is clicked |
| 335 | TransformBar | shows the keyboard shortcut in the tooltip |
| 336 | ViewMenu | starts closed and opens from the View trigger |
| 337 | ViewMenu | offers the four camera presets |
| 338 | ViewMenu | runs the camera preset and closes the menu |
| 339 | ViewMenu | shows the grid switch state and toggles it |
| 340 | ViewMenu | shows the grid switch as off when the grid is hidden |
| 341 | ViewMenu | shows helper and vibration switches only when the view defines them |
| 342 | ViewMenu | toggles helpers and vibration |
| 343 | ViewMenu | disables isolate selection when there is no selection |
| 344 | ViewMenu | enables isolate selection when there is a selection |
| 345 | ViewMenu | closes on Escape |
| 346 | ViewMenu | closes when the user clicks outside |
| 347 | ViewMenu | stays open when the user clicks inside the menu |
