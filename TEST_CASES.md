# Test cases

Run all automated checks with `npm test`. The suite has 431 test cases in 32 files. All pass.

| # | Area | Test case |
|---|---|---|
| 1 | AnimationSection | adds, edits and removes spin, swing and pulse on a selected mesh |
| 2 | AnimationSection | keeps the selected object's own rotation and scale as bases |
| 3 | AnimationSection | removes a template animation and resets the pivot pose |
| 4 | AnimationSection | shows template spin and swing animations on the selected group and edits them |
| 5 | AnimationSection | shows the parent pivot animation when a child mesh is selected |
| 6 | App | blocks the browser context menu |
| 7 | App | follows a popstate to the studio from a fresh mount |
| 8 | App | follows browser back and forward navigation |
| 9 | App | leaves the studio back to the home screen |
| 10 | App | leaves the viewer back to the home screen |
| 11 | App | opens the studio and changes the URL |
| 12 | App | opens the viewer after a file is chosen |
| 13 | App | removes the is-viewing body class on unmount |
| 14 | App | shows the home screen at the root path |
| 15 | App | treats a trailing slash on the studio path as the studio |
| 16 | clipboard | clones an array of materials |
| 17 | clipboard | clones every valid object and skips empty entries |
| 18 | clipboard | clones nested children and their materials |
| 19 | clipboard | deep-copies move loops so a copy moves on its own |
| 20 | clipboard | deep-copies pulse data so a copy pulses on its own |
| 21 | clipboard | deep-copies spin motion data so a copy spins on its own |
| 22 | clipboard | deep-copies swing motion data so a copy rocks on its own |
| 23 | clipboard | does not add animation state when the original has none |
| 24 | clipboard | keeps the world position of a child object |
| 25 | clipboard | makes an independent copy of geometry, material and userData |
| 26 | clipboard | removes the model id and rebuilds animation state |
| 27 | clipboard | returns a single copy unchanged |
| 28 | clipboard | returns an empty list for missing input |
| 29 | clipboard | returns null for a missing object |
| 30 | clipboard | wraps several copies in one named group |
| 31 | CursorMenu | closes on Escape |
| 32 | CursorMenu | closes when the user clicks outside |
| 33 | CursorMenu | disables Move to selection when there is no selection |
| 34 | CursorMenu | runs the reset action and closes the menu |
| 35 | CursorMenu | runs the snap to selection action when snapping is allowed |
| 36 | CursorMenu | runs the snap to view centre action |
| 37 | CursorMenu | shows and toggles the cursor visibility |
| 38 | CursorMenu | shows the cursor as hidden when visible is false |
| 39 | CursorMenu | shows the cursor position with two decimals |
| 40 | CursorMenu | starts closed and opens from the trigger |
| 41 | CursorMenu | stays open when the user clicks inside the menu |
| 42 | curves | applies the settle offset to handle positions |
| 43 | curves | builds bezier as a named tube mesh resting on the ground |
| 44 | curves | builds circle as a named tube mesh resting on the ground |
| 45 | curves | builds helix as a named tube mesh resting on the ground |
| 46 | curves | builds wave as a named tube mesh resting on the ground |
| 47 | curves | clamps dragged values and ignores invalid input |
| 48 | curves | clamps reshaped values |
| 49 | curves | clamps values to the field range |
| 50 | curves | defaultCurveParams matches normalizeCurveParams with no input |
| 51 | curves | defines fields for every curve |
| 52 | curves | does nothing to a mesh that is not a studio curve |
| 53 | curves | falls back to a bezier curve for an unknown key |
| 54 | curves | falls back to defaults for non-numeric input |
| 55 | curves | keeps valid values |
| 56 | curves | lists the four curve presets |
| 57 | curves | moves a bezier control point to the dragged position |
| 58 | curves | rebuilds the tube and keeps the name and material |
| 59 | curves | returns four handles and a guide for a bezier curve |
| 60 | curves | returns no handles for an unknown curve |
| 61 | curves | returns the default values when params are missing |
| 62 | curves | returns the shape handles for circle, helix and wave |
| 63 | curves | round-trips every bezier handle through applyCurveHandle |
| 64 | curves | round-trips the circle, helix and wave handles |
| 65 | curves | treats null as zero and clamps it to the minimum |
| 66 | curves | uses the bezier fields for an unknown key |
| 67 | curves | uses the requested dimensions |
| 68 | ExportMenu | captures the viewport as a PNG |
| 69 | ExportMenu | closes on Escape |
| 70 | ExportMenu | closes when the user clicks outside |
| 71 | ExportMenu | disables every format when there is nothing to export |
| 72 | ExportMenu | disables the formats while an export is running |
| 73 | ExportMenu | exports the objects and reports the saved filename |
| 74 | ExportMenu | ignores a second export while one is running |
| 75 | ExportMenu | offers every export format |
| 76 | ExportMenu | reports a capture failure |
| 77 | ExportMenu | reports an export failure and keeps the menu open |
| 78 | ExportMenu | shows the scope and object count |
| 79 | ExportMenu | shows the viewport capture only when asked |
| 80 | ExportMenu | starts closed and opens from the trigger |
| 81 | ExportMenu | stays open when the user clicks inside the menu |
| 82 | ExportMenu | uses the requested label and opening direction |
| 83 | ExportMenu | uses the singular for one object |
| 84 | exportScene | bakes the world transform into the exported file |
| 85 | exportScene | exports binary GLB |
| 86 | exportScene | exports binary PLY |
| 87 | exportScene | exports binary STL |
| 88 | exportScene | exports GLTF JSON with the asset version |
| 89 | exportScene | exports OBJ geometry and downloads it |
| 90 | exportScene | exports several objects together |
| 91 | exportScene | falls back to studio for an empty or symbol-only name |
| 92 | exportScene | lists the five export formats |
| 93 | exportScene | rejects an empty object list |
| 94 | exportScene | rejects an unknown format |
| 95 | exportScene | rejects when the canvas cannot be captured |
| 96 | exportScene | saves the canvas as a PNG |
| 97 | exportScene | slugifies a scene name |
| 98 | exportScene | throws when there is no viewport canvas |
| 99 | gemini | explains when the dev server has no AI endpoint |
| 100 | gemini | is false in a plain dev server without a dev key |
| 101 | gemini | posts the messages to the proxy and returns the plan |
| 102 | gemini | rejects when the network request fails |
| 103 | gemini | rejects when the proxy returns no plan |
| 104 | gemini | reports the error message from a JSON error response |
| 105 | gemini | uses a generic message for a long non-JSON error body |
| 106 | gemini | uses a short plain-text error body as the message |
| 107 | library | exports the same list as the default and named export |
| 108 | library | gives every model a name, format and url |
| 109 | library | ships three ready-made GLB models |
| 110 | lights | builds a point lamp as a named group with a hidden light |
| 111 | lights | builds a spot lamp with a target at the origin |
| 112 | lights | builds a sun lamp with a fitted orthographic shadow camera |
| 113 | lights | builds an ambient lamp without shadows |
| 114 | lights | defines slider ranges for every lamp |
| 115 | lights | falls back to a point lamp for an unknown key |
| 116 | lights | gives every shadow-casting lamp a small positive bias and a normal bias |
| 117 | lights | lightOf finds the real light inside a lamp group |
| 118 | lights | lists the four lamp types |
| 119 | lights | sceneLights lists every non-ambient light in the scene |
| 120 | lights | sceneLights returns an empty list for an empty or missing root |
| 121 | LightSection | changes the light colour |
| 122 | LightSection | changes the light intensity and shows the new value |
| 123 | LightSection | changes the spot angle and penumbra |
| 124 | LightSection | does not list lamps that belong to the studio |
| 125 | LightSection | hides shadow, distance and decay controls for an ambient lamp |
| 126 | LightSection | lists every inserted lamp with its own intensity slider |
| 127 | LightSection | renders nothing for an object without a light |
| 128 | LightSection | shows distance and decay for point and spot lamps |
| 129 | LightSection | shows the type, colour and intensity of a point lamp |
| 130 | LightSection | toggles cast shadows |
| 131 | LightSection | uses the sun intensity range |
| 132 | loadModel | accepts only supported extensions |
| 133 | loadModel | centres in X/Z and rests on y=0 |
| 134 | loadModel | handles an empty group without dividing by zero |
| 135 | loadModel | lists every supported model format |
| 136 | loadModel | reads the extension in lower case |
| 137 | loadModel | rejects an unsupported format and does not cache the failure |
| 138 | loadModel | releaseModel can be called for a missing entry |
| 139 | loadModel | resets the previous transform before measuring |
| 140 | loadModel | scales the longest edge to the target size |
| 141 | meshEdit | clones the object with a copy name and the same transform |
| 142 | meshEdit | collects real meshes and skips helpers |
| 143 | meshEdit | exposes labels for every operation |
| 144 | meshEdit | flips the scale on the chosen axis |
| 145 | meshEdit | grows a closed box on every side |
| 146 | meshEdit | ignores an empty object |
| 147 | meshEdit | ignores an invalid axis |
| 148 | meshEdit | ignores helper meshes |
| 149 | meshEdit | ignores zero, non-numeric amounts and missing geometry |
| 150 | meshEdit | intersects two overlapping boxes |
| 151 | meshEdit | moves an object down so its lowest point sits on y=0 |
| 152 | meshEdit | pushes vertices along their normals |
| 153 | meshEdit | recomputes normals and turns off flat shading |
| 154 | meshEdit | returns an empty list for missing or empty objects |
| 155 | meshEdit | returns null for a missing object |
| 156 | meshEdit | returns null for an unknown operation |
| 157 | meshEdit | returns null for fewer than two meshes |
| 158 | meshEdit | returns the mesh unchanged when geometry is missing |
| 159 | meshEdit | splits long edges into more vertices |
| 160 | meshEdit | subtracts the second box from the first |
| 161 | meshEdit | unions two overlapping boxes |
| 162 | meshEdit | works for a group with children |
| 163 | motionAnimation | advances a shared clock and caps long frames |
| 164 | motionAnimation | collects moved nodes from nested children |
| 165 | motionAnimation | creates a default loop from the object's current position |
| 166 | motionAnimation | moves several objects with separate loops at the same time |
| 167 | motionAnimation | normalizes points and clamps the duration |
| 168 | motionAnimation | repeats the loop and handles negative or invalid time |
| 169 | motionAnimation | returns null when an object has no move record |
| 170 | motionAnimation | starts at A, reaches B at half time and returns to A |
| 171 | motionAnimation | stores, reads and removes a move without losing other userData |
| 172 | motionAnimation | writes the sampled position onto the object |
| 173 | MotionSection | captures the current position for A or B and returns to A |
| 174 | MotionSection | edits the start and end positions and the loop time |
| 175 | MotionSection | offers an A → B → A motion for a selected cube |
| 176 | MotionSection | removes the motion and returns the object to A |
| 177 | MotionSection | shows the playback state and toggles the loop |
| 178 | OriginControl | uses the inspector select style and reports the chosen position |
| 179 | ParamFields | defaults to two columns |
| 180 | ParamFields | passes the field constraints to the inputs |
| 181 | ParamFields | renders one labelled number input per field |
| 182 | ParamFields | reports the field key and raw string value on change |
| 183 | ParamFields | sets the column count as a CSS variable |
| 184 | ParamFields | shows an empty input for a missing value |
| 185 | pointerDrag | ignores movement when no button is down |
| 186 | pointerDrag | reports false for a small movement under the threshold |
| 187 | pointerDrag | reports false when the pointer did not move |
| 188 | pointerDrag | reports true when the pointer moved more than 5 pixels |
| 189 | pointerDrag | resets the flag after it is read |
| 190 | pointerDrag | starts a fresh gesture on the next pointerdown |
| 191 | pointerDrag | stops tracking after pointercancel |
| 192 | pointerDrag | stops tracking after pointerup |
| 193 | PrimitiveDialog | cancels when the veil is clicked but not when the dialog is clicked |
| 194 | PrimitiveDialog | cancels with Escape |
| 195 | PrimitiveDialog | cancels with the Cancel button |
| 196 | PrimitiveDialog | cancels with the close button |
| 197 | PrimitiveDialog | clamps out-of-range values before creating |
| 198 | PrimitiveDialog | creates the shape with the edited, normalized values |
| 199 | PrimitiveDialog | does not create when Cancel or Close is used |
| 200 | PrimitiveDialog | renders the fields of other shapes |
| 201 | PrimitiveDialog | shows the shape name, fields and default values |
| 202 | primitives | accepts numeric strings |
| 203 | primitives | builds a five-point star as an extruded mesh |
| 204 | primitives | builds capsule as a named mesh resting on the ground |
| 205 | primitives | builds cone as a named mesh resting on the ground |
| 206 | primitives | builds cube as a named mesh resting on the ground |
| 207 | primitives | builds cylinder as a named mesh resting on the ground |
| 208 | primitives | builds knot as a named mesh resting on the ground |
| 209 | primitives | builds plane as a named mesh resting on the ground |
| 210 | primitives | builds sphere as a named mesh resting on the ground |
| 211 | primitives | builds star as a named mesh resting on the ground |
| 212 | primitives | builds torus as a named mesh resting on the ground |
| 213 | primitives | centres in X/Z and rests the lowest point on y=0 |
| 214 | primitives | clamps dimensions before building the geometry |
| 215 | primitives | clamps reshaped values |
| 216 | primitives | clamps values above the maximum |
| 217 | primitives | clamps values below the minimum |
| 218 | primitives | computes a bounding sphere |
| 219 | primitives | defaultPrimitiveParams matches normalizeParams with no input |
| 220 | primitives | defines fields for every primitive |
| 221 | primitives | does nothing to a mesh that is not a studio primitive |
| 222 | primitives | falls back to a cube for an unknown key |
| 223 | primitives | falls back to defaults for non-numeric input |
| 224 | primitives | keeps solid meshes in the shadow map and single sided |
| 225 | primitives | keeps valid user values |
| 226 | primitives | lists the nine basic meshes with labels |
| 227 | primitives | makes the plane double sided and keeps it out of the shadow map |
| 228 | primitives | rebuilds the geometry and keeps name, material and transform |
| 229 | primitives | returns the default values when params are missing |
| 230 | primitives | rounds integer fields |
| 231 | primitives | treats null as zero and clamps it to the minimum |
| 232 | primitives | uses the cube fields for an unknown key |
| 233 | primitives | uses the requested dimensions |
| 234 | primitives | uses the requested number of star points |
| 235 | pulseAnimation | advances a shared clock, caps long frames and skips nodes without data |
| 236 | pulseAnimation | collects nested pulse nodes from several roots |
| 237 | pulseAnimation | creates a pulse from the current scale and keeps that base while editing |
| 238 | pulseAnimation | normalizes missing, invalid and extreme values |
| 239 | pulseAnimation | removes a pulse and returns the object to its base scale |
| 240 | pulseAnimation | scales around the base with a sine wave at the chosen period and phase |
| 241 | ResourceManager | adds typed text with the Text tab |
| 242 | ResourceManager | collapses the library again |
| 243 | ResourceManager | collapses the template list again |
| 244 | ResourceManager | expands templates and builds the rescue helicopter plan |
| 245 | ResourceManager | expands the library and inserts a ready-made model |
| 246 | ResourceManager | falls back to the default text when the input is empty |
| 247 | ResourceManager | highlights the drop zone while files are dragged over it |
| 248 | ResourceManager | ignores drops that do not contain files |
| 249 | ResourceManager | lists every basic mesh and sends the picked one |
| 250 | ResourceManager | lists every curve and sends the picked one |
| 251 | ResourceManager | lists every lamp and sends the picked one |
| 252 | ResourceManager | lists the playground template and sends it through the same callback |
| 253 | ResourceManager | opens the upload picker from the Models tab |
| 254 | ResourceManager | passes dropped files to onFiles |
| 255 | ResourceManager | shows the model count and the five tabs |
| 256 | sceneCommands | defaults the add kind to mesh |
| 257 | sceneCommands | executeAll returns an empty list for missing input |
| 258 | sceneCommands | executeAll runs every command in order and returns each result |
| 259 | sceneCommands | falls back to a default message when the handler returns nothing |
| 260 | sceneCommands | rejects a missing or non-object command |
| 261 | sceneCommands | rejects an unknown add kind |
| 262 | sceneCommands | rejects an unknown command type |
| 263 | sceneCommands | returns null outside a provider |
| 264 | sceneCommands | returns the controller from the nearest provider |
| 265 | sceneCommands | returns the scene summary for describe |
| 266 | sceneCommands | routes cursor, view and build commands with their payload |
| 267 | sceneCommands | routes every add kind to its handler |
| 268 | sceneCommands | routes every selection and scene command |
| 269 | sceneCommands | selects by names or by a single name |
| 270 | sceneCommands | trims the command type |
| 271 | sceneCommands | turns a handler error into a failed result |
| 272 | sceneCommands | uses a generic message when the thrown value has no message |
| 273 | sceneCommands | uses the handler message when one is returned |
| 274 | sceneSpec | accepts a plan at the node limit |
| 275 | sceneSpec | accepts glass, paint, chrome and rubber materials |
| 276 | sceneSpec | accepts JSON text as input |
| 277 | sceneSpec | accepts nesting at the limit |
| 278 | sceneSpec | builds a validated plan from a valid spec |
| 279 | sceneSpec | clamps position, rotation, scale and params |
| 280 | sceneSpec | clamps values to the supported range |
| 281 | sceneSpec | defines parameters for every mesh |
| 282 | sceneSpec | defines the seven materials and six default colours |
| 283 | sceneSpec | expands a three-digit hex colour |
| 284 | sceneSpec | exposes the schema and system prompt |
| 285 | sceneSpec | falls back to a default name and handles an empty plan |
| 286 | sceneSpec | falls back to defaults for invalid input |
| 287 | sceneSpec | falls back to plastic for an unknown material |
| 288 | sceneSpec | falls back to the default palette by index |
| 289 | sceneSpec | fills in defaults for missing fields |
| 290 | sceneSpec | fills in safe animation defaults |
| 291 | sceneSpec | fills in safe swing defaults without changing spin entries |
| 292 | sceneSpec | fills in the defaults for every mesh |
| 293 | sceneSpec | gives duplicate animation ids a unique suffix |
| 294 | sceneSpec | ignores fields that do not belong to the mesh |
| 295 | sceneSpec | keeps a part in the first animation that claims it |
| 296 | sceneSpec | keeps a six-digit hex colour in lower case |
| 297 | sceneSpec | keeps a valid parent link |
| 298 | sceneSpec | keeps valid values |
| 299 | sceneSpec | lists the nine mesh keys |
| 300 | sceneSpec | makes duplicate ids unique |
| 301 | sceneSpec | maps every alias to a real mesh key |
| 302 | sceneSpec | moves a node that is its own parent to the top level with a warning |
| 303 | sceneSpec | moves a node with a missing parent to the top level with a warning |
| 304 | sceneSpec | normalizes a swing animation with axis, angle, period and phase |
| 305 | sceneSpec | parses a bare JSON string |
| 306 | sceneSpec | parses a fenced json block |
| 307 | sceneSpec | parses JSON surrounded by chatter |
| 308 | sceneSpec | parses star params and clamps its point count |
| 309 | sceneSpec | passes through a plain object |
| 310 | sceneSpec | rejects a node that is not an object |
| 311 | sceneSpec | rejects a parent cycle |
| 312 | sceneSpec | rejects a plan over the node limit |
| 313 | sceneSpec | rejects an empty node list |
| 314 | sceneSpec | rejects an empty response |
| 315 | sceneSpec | rejects an unsupported mesh |
| 316 | sceneSpec | rejects broken JSON |
| 317 | sceneSpec | rejects nesting deeper than the limit |
| 318 | sceneSpec | rejects text without a JSON object |
| 319 | sceneSpec | resolves mesh aliases and common casing |
| 320 | sceneSpec | resolves part names to node ids and clamps the speed |
| 321 | sceneSpec | returns an empty animation list when the spec has none |
| 322 | sceneSpec | returns an empty list for an empty or missing plan |
| 323 | sceneSpec | rounds integer fields |
| 324 | sceneSpec | skips nested parts and animations that are not objects |
| 325 | sceneSpec | slugifies ids and falls back when an id is empty |
| 326 | sceneSpec | summarises the plan with the top mesh counts |
| 327 | sceneSpec | uses the default plan name and summary |
| 328 | sceneSpec | uses the singular for one mesh |
| 329 | sceneSpec | wraps a plan in one build command |
| 330 | setObjectOrigin | keeps the visible model in place for a group with children |
| 331 | setObjectOrigin | moves the origin to the 3D cursor without moving the visible model |
| 332 | setObjectOrigin | moves the origin to the centre without moving the visible model |
| 333 | setObjectOrigin | moves the origin to the left, right, top and bottom faces |
| 334 | setObjectOrigin | returns false for an empty object |
| 335 | setObjectOrigin | returns false when the object has no parent |
| 336 | setObjectOrigin | works when the object sits inside a moved and rotated parent |
| 337 | spinAnimation | adds a spin to an object, changes its axis and removes it back to base |
| 338 | spinAnimation | calculates the new position of a point on the main rotor |
| 339 | spinAnimation | caps a long frame and ignores zero, negative or invalid deltas |
| 340 | spinAnimation | collects nested pivots from several roots |
| 341 | spinAnimation | does nothing when there are no animations |
| 342 | spinAnimation | falls back to safe axis, speed, name and pivot defaults |
| 343 | spinAnimation | normalizes spin records and clamps extreme speeds |
| 344 | spinAnimation | reports whether a scene has any spin motion |
| 345 | spinAnimation | skips nodes without spin data |
| 346 | spinAnimation | supports several pivots and ignores missing or nested parts |
| 347 | spinAnimation | turns a pivot around its own axis and accumulates the angle |
| 348 | spinAnimation | turns the tail rotor around X and keeps the radius to the hub |
| 349 | spinAnimation | wraps the parts in a pivot at the hub and keeps their offset |
| 350 | SpinControl | calls onToggle when the pause button is pressed |
| 351 | SpinControl | calls onToggle when the play button is pressed |
| 352 | SpinControl | defaults to the paused state |
| 353 | SpinControl | shows a pause button while the rotors are playing |
| 354 | SpinControl | shows a play button when the rotors are paused |
| 355 | SpinControl | uses motion labels when the scene has a user move loop |
| 356 | swingAnimation | adds a swing to an object, previews its phase and removes it back to base |
| 357 | swingAnimation | applies per-pivot phase, period and axis |
| 358 | swingAnimation | caps a long frame and ignores zero, negative or invalid deltas |
| 359 | swingAnimation | collects nested swing pivots from several roots |
| 360 | swingAnimation | ignores missing input, spin entries and empty part lists |
| 361 | swingAnimation | normalizes swing records safely |
| 362 | swingAnimation | reports false when only spins exist |
| 363 | swingAnimation | rocks a pivot through its sine period on the chosen axis |
| 364 | swingAnimation | skips nested and duplicate parts and falls back to safe values |
| 365 | swingAnimation | skips nodes without swing data and handles clocks without data |
| 366 | swingAnimation | starts each pivot in its phase pose and merges with existing motions |
| 367 | swingAnimation | wraps the parts in a pivot, keeps their offset and records the motion |
| 368 | templates | attaches the two tube slides and two open slides to the towers |
| 369 | templates | caps a long frame and rocks the teeter-totter around Z |
| 370 | templates | centres the four-blade rotor on the mast |
| 371 | templates | declares a turning roundabout and six rocking animations |
| 372 | templates | declares optional main and tail rotor spin animations |
| 373 | templates | has every signature part of the park with unique names |
| 374 | templates | has four main rotor blades and three tail rotor blades |
| 375 | templates | has park-sized overall proportions |
| 376 | templates | has realistic overall proportions |
| 377 | templates | has the parts that identify a helicopter |
| 378 | templates | has two skid rails, four struts and two cross tubes |
| 379 | templates | is published as a studio template alongside the playground |
| 380 | templates | keeps every part finite and inside a sane local position range |
| 381 | templates | keeps every play part on the pad and inside its footprint |
| 382 | templates | mounts a star emblem on both flanks outside the fuselage |
| 383 | templates | places the four roofs above the four tower decks |
| 384 | templates | places the rotor above the fuselage and the skids below it |
| 385 | templates | puts the glazing on glass and keeps it out of the shadow map |
| 386 | templates | puts the tail rotor behind the cabin and beside the fin |
| 387 | templates | rests on the ground at y = 0 |
| 388 | templates | rocks each swing through its period and returns to the start |
| 389 | templates | spans the cockpit with glass in front of the body |
| 390 | templates | turns both rotors when the spin is advanced |
| 391 | templates | turns the roundabout around its centre while the frame stays still |
| 392 | templates | uses only supported meshes and materials |
| 393 | templates | uses only supported native meshes and materials |
| 394 | templates | validates as a portable scene plan with no warnings |
| 395 | templates | wraps the rotor parts in two pivots without moving them |
| 396 | templates | wraps the roundabout and six rockers in pivots without moving the park bounds |
| 397 | texts | accepts a bare string |
| 398 | texts | adds an underline child only when underline is on |
| 399 | texts | adds and removes the underline child |
| 400 | texts | builds a named extruded text mesh resting on the ground |
| 401 | texts | clamps size, depth, curve segments and bevel |
| 402 | texts | coerces flags to booleans |
| 403 | texts | falls back to defaults for non-numeric values |
| 404 | texts | falls back to roboto for an unknown font |
| 405 | texts | keeps stored options that are not passed again |
| 406 | texts | keeps valid options |
| 407 | texts | lists the available fonts with unique keys |
| 408 | texts | replaces an empty value with Text and limits the length |
| 409 | texts | resolves for a known font and falls back to roboto for an unknown one |
| 410 | texts | returns the defaults for empty input |
| 411 | texts | rounds curve segments |
| 412 | texts | slants the geometry sideways when italic is on |
| 413 | texts | supports a different font and bold weight |
| 414 | texts | treats null as zero and clamps it to the minimum |
| 415 | texts | updates the letters and the stored parameters in place |
| 416 | TransformBar | marks the active tool as pressed |
| 417 | TransformBar | reports the tool key when a button is clicked |
| 418 | TransformBar | shows the four transform tools |
| 419 | TransformBar | shows the keyboard shortcut in the tooltip |
| 420 | ViewMenu | closes on Escape |
| 421 | ViewMenu | closes when the user clicks outside |
| 422 | ViewMenu | disables isolate selection when there is no selection |
| 423 | ViewMenu | enables isolate selection when there is a selection |
| 424 | ViewMenu | offers the four camera presets |
| 425 | ViewMenu | runs the camera preset and closes the menu |
| 426 | ViewMenu | shows helper and vibration switches only when the view defines them |
| 427 | ViewMenu | shows the grid switch as off when the grid is hidden |
| 428 | ViewMenu | shows the grid switch state and toggles it |
| 429 | ViewMenu | starts closed and opens from the View trigger |
| 430 | ViewMenu | stays open when the user clicks inside the menu |
| 431 | ViewMenu | toggles helpers and vibration |
