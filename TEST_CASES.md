# Test cases

Run all automated checks with `npm test`. The suite has 373 test cases in 26 files. All pass.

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
| 18 | clipboard | deep-copies spin motion data so a copy spins on its own |
| 19 | clipboard | clones every valid object and skips empty entries |
| 20 | clipboard | returns an empty list for missing input |
| 21 | clipboard | returns a single copy unchanged |
| 22 | clipboard | wraps several copies in one named group |
| 23 | CursorMenu | starts closed and opens from the trigger |
| 24 | CursorMenu | shows the cursor position with two decimals |
| 25 | CursorMenu | runs the reset action and closes the menu |
| 26 | CursorMenu | runs the snap to selection action when snapping is allowed |
| 27 | CursorMenu | disables Move to selection when there is no selection |
| 28 | CursorMenu | runs the snap to view centre action |
| 29 | CursorMenu | shows and toggles the cursor visibility |
| 30 | CursorMenu | shows the cursor as hidden when visible is false |
| 31 | CursorMenu | closes on Escape |
| 32 | CursorMenu | closes when the user clicks outside |
| 33 | CursorMenu | stays open when the user clicks inside the menu |
| 34 | curves | lists the four curve presets |
| 35 | curves | defines fields for every curve |
| 36 | curves | returns the default values when params are missing |
| 37 | curves | keeps valid values |
| 38 | curves | clamps values to the field range |
| 39 | curves | falls back to defaults for non-numeric input |
| 40 | curves | treats null as zero and clamps it to the minimum |
| 41 | curves | uses the bezier fields for an unknown key |
| 42 | curves | defaultCurveParams matches normalizeCurveParams with no input |
| 43 | curves | builds bezier as a named tube mesh resting on the ground |
| 44 | curves | builds helix as a named tube mesh resting on the ground |
| 45 | curves | builds wave as a named tube mesh resting on the ground |
| 46 | curves | builds circle as a named tube mesh resting on the ground |
| 47 | curves | uses the requested dimensions |
| 48 | curves | falls back to a bezier curve for an unknown key |
| 49 | curves | rebuilds the tube and keeps the name and material |
| 50 | curves | clamps reshaped values |
| 51 | curves | does nothing to a mesh that is not a studio curve |
| 52 | curves | returns four handles and a guide for a bezier curve |
| 53 | curves | returns the shape handles for circle, helix and wave |
| 54 | curves | applies the settle offset to handle positions |
| 55 | curves | returns no handles for an unknown curve |
| 56 | curves | round-trips every bezier handle through applyCurveHandle |
| 57 | curves | moves a bezier control point to the dragged position |
| 58 | curves | round-trips the circle, helix and wave handles |
| 59 | curves | clamps dragged values and ignores invalid input |
| 60 | ExportMenu | starts closed and opens from the trigger |
| 61 | ExportMenu | offers every export format |
| 62 | ExportMenu | shows the scope and object count |
| 63 | ExportMenu | uses the singular for one object |
| 64 | ExportMenu | disables every format when there is nothing to export |
| 65 | ExportMenu | exports the objects and reports the saved filename |
| 66 | ExportMenu | reports an export failure and keeps the menu open |
| 67 | ExportMenu | disables the formats while an export is running |
| 68 | ExportMenu | ignores a second export while one is running |
| 69 | ExportMenu | shows the viewport capture only when asked |
| 70 | ExportMenu | captures the viewport as a PNG |
| 71 | ExportMenu | reports a capture failure |
| 72 | ExportMenu | closes on Escape |
| 73 | ExportMenu | closes when the user clicks outside |
| 74 | ExportMenu | stays open when the user clicks inside the menu |
| 75 | ExportMenu | uses the requested label and opening direction |
| 76 | exportScene | lists the five export formats |
| 77 | exportScene | slugifies a scene name |
| 78 | exportScene | falls back to studio for an empty or symbol-only name |
| 79 | exportScene | rejects an empty object list |
| 80 | exportScene | rejects an unknown format |
| 81 | exportScene | exports OBJ geometry and downloads it |
| 82 | exportScene | exports binary STL |
| 83 | exportScene | exports binary PLY |
| 84 | exportScene | exports GLTF JSON with the asset version |
| 85 | exportScene | exports binary GLB |
| 86 | exportScene | bakes the world transform into the exported file |
| 87 | exportScene | exports several objects together |
| 88 | exportScene | throws when there is no viewport canvas |
| 89 | exportScene | saves the canvas as a PNG |
| 90 | exportScene | rejects when the canvas cannot be captured |
| 91 | gemini | is false in a plain dev server without a dev key |
| 92 | gemini | posts the messages to the proxy and returns the plan |
| 93 | gemini | reports the error message from a JSON error response |
| 94 | gemini | explains when the dev server has no AI endpoint |
| 95 | gemini | rejects when the proxy returns no plan |
| 96 | gemini | uses a short plain-text error body as the message |
| 97 | gemini | uses a generic message for a long non-JSON error body |
| 98 | gemini | rejects when the network request fails |
| 99 | library | ships three ready-made GLB models |
| 100 | library | gives every model a name, format and url |
| 101 | library | exports the same list as the default and named export |
| 102 | lights | lists the four lamp types |
| 103 | lights | defines slider ranges for every lamp |
| 104 | lights | builds a point lamp as a named group with a hidden light |
| 105 | lights | builds a spot lamp with a target at the origin |
| 106 | lights | builds a sun lamp with a fitted orthographic shadow camera |
| 107 | lights | builds an ambient lamp without shadows |
| 108 | lights | falls back to a point lamp for an unknown key |
| 109 | lights | gives every shadow-casting lamp a small positive bias and a normal bias |
| 110 | lights | lightOf finds the real light inside a lamp group |
| 111 | lights | sceneLights lists every non-ambient light in the scene |
| 112 | lights | sceneLights returns an empty list for an empty or missing root |
| 113 | LightSection | renders nothing for an object without a light |
| 114 | LightSection | shows the type, colour and intensity of a point lamp |
| 115 | LightSection | changes the light colour |
| 116 | LightSection | changes the light intensity and shows the new value |
| 117 | LightSection | shows distance and decay for point and spot lamps |
| 118 | LightSection | changes the spot angle and penumbra |
| 119 | LightSection | toggles cast shadows |
| 120 | LightSection | hides shadow, distance and decay controls for an ambient lamp |
| 121 | LightSection | uses the sun intensity range |
| 122 | LightSection | lists every inserted lamp with its own intensity slider |
| 123 | LightSection | does not list lamps that belong to the studio |
| 124 | loadModel | lists every supported model format |
| 125 | loadModel | reads the extension in lower case |
| 126 | loadModel | accepts only supported extensions |
| 127 | loadModel | scales the longest edge to the target size |
| 128 | loadModel | centres in X/Z and rests on y=0 |
| 129 | loadModel | resets the previous transform before measuring |
| 130 | loadModel | handles an empty group without dividing by zero |
| 131 | loadModel | rejects an unsupported format and does not cache the failure |
| 132 | loadModel | releaseModel can be called for a missing entry |
| 133 | meshEdit | collects real meshes and skips helpers |
| 134 | meshEdit | returns an empty list for missing or empty objects |
| 135 | meshEdit | pushes vertices along their normals |
| 136 | meshEdit | grows a closed box on every side |
| 137 | meshEdit | ignores zero, non-numeric amounts and missing geometry |
| 138 | meshEdit | recomputes normals and turns off flat shading |
| 139 | meshEdit | returns the mesh unchanged when geometry is missing |
| 140 | meshEdit | splits long edges into more vertices |
| 141 | meshEdit | returns the mesh unchanged when geometry is missing |
| 142 | meshEdit | flips the scale on the chosen axis |
| 143 | meshEdit | ignores an invalid axis |
| 144 | meshEdit | moves an object down so its lowest point sits on y=0 |
| 145 | meshEdit | works for a group with children |
| 146 | meshEdit | ignores an empty object |
| 147 | meshEdit | clones the object with a copy name and the same transform |
| 148 | meshEdit | returns null for a missing object |
| 149 | meshEdit | unions two overlapping boxes |
| 150 | meshEdit | subtracts the second box from the first |
| 151 | meshEdit | intersects two overlapping boxes |
| 152 | meshEdit | returns null for fewer than two meshes |
| 153 | meshEdit | returns null for an unknown operation |
| 154 | meshEdit | ignores helper meshes |
| 155 | meshEdit | exposes labels for every operation |
| 156 | ParamFields | renders one labelled number input per field |
| 157 | ParamFields | passes the field constraints to the inputs |
| 158 | ParamFields | reports the field key and raw string value on change |
| 159 | ParamFields | shows an empty input for a missing value |
| 160 | ParamFields | sets the column count as a CSS variable |
| 161 | ParamFields | defaults to two columns |
| 162 | pointerDrag | reports false when the pointer did not move |
| 163 | pointerDrag | reports false for a small movement under the threshold |
| 164 | pointerDrag | reports true when the pointer moved more than 5 pixels |
| 165 | pointerDrag | resets the flag after it is read |
| 166 | pointerDrag | ignores movement when no button is down |
| 167 | pointerDrag | stops tracking after pointerup |
| 168 | pointerDrag | stops tracking after pointercancel |
| 169 | pointerDrag | starts a fresh gesture on the next pointerdown |
| 170 | PrimitiveDialog | shows the shape name, fields and default values |
| 171 | PrimitiveDialog | creates the shape with the edited, normalized values |
| 172 | PrimitiveDialog | clamps out-of-range values before creating |
| 173 | PrimitiveDialog | renders the fields of other shapes |
| 174 | PrimitiveDialog | cancels with the Cancel button |
| 175 | PrimitiveDialog | cancels with the close button |
| 176 | PrimitiveDialog | cancels with Escape |
| 177 | PrimitiveDialog | cancels when the veil is clicked but not when the dialog is clicked |
| 178 | PrimitiveDialog | does not create when Cancel or Close is used |
| 179 | primitives | lists the nine basic meshes with labels |
| 180 | primitives | defines fields for every primitive |
| 181 | primitives | returns the default values when params are missing |
| 182 | primitives | keeps valid user values |
| 183 | primitives | clamps values below the minimum |
| 184 | primitives | clamps values above the maximum |
| 185 | primitives | rounds integer fields |
| 186 | primitives | falls back to defaults for non-numeric input |
| 187 | primitives | treats null as zero and clamps it to the minimum |
| 188 | primitives | accepts numeric strings |
| 189 | primitives | uses the cube fields for an unknown key |
| 190 | primitives | defaultPrimitiveParams matches normalizeParams with no input |
| 191 | primitives | centres in X/Z and rests the lowest point on y=0 |
| 192 | primitives | computes a bounding sphere |
| 193 | primitives | builds cube as a named mesh resting on the ground |
| 194 | primitives | builds sphere as a named mesh resting on the ground |
| 195 | primitives | builds cylinder as a named mesh resting on the ground |
| 196 | primitives | builds cone as a named mesh resting on the ground |
| 197 | primitives | builds capsule as a named mesh resting on the ground |
| 198 | primitives | builds torus as a named mesh resting on the ground |
| 199 | primitives | builds knot as a named mesh resting on the ground |
| 200 | primitives | builds star as a named mesh resting on the ground |
| 201 | primitives | builds plane as a named mesh resting on the ground |
| 202 | primitives | uses the requested dimensions |
| 203 | primitives | clamps dimensions before building the geometry |
| 204 | primitives | makes the plane double sided and keeps it out of the shadow map |
| 205 | primitives | keeps solid meshes in the shadow map and single sided |
| 206 | primitives | falls back to a cube for an unknown key |
| 207 | primitives | builds a five-point star as an extruded mesh |
| 208 | primitives | uses the requested number of star points |
| 209 | primitives | rebuilds the geometry and keeps name, material and transform |
| 210 | primitives | clamps reshaped values |
| 211 | primitives | does nothing to a mesh that is not a studio primitive |
| 212 | ResourceManager | shows the model count and the five tabs |
| 213 | ResourceManager | opens the upload picker from the Models tab |
| 214 | ResourceManager | expands the library and inserts a ready-made model |
| 215 | ResourceManager | collapses the library again |
| 216 | ResourceManager | expands templates and builds the rescue helicopter plan |
| 217 | ResourceManager | collapses the template list again |
| 218 | ResourceManager | passes dropped files to onFiles |
| 219 | ResourceManager | ignores drops that do not contain files |
| 220 | ResourceManager | highlights the drop zone while files are dragged over it |
| 221 | ResourceManager | lists every basic mesh and sends the picked one |
| 222 | ResourceManager | lists every lamp and sends the picked one |
| 223 | ResourceManager | lists every curve and sends the picked one |
| 224 | ResourceManager | adds typed text with the Text tab |
| 225 | ResourceManager | falls back to the default text when the input is empty |
| 226 | sceneCommands | rejects a missing or non-object command |
| 227 | sceneCommands | rejects an unknown command type |
| 228 | sceneCommands | trims the command type |
| 229 | sceneCommands | routes every add kind to its handler |
| 230 | sceneCommands | defaults the add kind to mesh |
| 231 | sceneCommands | rejects an unknown add kind |
| 232 | sceneCommands | selects by names or by a single name |
| 233 | sceneCommands | routes every selection and scene command |
| 234 | sceneCommands | routes cursor, view and build commands with their payload |
| 235 | sceneCommands | returns the scene summary for describe |
| 236 | sceneCommands | uses the handler message when one is returned |
| 237 | sceneCommands | falls back to a default message when the handler returns nothing |
| 238 | sceneCommands | turns a handler error into a failed result |
| 239 | sceneCommands | uses a generic message when the thrown value has no message |
| 240 | sceneCommands | executeAll runs every command in order and returns each result |
| 241 | sceneCommands | executeAll returns an empty list for missing input |
| 242 | sceneCommands | returns null outside a provider |
| 243 | sceneCommands | returns the controller from the nearest provider |
| 244 | sceneSpec | lists the nine mesh keys |
| 245 | sceneSpec | maps every alias to a real mesh key |
| 246 | sceneSpec | defines parameters for every mesh |
| 247 | sceneSpec | defines the seven materials and six default colours |
| 248 | sceneSpec | exposes the schema and system prompt |
| 249 | sceneSpec | keeps a six-digit hex colour in lower case |
| 250 | sceneSpec | expands a three-digit hex colour |
| 251 | sceneSpec | falls back to the default palette by index |
| 252 | sceneSpec | fills in the defaults for every mesh |
| 253 | sceneSpec | keeps valid values |
| 254 | sceneSpec | clamps values to the supported range |
| 255 | sceneSpec | rounds integer fields |
| 256 | sceneSpec | ignores fields that do not belong to the mesh |
| 257 | sceneSpec | falls back to defaults for invalid input |
| 258 | sceneSpec | passes through a plain object |
| 259 | sceneSpec | parses a bare JSON string |
| 260 | sceneSpec | parses a fenced json block |
| 261 | sceneSpec | parses JSON surrounded by chatter |
| 262 | sceneSpec | rejects an empty response |
| 263 | sceneSpec | rejects text without a JSON object |
| 264 | sceneSpec | rejects broken JSON |
| 265 | sceneSpec | builds a validated plan from a valid spec |
| 266 | sceneSpec | accepts JSON text as input |
| 267 | sceneSpec | resolves mesh aliases and common casing |
| 268 | sceneSpec | fills in defaults for missing fields |
| 269 | sceneSpec | uses the default plan name and summary |
| 270 | sceneSpec | makes duplicate ids unique |
| 271 | sceneSpec | slugifies ids and falls back when an id is empty |
| 272 | sceneSpec | clamps position, rotation, scale and params |
| 273 | sceneSpec | falls back to plastic for an unknown material |
| 274 | sceneSpec | accepts glass, paint, chrome and rubber materials |
| 275 | sceneSpec | parses star params and clamps its point count |
| 276 | sceneSpec | rejects an empty node list |
| 277 | sceneSpec | rejects a plan over the node limit |
| 278 | sceneSpec | accepts a plan at the node limit |
| 279 | sceneSpec | rejects a node that is not an object |
| 280 | sceneSpec | rejects an unsupported mesh |
| 281 | sceneSpec | moves a node with a missing parent to the top level with a warning |
| 282 | sceneSpec | moves a node that is its own parent to the top level with a warning |
| 283 | sceneSpec | keeps a valid parent link |
| 284 | sceneSpec | rejects a parent cycle |
| 285 | sceneSpec | rejects nesting deeper than the limit |
| 286 | sceneSpec | accepts nesting at the limit |
| 287 | sceneSpec | returns an empty animation list when the spec has none |
| 288 | sceneSpec | resolves part names to node ids and clamps the speed |
| 289 | sceneSpec | fills in safe animation defaults |
| 290 | sceneSpec | gives duplicate animation ids a unique suffix |
| 291 | sceneSpec | keeps a part in the first animation that claims it |
| 292 | sceneSpec | skips nested parts and animations that are not objects |
| 293 | sceneSpec | summarises the plan with the top mesh counts |
| 294 | sceneSpec | uses the singular for one mesh |
| 295 | sceneSpec | falls back to a default name and handles an empty plan |
| 296 | sceneSpec | wraps a plan in one build command |
| 297 | sceneSpec | returns an empty list for an empty or missing plan |
| 298 | setObjectOrigin | returns false when the object has no parent |
| 299 | setObjectOrigin | returns false for an empty object |
| 300 | setObjectOrigin | moves the origin to the centre without moving the visible model |
| 301 | setObjectOrigin | moves the origin to the left, right, top and bottom faces |
| 302 | setObjectOrigin | moves the origin to the 3D cursor without moving the visible model |
| 303 | setObjectOrigin | keeps the visible model in place for a group with children |
| 304 | setObjectOrigin | works when the object sits inside a moved and rotated parent |
| 305 | spinAnimation | does nothing when there are no animations |
| 306 | spinAnimation | wraps the parts in a pivot at the hub and keeps their offset |
| 307 | spinAnimation | supports several pivots and ignores missing or nested parts |
| 308 | spinAnimation | falls back to safe axis, speed, name and pivot defaults |
| 309 | spinAnimation | turns a pivot around its own axis and accumulates the angle |
| 310 | spinAnimation | turns the tail rotor around X and keeps the radius to the hub |
| 311 | spinAnimation | calculates the new position of a point on the main rotor |
| 312 | spinAnimation | caps a long frame and ignores zero, negative or invalid deltas |
| 313 | spinAnimation | skips nodes without spin data |
| 314 | spinAnimation | collects nested pivots from several roots |
| 315 | spinAnimation | reports whether a scene has any spin motion |
| 316 | SpinControl | shows a play button when the rotors are paused |
| 317 | SpinControl | calls onToggle when the play button is pressed |
| 318 | SpinControl | shows a pause button while the rotors are playing |
| 319 | SpinControl | calls onToggle when the pause button is pressed |
| 320 | SpinControl | defaults to the paused state |
| 321 | templates | validates as a portable scene plan with no warnings |
| 322 | templates | uses only supported meshes and materials |
| 323 | templates | has the parts that identify a helicopter |
| 324 | templates | has four main rotor blades and three tail rotor blades |
| 325 | templates | has two skid rails, four struts and two cross tubes |
| 326 | templates | puts the glazing on glass and keeps it out of the shadow map |
| 327 | templates | is published as a studio template |
| 328 | templates | declares optional main and tail rotor spin animations |
| 329 | templates | rests on the ground at y = 0 |
| 330 | templates | has realistic overall proportions |
| 331 | templates | keeps every part finite and inside a sane local position range |
| 332 | templates | places the rotor above the fuselage and the skids below it |
| 333 | templates | centres the four-blade rotor on the mast |
| 334 | templates | puts the tail rotor behind the cabin and beside the fin |
| 335 | templates | spans the cockpit with glass in front of the body |
| 336 | templates | mounts a star emblem on both flanks outside the fuselage |
| 337 | templates | wraps the rotor parts in two pivots without moving them |
| 338 | templates | turns both rotors when the spin is advanced |
| 339 | texts | lists the available fonts with unique keys |
| 340 | texts | returns the defaults for empty input |
| 341 | texts | accepts a bare string |
| 342 | texts | keeps valid options |
| 343 | texts | falls back to roboto for an unknown font |
| 344 | texts | clamps size, depth, curve segments and bevel |
| 345 | texts | rounds curve segments |
| 346 | texts | falls back to defaults for non-numeric values |
| 347 | texts | treats null as zero and clamps it to the minimum |
| 348 | texts | replaces an empty value with Text and limits the length |
| 349 | texts | coerces flags to booleans |
| 350 | texts | builds a named extruded text mesh resting on the ground |
| 351 | texts | adds an underline child only when underline is on |
| 352 | texts | supports a different font and bold weight |
| 353 | texts | slants the geometry sideways when italic is on |
| 354 | texts | updates the letters and the stored parameters in place |
| 355 | texts | adds and removes the underline child |
| 356 | texts | keeps stored options that are not passed again |
| 357 | texts | resolves for a known font and falls back to roboto for an unknown one |
| 358 | TransformBar | shows the four transform tools |
| 359 | TransformBar | marks the active tool as pressed |
| 360 | TransformBar | reports the tool key when a button is clicked |
| 361 | TransformBar | shows the keyboard shortcut in the tooltip |
| 362 | ViewMenu | starts closed and opens from the View trigger |
| 363 | ViewMenu | offers the four camera presets |
| 364 | ViewMenu | runs the camera preset and closes the menu |
| 365 | ViewMenu | shows the grid switch state and toggles it |
| 366 | ViewMenu | shows the grid switch as off when the grid is hidden |
| 367 | ViewMenu | shows helper and vibration switches only when the view defines them |
| 368 | ViewMenu | toggles helpers and vibration |
| 369 | ViewMenu | disables isolate selection when there is no selection |
| 370 | ViewMenu | enables isolate selection when there is a selection |
| 371 | ViewMenu | closes on Escape |
| 372 | ViewMenu | closes when the user clicks outside |
| 373 | ViewMenu | stays open when the user clicks inside the menu |
