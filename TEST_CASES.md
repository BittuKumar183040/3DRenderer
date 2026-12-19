# Test cases

Run all automated checks with `npm test`. The suite has 418 test cases in 29 files. All pass.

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
| 18 | clipboard | deep-copies move loops so a copy moves on its own |
| 19 | clipboard | deep-copies spin motion data so a copy spins on its own |
| 20 | clipboard | deep-copies swing motion data so a copy rocks on its own |
| 21 | clipboard | clones every valid object and skips empty entries |
| 22 | clipboard | returns an empty list for missing input |
| 23 | clipboard | returns a single copy unchanged |
| 24 | clipboard | wraps several copies in one named group |
| 25 | CursorMenu | starts closed and opens from the trigger |
| 26 | CursorMenu | shows the cursor position with two decimals |
| 27 | CursorMenu | runs the reset action and closes the menu |
| 28 | CursorMenu | runs the snap to selection action when snapping is allowed |
| 29 | CursorMenu | disables Move to selection when there is no selection |
| 30 | CursorMenu | runs the snap to view centre action |
| 31 | CursorMenu | shows and toggles the cursor visibility |
| 32 | CursorMenu | shows the cursor as hidden when visible is false |
| 33 | CursorMenu | closes on Escape |
| 34 | CursorMenu | closes when the user clicks outside |
| 35 | CursorMenu | stays open when the user clicks inside the menu |
| 36 | curves | lists the four curve presets |
| 37 | curves | defines fields for every curve |
| 38 | curves | returns the default values when params are missing |
| 39 | curves | keeps valid values |
| 40 | curves | clamps values to the field range |
| 41 | curves | falls back to defaults for non-numeric input |
| 42 | curves | treats null as zero and clamps it to the minimum |
| 43 | curves | uses the bezier fields for an unknown key |
| 44 | curves | defaultCurveParams matches normalizeCurveParams with no input |
| 45 | curves | builds bezier as a named tube mesh resting on the ground |
| 46 | curves | builds helix as a named tube mesh resting on the ground |
| 47 | curves | builds wave as a named tube mesh resting on the ground |
| 48 | curves | builds circle as a named tube mesh resting on the ground |
| 49 | curves | uses the requested dimensions |
| 50 | curves | falls back to a bezier curve for an unknown key |
| 51 | curves | rebuilds the tube and keeps the name and material |
| 52 | curves | clamps reshaped values |
| 53 | curves | does nothing to a mesh that is not a studio curve |
| 54 | curves | returns four handles and a guide for a bezier curve |
| 55 | curves | returns the shape handles for circle, helix and wave |
| 56 | curves | applies the settle offset to handle positions |
| 57 | curves | returns no handles for an unknown curve |
| 58 | curves | round-trips every bezier handle through applyCurveHandle |
| 59 | curves | moves a bezier control point to the dragged position |
| 60 | curves | round-trips the circle, helix and wave handles |
| 61 | curves | clamps dragged values and ignores invalid input |
| 62 | ExportMenu | starts closed and opens from the trigger |
| 63 | ExportMenu | offers every export format |
| 64 | ExportMenu | shows the scope and object count |
| 65 | ExportMenu | uses the singular for one object |
| 66 | ExportMenu | disables every format when there is nothing to export |
| 67 | ExportMenu | exports the objects and reports the saved filename |
| 68 | ExportMenu | reports an export failure and keeps the menu open |
| 69 | ExportMenu | disables the formats while an export is running |
| 70 | ExportMenu | ignores a second export while one is running |
| 71 | ExportMenu | shows the viewport capture only when asked |
| 72 | ExportMenu | captures the viewport as a PNG |
| 73 | ExportMenu | reports a capture failure |
| 74 | ExportMenu | closes on Escape |
| 75 | ExportMenu | closes when the user clicks outside |
| 76 | ExportMenu | stays open when the user clicks inside the menu |
| 77 | ExportMenu | uses the requested label and opening direction |
| 78 | exportScene | lists the five export formats |
| 79 | exportScene | slugifies a scene name |
| 80 | exportScene | falls back to studio for an empty or symbol-only name |
| 81 | exportScene | rejects an empty object list |
| 82 | exportScene | rejects an unknown format |
| 83 | exportScene | exports OBJ geometry and downloads it |
| 84 | exportScene | exports binary STL |
| 85 | exportScene | exports binary PLY |
| 86 | exportScene | exports GLTF JSON with the asset version |
| 87 | exportScene | exports binary GLB |
| 88 | exportScene | bakes the world transform into the exported file |
| 89 | exportScene | exports several objects together |
| 90 | exportScene | throws when there is no viewport canvas |
| 91 | exportScene | saves the canvas as a PNG |
| 92 | exportScene | rejects when the canvas cannot be captured |
| 93 | gemini | is false in a plain dev server without a dev key |
| 94 | gemini | posts the messages to the proxy and returns the plan |
| 95 | gemini | reports the error message from a JSON error response |
| 96 | gemini | explains when the dev server has no AI endpoint |
| 97 | gemini | rejects when the proxy returns no plan |
| 98 | gemini | uses a short plain-text error body as the message |
| 99 | gemini | uses a generic message for a long non-JSON error body |
| 100 | gemini | rejects when the network request fails |
| 101 | library | ships three ready-made GLB models |
| 102 | library | gives every model a name, format and url |
| 103 | library | exports the same list as the default and named export |
| 104 | lights | lists the four lamp types |
| 105 | lights | defines slider ranges for every lamp |
| 106 | lights | builds a point lamp as a named group with a hidden light |
| 107 | lights | builds a spot lamp with a target at the origin |
| 108 | lights | builds a sun lamp with a fitted orthographic shadow camera |
| 109 | lights | builds an ambient lamp without shadows |
| 110 | lights | falls back to a point lamp for an unknown key |
| 111 | lights | gives every shadow-casting lamp a small positive bias and a normal bias |
| 112 | lights | lightOf finds the real light inside a lamp group |
| 113 | lights | sceneLights lists every non-ambient light in the scene |
| 114 | lights | sceneLights returns an empty list for an empty or missing root |
| 115 | LightSection | renders nothing for an object without a light |
| 116 | LightSection | shows the type, colour and intensity of a point lamp |
| 117 | LightSection | changes the light colour |
| 118 | LightSection | changes the light intensity and shows the new value |
| 119 | LightSection | shows distance and decay for point and spot lamps |
| 120 | LightSection | changes the spot angle and penumbra |
| 121 | LightSection | toggles cast shadows |
| 122 | LightSection | hides shadow, distance and decay controls for an ambient lamp |
| 123 | LightSection | uses the sun intensity range |
| 124 | LightSection | lists every inserted lamp with its own intensity slider |
| 125 | LightSection | does not list lamps that belong to the studio |
| 126 | loadModel | lists every supported model format |
| 127 | loadModel | reads the extension in lower case |
| 128 | loadModel | accepts only supported extensions |
| 129 | loadModel | scales the longest edge to the target size |
| 130 | loadModel | centres in X/Z and rests on y=0 |
| 131 | loadModel | resets the previous transform before measuring |
| 132 | loadModel | handles an empty group without dividing by zero |
| 133 | loadModel | rejects an unsupported format and does not cache the failure |
| 134 | loadModel | releaseModel can be called for a missing entry |
| 135 | meshEdit | collects real meshes and skips helpers |
| 136 | meshEdit | returns an empty list for missing or empty objects |
| 137 | meshEdit | pushes vertices along their normals |
| 138 | meshEdit | grows a closed box on every side |
| 139 | meshEdit | ignores zero, non-numeric amounts and missing geometry |
| 140 | meshEdit | recomputes normals and turns off flat shading |
| 141 | meshEdit | returns the mesh unchanged when geometry is missing |
| 142 | meshEdit | splits long edges into more vertices |
| 143 | meshEdit | returns the mesh unchanged when geometry is missing |
| 144 | meshEdit | flips the scale on the chosen axis |
| 145 | meshEdit | ignores an invalid axis |
| 146 | meshEdit | moves an object down so its lowest point sits on y=0 |
| 147 | meshEdit | works for a group with children |
| 148 | meshEdit | ignores an empty object |
| 149 | meshEdit | clones the object with a copy name and the same transform |
| 150 | meshEdit | returns null for a missing object |
| 151 | meshEdit | unions two overlapping boxes |
| 152 | meshEdit | subtracts the second box from the first |
| 153 | meshEdit | intersects two overlapping boxes |
| 154 | meshEdit | returns null for fewer than two meshes |
| 155 | meshEdit | returns null for an unknown operation |
| 156 | meshEdit | ignores helper meshes |
| 157 | meshEdit | exposes labels for every operation |
| 158 | motionAnimation | returns null when an object has no move record |
| 159 | motionAnimation | normalizes points and clamps the duration |
| 160 | motionAnimation | stores, reads and removes a move without losing other userData |
| 161 | motionAnimation | creates a default loop from the object's current position |
| 162 | motionAnimation | starts at A, reaches B at half time and returns to A |
| 163 | motionAnimation | repeats the loop and handles negative or invalid time |
| 164 | motionAnimation | writes the sampled position onto the object |
| 165 | motionAnimation | collects moved nodes from nested children |
| 166 | motionAnimation | advances a shared clock and caps long frames |
| 167 | motionAnimation | moves several objects with separate loops at the same time |
| 168 | MotionSection | offers an A → B → A motion for a selected cube |
| 169 | MotionSection | edits the start and end positions and the loop time |
| 170 | MotionSection | captures the current position for A or B and returns to A |
| 171 | MotionSection | shows the playback state and toggles the loop |
| 172 | MotionSection | removes the motion and returns the object to A |
| 173 | ParamFields | renders one labelled number input per field |
| 174 | ParamFields | passes the field constraints to the inputs |
| 175 | ParamFields | reports the field key and raw string value on change |
| 176 | ParamFields | shows an empty input for a missing value |
| 177 | ParamFields | sets the column count as a CSS variable |
| 178 | ParamFields | defaults to two columns |
| 179 | pointerDrag | reports false when the pointer did not move |
| 180 | pointerDrag | reports false for a small movement under the threshold |
| 181 | pointerDrag | reports true when the pointer moved more than 5 pixels |
| 182 | pointerDrag | resets the flag after it is read |
| 183 | pointerDrag | ignores movement when no button is down |
| 184 | pointerDrag | stops tracking after pointerup |
| 185 | pointerDrag | stops tracking after pointercancel |
| 186 | pointerDrag | starts a fresh gesture on the next pointerdown |
| 187 | PrimitiveDialog | shows the shape name, fields and default values |
| 188 | PrimitiveDialog | creates the shape with the edited, normalized values |
| 189 | PrimitiveDialog | clamps out-of-range values before creating |
| 190 | PrimitiveDialog | renders the fields of other shapes |
| 191 | PrimitiveDialog | cancels with the Cancel button |
| 192 | PrimitiveDialog | cancels with the close button |
| 193 | PrimitiveDialog | cancels with Escape |
| 194 | PrimitiveDialog | cancels when the veil is clicked but not when the dialog is clicked |
| 195 | PrimitiveDialog | does not create when Cancel or Close is used |
| 196 | primitives | lists the nine basic meshes with labels |
| 197 | primitives | defines fields for every primitive |
| 198 | primitives | returns the default values when params are missing |
| 199 | primitives | keeps valid user values |
| 200 | primitives | clamps values below the minimum |
| 201 | primitives | clamps values above the maximum |
| 202 | primitives | rounds integer fields |
| 203 | primitives | falls back to defaults for non-numeric input |
| 204 | primitives | treats null as zero and clamps it to the minimum |
| 205 | primitives | accepts numeric strings |
| 206 | primitives | uses the cube fields for an unknown key |
| 207 | primitives | defaultPrimitiveParams matches normalizeParams with no input |
| 208 | primitives | centres in X/Z and rests the lowest point on y=0 |
| 209 | primitives | computes a bounding sphere |
| 210 | primitives | builds cube as a named mesh resting on the ground |
| 211 | primitives | builds sphere as a named mesh resting on the ground |
| 212 | primitives | builds cylinder as a named mesh resting on the ground |
| 213 | primitives | builds cone as a named mesh resting on the ground |
| 214 | primitives | builds capsule as a named mesh resting on the ground |
| 215 | primitives | builds torus as a named mesh resting on the ground |
| 216 | primitives | builds knot as a named mesh resting on the ground |
| 217 | primitives | builds star as a named mesh resting on the ground |
| 218 | primitives | builds plane as a named mesh resting on the ground |
| 219 | primitives | uses the requested dimensions |
| 220 | primitives | clamps dimensions before building the geometry |
| 221 | primitives | makes the plane double sided and keeps it out of the shadow map |
| 222 | primitives | keeps solid meshes in the shadow map and single sided |
| 223 | primitives | falls back to a cube for an unknown key |
| 224 | primitives | builds a five-point star as an extruded mesh |
| 225 | primitives | uses the requested number of star points |
| 226 | primitives | rebuilds the geometry and keeps name, material and transform |
| 227 | primitives | clamps reshaped values |
| 228 | primitives | does nothing to a mesh that is not a studio primitive |
| 229 | ResourceManager | shows the model count and the five tabs |
| 230 | ResourceManager | opens the upload picker from the Models tab |
| 231 | ResourceManager | expands the library and inserts a ready-made model |
| 232 | ResourceManager | collapses the library again |
| 233 | ResourceManager | expands templates and builds the rescue helicopter plan |
| 234 | ResourceManager | lists the playground template and sends it through the same callback |
| 235 | ResourceManager | collapses the template list again |
| 236 | ResourceManager | passes dropped files to onFiles |
| 237 | ResourceManager | ignores drops that do not contain files |
| 238 | ResourceManager | highlights the drop zone while files are dragged over it |
| 239 | ResourceManager | lists every basic mesh and sends the picked one |
| 240 | ResourceManager | lists every lamp and sends the picked one |
| 241 | ResourceManager | lists every curve and sends the picked one |
| 242 | ResourceManager | adds typed text with the Text tab |
| 243 | ResourceManager | falls back to the default text when the input is empty |
| 244 | sceneCommands | rejects a missing or non-object command |
| 245 | sceneCommands | rejects an unknown command type |
| 246 | sceneCommands | trims the command type |
| 247 | sceneCommands | routes every add kind to its handler |
| 248 | sceneCommands | defaults the add kind to mesh |
| 249 | sceneCommands | rejects an unknown add kind |
| 250 | sceneCommands | selects by names or by a single name |
| 251 | sceneCommands | routes every selection and scene command |
| 252 | sceneCommands | routes cursor, view and build commands with their payload |
| 253 | sceneCommands | returns the scene summary for describe |
| 254 | sceneCommands | uses the handler message when one is returned |
| 255 | sceneCommands | falls back to a default message when the handler returns nothing |
| 256 | sceneCommands | turns a handler error into a failed result |
| 257 | sceneCommands | uses a generic message when the thrown value has no message |
| 258 | sceneCommands | executeAll runs every command in order and returns each result |
| 259 | sceneCommands | executeAll returns an empty list for missing input |
| 260 | sceneCommands | returns null outside a provider |
| 261 | sceneCommands | returns the controller from the nearest provider |
| 262 | sceneSpec | lists the nine mesh keys |
| 263 | sceneSpec | maps every alias to a real mesh key |
| 264 | sceneSpec | defines parameters for every mesh |
| 265 | sceneSpec | defines the seven materials and six default colours |
| 266 | sceneSpec | exposes the schema and system prompt |
| 267 | sceneSpec | keeps a six-digit hex colour in lower case |
| 268 | sceneSpec | expands a three-digit hex colour |
| 269 | sceneSpec | falls back to the default palette by index |
| 270 | sceneSpec | fills in the defaults for every mesh |
| 271 | sceneSpec | keeps valid values |
| 272 | sceneSpec | clamps values to the supported range |
| 273 | sceneSpec | rounds integer fields |
| 274 | sceneSpec | ignores fields that do not belong to the mesh |
| 275 | sceneSpec | falls back to defaults for invalid input |
| 276 | sceneSpec | passes through a plain object |
| 277 | sceneSpec | parses a bare JSON string |
| 278 | sceneSpec | parses a fenced json block |
| 279 | sceneSpec | parses JSON surrounded by chatter |
| 280 | sceneSpec | rejects an empty response |
| 281 | sceneSpec | rejects text without a JSON object |
| 282 | sceneSpec | rejects broken JSON |
| 283 | sceneSpec | builds a validated plan from a valid spec |
| 284 | sceneSpec | accepts JSON text as input |
| 285 | sceneSpec | resolves mesh aliases and common casing |
| 286 | sceneSpec | fills in defaults for missing fields |
| 287 | sceneSpec | uses the default plan name and summary |
| 288 | sceneSpec | makes duplicate ids unique |
| 289 | sceneSpec | slugifies ids and falls back when an id is empty |
| 290 | sceneSpec | clamps position, rotation, scale and params |
| 291 | sceneSpec | falls back to plastic for an unknown material |
| 292 | sceneSpec | accepts glass, paint, chrome and rubber materials |
| 293 | sceneSpec | parses star params and clamps its point count |
| 294 | sceneSpec | rejects an empty node list |
| 295 | sceneSpec | rejects a plan over the node limit |
| 296 | sceneSpec | accepts a plan at the node limit |
| 297 | sceneSpec | rejects a node that is not an object |
| 298 | sceneSpec | rejects an unsupported mesh |
| 299 | sceneSpec | moves a node with a missing parent to the top level with a warning |
| 300 | sceneSpec | moves a node that is its own parent to the top level with a warning |
| 301 | sceneSpec | keeps a valid parent link |
| 302 | sceneSpec | rejects a parent cycle |
| 303 | sceneSpec | rejects nesting deeper than the limit |
| 304 | sceneSpec | accepts nesting at the limit |
| 305 | sceneSpec | returns an empty animation list when the spec has none |
| 306 | sceneSpec | resolves part names to node ids and clamps the speed |
| 307 | sceneSpec | fills in safe animation defaults |
| 308 | sceneSpec | gives duplicate animation ids a unique suffix |
| 309 | sceneSpec | keeps a part in the first animation that claims it |
| 310 | sceneSpec | skips nested parts and animations that are not objects |
| 311 | sceneSpec | normalizes a swing animation with axis, angle, period and phase |
| 312 | sceneSpec | fills in safe swing defaults without changing spin entries |
| 313 | sceneSpec | summarises the plan with the top mesh counts |
| 314 | sceneSpec | uses the singular for one mesh |
| 315 | sceneSpec | falls back to a default name and handles an empty plan |
| 316 | sceneSpec | wraps a plan in one build command |
| 317 | sceneSpec | returns an empty list for an empty or missing plan |
| 318 | setObjectOrigin | returns false when the object has no parent |
| 319 | setObjectOrigin | returns false for an empty object |
| 320 | setObjectOrigin | moves the origin to the centre without moving the visible model |
| 321 | setObjectOrigin | moves the origin to the left, right, top and bottom faces |
| 322 | setObjectOrigin | moves the origin to the 3D cursor without moving the visible model |
| 323 | setObjectOrigin | keeps the visible model in place for a group with children |
| 324 | setObjectOrigin | works when the object sits inside a moved and rotated parent |
| 325 | spinAnimation | does nothing when there are no animations |
| 326 | spinAnimation | wraps the parts in a pivot at the hub and keeps their offset |
| 327 | spinAnimation | supports several pivots and ignores missing or nested parts |
| 328 | spinAnimation | falls back to safe axis, speed, name and pivot defaults |
| 329 | spinAnimation | turns a pivot around its own axis and accumulates the angle |
| 330 | spinAnimation | turns the tail rotor around X and keeps the radius to the hub |
| 331 | spinAnimation | calculates the new position of a point on the main rotor |
| 332 | spinAnimation | caps a long frame and ignores zero, negative or invalid deltas |
| 333 | spinAnimation | skips nodes without spin data |
| 334 | spinAnimation | collects nested pivots from several roots |
| 335 | spinAnimation | reports whether a scene has any spin motion |
| 336 | SpinControl | shows a play button when the rotors are paused |
| 337 | SpinControl | calls onToggle when the play button is pressed |
| 338 | SpinControl | shows a pause button while the rotors are playing |
| 339 | SpinControl | calls onToggle when the pause button is pressed |
| 340 | SpinControl | defaults to the paused state |
| 341 | SpinControl | uses motion labels when the scene has a user move loop |
| 342 | swingAnimation | ignores missing input, spin entries and empty part lists |
| 343 | swingAnimation | wraps the parts in a pivot, keeps their offset and records the motion |
| 344 | swingAnimation | starts each pivot in its phase pose and merges with existing motions |
| 345 | swingAnimation | skips nested and duplicate parts and falls back to safe values |
| 346 | swingAnimation | rocks a pivot through its sine period on the chosen axis |
| 347 | swingAnimation | applies per-pivot phase, period and axis |
| 348 | swingAnimation | caps a long frame and ignores zero, negative or invalid deltas |
| 349 | swingAnimation | skips nodes without swing data and handles clocks without data |
| 350 | swingAnimation | collects nested swing pivots from several roots |
| 351 | swingAnimation | reports false when only spins exist |
| 352 | templates | validates as a portable scene plan with no warnings |
| 353 | templates | uses only supported meshes and materials |
| 354 | templates | has the parts that identify a helicopter |
| 355 | templates | has four main rotor blades and three tail rotor blades |
| 356 | templates | has two skid rails, four struts and two cross tubes |
| 357 | templates | puts the glazing on glass and keeps it out of the shadow map |
| 358 | templates | is published as a studio template alongside the playground |
| 359 | templates | declares optional main and tail rotor spin animations |
| 360 | templates | rests on the ground at y = 0 |
| 361 | templates | has realistic overall proportions |
| 362 | templates | keeps every part finite and inside a sane local position range |
| 363 | templates | places the rotor above the fuselage and the skids below it |
| 364 | templates | centres the four-blade rotor on the mast |
| 365 | templates | puts the tail rotor behind the cabin and beside the fin |
| 366 | templates | spans the cockpit with glass in front of the body |
| 367 | templates | mounts a star emblem on both flanks outside the fuselage |
| 368 | templates | wraps the rotor parts in two pivots without moving them |
| 369 | templates | turns both rotors when the spin is advanced |
| 370 | templates | validates as a portable scene plan with no warnings |
| 371 | templates | uses only supported native meshes and materials |
| 372 | templates | has every signature part of the park with unique names |
| 373 | templates | declares a turning roundabout and six rocking animations |
| 374 | templates | rests on the ground at y = 0 |
| 375 | templates | has park-sized overall proportions |
| 376 | templates | keeps every part finite and inside a sane local position range |
| 377 | templates | keeps every play part on the pad and inside its footprint |
| 378 | templates | places the four roofs above the four tower decks |
| 379 | templates | attaches the two tube slides and two open slides to the towers |
| 380 | templates | wraps the roundabout and six rockers in pivots without moving the park bounds |
| 381 | templates | turns the roundabout around its centre while the frame stays still |
| 382 | templates | rocks each swing through its period and returns to the start |
| 383 | templates | caps a long frame and rocks the teeter-totter around Z |
| 384 | texts | lists the available fonts with unique keys |
| 385 | texts | returns the defaults for empty input |
| 386 | texts | accepts a bare string |
| 387 | texts | keeps valid options |
| 388 | texts | falls back to roboto for an unknown font |
| 389 | texts | clamps size, depth, curve segments and bevel |
| 390 | texts | rounds curve segments |
| 391 | texts | falls back to defaults for non-numeric values |
| 392 | texts | treats null as zero and clamps it to the minimum |
| 393 | texts | replaces an empty value with Text and limits the length |
| 394 | texts | coerces flags to booleans |
| 395 | texts | builds a named extruded text mesh resting on the ground |
| 396 | texts | adds an underline child only when underline is on |
| 397 | texts | supports a different font and bold weight |
| 398 | texts | slants the geometry sideways when italic is on |
| 399 | texts | updates the letters and the stored parameters in place |
| 400 | texts | adds and removes the underline child |
| 401 | texts | keeps stored options that are not passed again |
| 402 | texts | resolves for a known font and falls back to roboto for an unknown one |
| 403 | TransformBar | shows the four transform tools |
| 404 | TransformBar | marks the active tool as pressed |
| 405 | TransformBar | reports the tool key when a button is clicked |
| 406 | TransformBar | shows the keyboard shortcut in the tooltip |
| 407 | ViewMenu | starts closed and opens from the View trigger |
| 408 | ViewMenu | offers the four camera presets |
| 409 | ViewMenu | runs the camera preset and closes the menu |
| 410 | ViewMenu | shows the grid switch state and toggles it |
| 411 | ViewMenu | shows the grid switch as off when the grid is hidden |
| 412 | ViewMenu | shows helper and vibration switches only when the view defines them |
| 413 | ViewMenu | toggles helpers and vibration |
| 414 | ViewMenu | disables isolate selection when there is no selection |
| 415 | ViewMenu | enables isolate selection when there is a selection |
| 416 | ViewMenu | closes on Escape |
| 417 | ViewMenu | closes when the user clicks outside |
| 418 | ViewMenu | stays open when the user clicks inside the menu |
