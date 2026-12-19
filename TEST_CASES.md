# Test cases

Run all automated checks with `npm test`. The suite has 390 test cases in 28 files. All pass.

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
| 20 | clipboard | clones every valid object and skips empty entries |
| 21 | clipboard | returns an empty list for missing input |
| 22 | clipboard | returns a single copy unchanged |
| 23 | clipboard | wraps several copies in one named group |
| 24 | CursorMenu | starts closed and opens from the trigger |
| 25 | CursorMenu | shows the cursor position with two decimals |
| 26 | CursorMenu | runs the reset action and closes the menu |
| 27 | CursorMenu | runs the snap to selection action when snapping is allowed |
| 28 | CursorMenu | disables Move to selection when there is no selection |
| 29 | CursorMenu | runs the snap to view centre action |
| 30 | CursorMenu | shows and toggles the cursor visibility |
| 31 | CursorMenu | shows the cursor as hidden when visible is false |
| 32 | CursorMenu | closes on Escape |
| 33 | CursorMenu | closes when the user clicks outside |
| 34 | CursorMenu | stays open when the user clicks inside the menu |
| 35 | curves | lists the four curve presets |
| 36 | curves | defines fields for every curve |
| 37 | curves | returns the default values when params are missing |
| 38 | curves | keeps valid values |
| 39 | curves | clamps values to the field range |
| 40 | curves | falls back to defaults for non-numeric input |
| 41 | curves | treats null as zero and clamps it to the minimum |
| 42 | curves | uses the bezier fields for an unknown key |
| 43 | curves | defaultCurveParams matches normalizeCurveParams with no input |
| 44 | curves | builds bezier as a named tube mesh resting on the ground |
| 45 | curves | builds helix as a named tube mesh resting on the ground |
| 46 | curves | builds wave as a named tube mesh resting on the ground |
| 47 | curves | builds circle as a named tube mesh resting on the ground |
| 48 | curves | uses the requested dimensions |
| 49 | curves | falls back to a bezier curve for an unknown key |
| 50 | curves | rebuilds the tube and keeps the name and material |
| 51 | curves | clamps reshaped values |
| 52 | curves | does nothing to a mesh that is not a studio curve |
| 53 | curves | returns four handles and a guide for a bezier curve |
| 54 | curves | returns the shape handles for circle, helix and wave |
| 55 | curves | applies the settle offset to handle positions |
| 56 | curves | returns no handles for an unknown curve |
| 57 | curves | round-trips every bezier handle through applyCurveHandle |
| 58 | curves | moves a bezier control point to the dragged position |
| 59 | curves | round-trips the circle, helix and wave handles |
| 60 | curves | clamps dragged values and ignores invalid input |
| 61 | ExportMenu | starts closed and opens from the trigger |
| 62 | ExportMenu | offers every export format |
| 63 | ExportMenu | shows the scope and object count |
| 64 | ExportMenu | uses the singular for one object |
| 65 | ExportMenu | disables every format when there is nothing to export |
| 66 | ExportMenu | exports the objects and reports the saved filename |
| 67 | ExportMenu | reports an export failure and keeps the menu open |
| 68 | ExportMenu | disables the formats while an export is running |
| 69 | ExportMenu | ignores a second export while one is running |
| 70 | ExportMenu | shows the viewport capture only when asked |
| 71 | ExportMenu | captures the viewport as a PNG |
| 72 | ExportMenu | reports a capture failure |
| 73 | ExportMenu | closes on Escape |
| 74 | ExportMenu | closes when the user clicks outside |
| 75 | ExportMenu | stays open when the user clicks inside the menu |
| 76 | ExportMenu | uses the requested label and opening direction |
| 77 | exportScene | lists the five export formats |
| 78 | exportScene | slugifies a scene name |
| 79 | exportScene | falls back to studio for an empty or symbol-only name |
| 80 | exportScene | rejects an empty object list |
| 81 | exportScene | rejects an unknown format |
| 82 | exportScene | exports OBJ geometry and downloads it |
| 83 | exportScene | exports binary STL |
| 84 | exportScene | exports binary PLY |
| 85 | exportScene | exports GLTF JSON with the asset version |
| 86 | exportScene | exports binary GLB |
| 87 | exportScene | bakes the world transform into the exported file |
| 88 | exportScene | exports several objects together |
| 89 | exportScene | throws when there is no viewport canvas |
| 90 | exportScene | saves the canvas as a PNG |
| 91 | exportScene | rejects when the canvas cannot be captured |
| 92 | gemini | is false in a plain dev server without a dev key |
| 93 | gemini | posts the messages to the proxy and returns the plan |
| 94 | gemini | reports the error message from a JSON error response |
| 95 | gemini | explains when the dev server has no AI endpoint |
| 96 | gemini | rejects when the proxy returns no plan |
| 97 | gemini | uses a short plain-text error body as the message |
| 98 | gemini | uses a generic message for a long non-JSON error body |
| 99 | gemini | rejects when the network request fails |
| 100 | library | ships three ready-made GLB models |
| 101 | library | gives every model a name, format and url |
| 102 | library | exports the same list as the default and named export |
| 103 | lights | lists the four lamp types |
| 104 | lights | defines slider ranges for every lamp |
| 105 | lights | builds a point lamp as a named group with a hidden light |
| 106 | lights | builds a spot lamp with a target at the origin |
| 107 | lights | builds a sun lamp with a fitted orthographic shadow camera |
| 108 | lights | builds an ambient lamp without shadows |
| 109 | lights | falls back to a point lamp for an unknown key |
| 110 | lights | gives every shadow-casting lamp a small positive bias and a normal bias |
| 111 | lights | lightOf finds the real light inside a lamp group |
| 112 | lights | sceneLights lists every non-ambient light in the scene |
| 113 | lights | sceneLights returns an empty list for an empty or missing root |
| 114 | LightSection | renders nothing for an object without a light |
| 115 | LightSection | shows the type, colour and intensity of a point lamp |
| 116 | LightSection | changes the light colour |
| 117 | LightSection | changes the light intensity and shows the new value |
| 118 | LightSection | shows distance and decay for point and spot lamps |
| 119 | LightSection | changes the spot angle and penumbra |
| 120 | LightSection | toggles cast shadows |
| 121 | LightSection | hides shadow, distance and decay controls for an ambient lamp |
| 122 | LightSection | uses the sun intensity range |
| 123 | LightSection | lists every inserted lamp with its own intensity slider |
| 124 | LightSection | does not list lamps that belong to the studio |
| 125 | loadModel | lists every supported model format |
| 126 | loadModel | reads the extension in lower case |
| 127 | loadModel | accepts only supported extensions |
| 128 | loadModel | scales the longest edge to the target size |
| 129 | loadModel | centres in X/Z and rests on y=0 |
| 130 | loadModel | resets the previous transform before measuring |
| 131 | loadModel | handles an empty group without dividing by zero |
| 132 | loadModel | rejects an unsupported format and does not cache the failure |
| 133 | loadModel | releaseModel can be called for a missing entry |
| 134 | meshEdit | collects real meshes and skips helpers |
| 135 | meshEdit | returns an empty list for missing or empty objects |
| 136 | meshEdit | pushes vertices along their normals |
| 137 | meshEdit | grows a closed box on every side |
| 138 | meshEdit | ignores zero, non-numeric amounts and missing geometry |
| 139 | meshEdit | recomputes normals and turns off flat shading |
| 140 | meshEdit | returns the mesh unchanged when geometry is missing |
| 141 | meshEdit | splits long edges into more vertices |
| 142 | meshEdit | returns the mesh unchanged when geometry is missing |
| 143 | meshEdit | flips the scale on the chosen axis |
| 144 | meshEdit | ignores an invalid axis |
| 145 | meshEdit | moves an object down so its lowest point sits on y=0 |
| 146 | meshEdit | works for a group with children |
| 147 | meshEdit | ignores an empty object |
| 148 | meshEdit | clones the object with a copy name and the same transform |
| 149 | meshEdit | returns null for a missing object |
| 150 | meshEdit | unions two overlapping boxes |
| 151 | meshEdit | subtracts the second box from the first |
| 152 | meshEdit | intersects two overlapping boxes |
| 153 | meshEdit | returns null for fewer than two meshes |
| 154 | meshEdit | returns null for an unknown operation |
| 155 | meshEdit | ignores helper meshes |
| 156 | meshEdit | exposes labels for every operation |
| 157 | motionAnimation | returns null when an object has no move record |
| 158 | motionAnimation | normalizes points and clamps the duration |
| 159 | motionAnimation | stores, reads and removes a move without losing other userData |
| 160 | motionAnimation | creates a default loop from the object's current position |
| 161 | motionAnimation | starts at A, reaches B at half time and returns to A |
| 162 | motionAnimation | repeats the loop and handles negative or invalid time |
| 163 | motionAnimation | writes the sampled position onto the object |
| 164 | motionAnimation | collects moved nodes from nested children |
| 165 | motionAnimation | advances a shared clock and caps long frames |
| 166 | motionAnimation | moves several objects with separate loops at the same time |
| 167 | MotionSection | offers an A → B → A motion for a selected cube |
| 168 | MotionSection | edits the start and end positions and the loop time |
| 169 | MotionSection | captures the current position for A or B and returns to A |
| 170 | MotionSection | shows the playback state and toggles the loop |
| 171 | MotionSection | removes the motion and returns the object to A |
| 172 | ParamFields | renders one labelled number input per field |
| 173 | ParamFields | passes the field constraints to the inputs |
| 174 | ParamFields | reports the field key and raw string value on change |
| 175 | ParamFields | shows an empty input for a missing value |
| 176 | ParamFields | sets the column count as a CSS variable |
| 177 | ParamFields | defaults to two columns |
| 178 | pointerDrag | reports false when the pointer did not move |
| 179 | pointerDrag | reports false for a small movement under the threshold |
| 180 | pointerDrag | reports true when the pointer moved more than 5 pixels |
| 181 | pointerDrag | resets the flag after it is read |
| 182 | pointerDrag | ignores movement when no button is down |
| 183 | pointerDrag | stops tracking after pointerup |
| 184 | pointerDrag | stops tracking after pointercancel |
| 185 | pointerDrag | starts a fresh gesture on the next pointerdown |
| 186 | PrimitiveDialog | shows the shape name, fields and default values |
| 187 | PrimitiveDialog | creates the shape with the edited, normalized values |
| 188 | PrimitiveDialog | clamps out-of-range values before creating |
| 189 | PrimitiveDialog | renders the fields of other shapes |
| 190 | PrimitiveDialog | cancels with the Cancel button |
| 191 | PrimitiveDialog | cancels with the close button |
| 192 | PrimitiveDialog | cancels with Escape |
| 193 | PrimitiveDialog | cancels when the veil is clicked but not when the dialog is clicked |
| 194 | PrimitiveDialog | does not create when Cancel or Close is used |
| 195 | primitives | lists the nine basic meshes with labels |
| 196 | primitives | defines fields for every primitive |
| 197 | primitives | returns the default values when params are missing |
| 198 | primitives | keeps valid user values |
| 199 | primitives | clamps values below the minimum |
| 200 | primitives | clamps values above the maximum |
| 201 | primitives | rounds integer fields |
| 202 | primitives | falls back to defaults for non-numeric input |
| 203 | primitives | treats null as zero and clamps it to the minimum |
| 204 | primitives | accepts numeric strings |
| 205 | primitives | uses the cube fields for an unknown key |
| 206 | primitives | defaultPrimitiveParams matches normalizeParams with no input |
| 207 | primitives | centres in X/Z and rests the lowest point on y=0 |
| 208 | primitives | computes a bounding sphere |
| 209 | primitives | builds cube as a named mesh resting on the ground |
| 210 | primitives | builds sphere as a named mesh resting on the ground |
| 211 | primitives | builds cylinder as a named mesh resting on the ground |
| 212 | primitives | builds cone as a named mesh resting on the ground |
| 213 | primitives | builds capsule as a named mesh resting on the ground |
| 214 | primitives | builds torus as a named mesh resting on the ground |
| 215 | primitives | builds knot as a named mesh resting on the ground |
| 216 | primitives | builds star as a named mesh resting on the ground |
| 217 | primitives | builds plane as a named mesh resting on the ground |
| 218 | primitives | uses the requested dimensions |
| 219 | primitives | clamps dimensions before building the geometry |
| 220 | primitives | makes the plane double sided and keeps it out of the shadow map |
| 221 | primitives | keeps solid meshes in the shadow map and single sided |
| 222 | primitives | falls back to a cube for an unknown key |
| 223 | primitives | builds a five-point star as an extruded mesh |
| 224 | primitives | uses the requested number of star points |
| 225 | primitives | rebuilds the geometry and keeps name, material and transform |
| 226 | primitives | clamps reshaped values |
| 227 | primitives | does nothing to a mesh that is not a studio primitive |
| 228 | ResourceManager | shows the model count and the five tabs |
| 229 | ResourceManager | opens the upload picker from the Models tab |
| 230 | ResourceManager | expands the library and inserts a ready-made model |
| 231 | ResourceManager | collapses the library again |
| 232 | ResourceManager | expands templates and builds the rescue helicopter plan |
| 233 | ResourceManager | collapses the template list again |
| 234 | ResourceManager | passes dropped files to onFiles |
| 235 | ResourceManager | ignores drops that do not contain files |
| 236 | ResourceManager | highlights the drop zone while files are dragged over it |
| 237 | ResourceManager | lists every basic mesh and sends the picked one |
| 238 | ResourceManager | lists every lamp and sends the picked one |
| 239 | ResourceManager | lists every curve and sends the picked one |
| 240 | ResourceManager | adds typed text with the Text tab |
| 241 | ResourceManager | falls back to the default text when the input is empty |
| 242 | sceneCommands | rejects a missing or non-object command |
| 243 | sceneCommands | rejects an unknown command type |
| 244 | sceneCommands | trims the command type |
| 245 | sceneCommands | routes every add kind to its handler |
| 246 | sceneCommands | defaults the add kind to mesh |
| 247 | sceneCommands | rejects an unknown add kind |
| 248 | sceneCommands | selects by names or by a single name |
| 249 | sceneCommands | routes every selection and scene command |
| 250 | sceneCommands | routes cursor, view and build commands with their payload |
| 251 | sceneCommands | returns the scene summary for describe |
| 252 | sceneCommands | uses the handler message when one is returned |
| 253 | sceneCommands | falls back to a default message when the handler returns nothing |
| 254 | sceneCommands | turns a handler error into a failed result |
| 255 | sceneCommands | uses a generic message when the thrown value has no message |
| 256 | sceneCommands | executeAll runs every command in order and returns each result |
| 257 | sceneCommands | executeAll returns an empty list for missing input |
| 258 | sceneCommands | returns null outside a provider |
| 259 | sceneCommands | returns the controller from the nearest provider |
| 260 | sceneSpec | lists the nine mesh keys |
| 261 | sceneSpec | maps every alias to a real mesh key |
| 262 | sceneSpec | defines parameters for every mesh |
| 263 | sceneSpec | defines the seven materials and six default colours |
| 264 | sceneSpec | exposes the schema and system prompt |
| 265 | sceneSpec | keeps a six-digit hex colour in lower case |
| 266 | sceneSpec | expands a three-digit hex colour |
| 267 | sceneSpec | falls back to the default palette by index |
| 268 | sceneSpec | fills in the defaults for every mesh |
| 269 | sceneSpec | keeps valid values |
| 270 | sceneSpec | clamps values to the supported range |
| 271 | sceneSpec | rounds integer fields |
| 272 | sceneSpec | ignores fields that do not belong to the mesh |
| 273 | sceneSpec | falls back to defaults for invalid input |
| 274 | sceneSpec | passes through a plain object |
| 275 | sceneSpec | parses a bare JSON string |
| 276 | sceneSpec | parses a fenced json block |
| 277 | sceneSpec | parses JSON surrounded by chatter |
| 278 | sceneSpec | rejects an empty response |
| 279 | sceneSpec | rejects text without a JSON object |
| 280 | sceneSpec | rejects broken JSON |
| 281 | sceneSpec | builds a validated plan from a valid spec |
| 282 | sceneSpec | accepts JSON text as input |
| 283 | sceneSpec | resolves mesh aliases and common casing |
| 284 | sceneSpec | fills in defaults for missing fields |
| 285 | sceneSpec | uses the default plan name and summary |
| 286 | sceneSpec | makes duplicate ids unique |
| 287 | sceneSpec | slugifies ids and falls back when an id is empty |
| 288 | sceneSpec | clamps position, rotation, scale and params |
| 289 | sceneSpec | falls back to plastic for an unknown material |
| 290 | sceneSpec | accepts glass, paint, chrome and rubber materials |
| 291 | sceneSpec | parses star params and clamps its point count |
| 292 | sceneSpec | rejects an empty node list |
| 293 | sceneSpec | rejects a plan over the node limit |
| 294 | sceneSpec | accepts a plan at the node limit |
| 295 | sceneSpec | rejects a node that is not an object |
| 296 | sceneSpec | rejects an unsupported mesh |
| 297 | sceneSpec | moves a node with a missing parent to the top level with a warning |
| 298 | sceneSpec | moves a node that is its own parent to the top level with a warning |
| 299 | sceneSpec | keeps a valid parent link |
| 300 | sceneSpec | rejects a parent cycle |
| 301 | sceneSpec | rejects nesting deeper than the limit |
| 302 | sceneSpec | accepts nesting at the limit |
| 303 | sceneSpec | returns an empty animation list when the spec has none |
| 304 | sceneSpec | resolves part names to node ids and clamps the speed |
| 305 | sceneSpec | fills in safe animation defaults |
| 306 | sceneSpec | gives duplicate animation ids a unique suffix |
| 307 | sceneSpec | keeps a part in the first animation that claims it |
| 308 | sceneSpec | skips nested parts and animations that are not objects |
| 309 | sceneSpec | summarises the plan with the top mesh counts |
| 310 | sceneSpec | uses the singular for one mesh |
| 311 | sceneSpec | falls back to a default name and handles an empty plan |
| 312 | sceneSpec | wraps a plan in one build command |
| 313 | sceneSpec | returns an empty list for an empty or missing plan |
| 314 | setObjectOrigin | returns false when the object has no parent |
| 315 | setObjectOrigin | returns false for an empty object |
| 316 | setObjectOrigin | moves the origin to the centre without moving the visible model |
| 317 | setObjectOrigin | moves the origin to the left, right, top and bottom faces |
| 318 | setObjectOrigin | moves the origin to the 3D cursor without moving the visible model |
| 319 | setObjectOrigin | keeps the visible model in place for a group with children |
| 320 | setObjectOrigin | works when the object sits inside a moved and rotated parent |
| 321 | spinAnimation | does nothing when there are no animations |
| 322 | spinAnimation | wraps the parts in a pivot at the hub and keeps their offset |
| 323 | spinAnimation | supports several pivots and ignores missing or nested parts |
| 324 | spinAnimation | falls back to safe axis, speed, name and pivot defaults |
| 325 | spinAnimation | turns a pivot around its own axis and accumulates the angle |
| 326 | spinAnimation | turns the tail rotor around X and keeps the radius to the hub |
| 327 | spinAnimation | calculates the new position of a point on the main rotor |
| 328 | spinAnimation | caps a long frame and ignores zero, negative or invalid deltas |
| 329 | spinAnimation | skips nodes without spin data |
| 330 | spinAnimation | collects nested pivots from several roots |
| 331 | spinAnimation | reports whether a scene has any spin motion |
| 332 | SpinControl | shows a play button when the rotors are paused |
| 333 | SpinControl | calls onToggle when the play button is pressed |
| 334 | SpinControl | shows a pause button while the rotors are playing |
| 335 | SpinControl | calls onToggle when the pause button is pressed |
| 336 | SpinControl | defaults to the paused state |
| 337 | SpinControl | uses motion labels when the scene has a user move loop |
| 338 | templates | validates as a portable scene plan with no warnings |
| 339 | templates | uses only supported meshes and materials |
| 340 | templates | has the parts that identify a helicopter |
| 341 | templates | has four main rotor blades and three tail rotor blades |
| 342 | templates | has two skid rails, four struts and two cross tubes |
| 343 | templates | puts the glazing on glass and keeps it out of the shadow map |
| 344 | templates | is published as a studio template |
| 345 | templates | declares optional main and tail rotor spin animations |
| 346 | templates | rests on the ground at y = 0 |
| 347 | templates | has realistic overall proportions |
| 348 | templates | keeps every part finite and inside a sane local position range |
| 349 | templates | places the rotor above the fuselage and the skids below it |
| 350 | templates | centres the four-blade rotor on the mast |
| 351 | templates | puts the tail rotor behind the cabin and beside the fin |
| 352 | templates | spans the cockpit with glass in front of the body |
| 353 | templates | mounts a star emblem on both flanks outside the fuselage |
| 354 | templates | wraps the rotor parts in two pivots without moving them |
| 355 | templates | turns both rotors when the spin is advanced |
| 356 | texts | lists the available fonts with unique keys |
| 357 | texts | returns the defaults for empty input |
| 358 | texts | accepts a bare string |
| 359 | texts | keeps valid options |
| 360 | texts | falls back to roboto for an unknown font |
| 361 | texts | clamps size, depth, curve segments and bevel |
| 362 | texts | rounds curve segments |
| 363 | texts | falls back to defaults for non-numeric values |
| 364 | texts | treats null as zero and clamps it to the minimum |
| 365 | texts | replaces an empty value with Text and limits the length |
| 366 | texts | coerces flags to booleans |
| 367 | texts | builds a named extruded text mesh resting on the ground |
| 368 | texts | adds an underline child only when underline is on |
| 369 | texts | supports a different font and bold weight |
| 370 | texts | slants the geometry sideways when italic is on |
| 371 | texts | updates the letters and the stored parameters in place |
| 372 | texts | adds and removes the underline child |
| 373 | texts | keeps stored options that are not passed again |
| 374 | texts | resolves for a known font and falls back to roboto for an unknown one |
| 375 | TransformBar | shows the four transform tools |
| 376 | TransformBar | marks the active tool as pressed |
| 377 | TransformBar | reports the tool key when a button is clicked |
| 378 | TransformBar | shows the keyboard shortcut in the tooltip |
| 379 | ViewMenu | starts closed and opens from the View trigger |
| 380 | ViewMenu | offers the four camera presets |
| 381 | ViewMenu | runs the camera preset and closes the menu |
| 382 | ViewMenu | shows the grid switch state and toggles it |
| 383 | ViewMenu | shows the grid switch as off when the grid is hidden |
| 384 | ViewMenu | shows helper and vibration switches only when the view defines them |
| 385 | ViewMenu | toggles helpers and vibration |
| 386 | ViewMenu | disables isolate selection when there is no selection |
| 387 | ViewMenu | enables isolate selection when there is a selection |
| 388 | ViewMenu | closes on Escape |
| 389 | ViewMenu | closes when the user clicks outside |
| 390 | ViewMenu | stays open when the user clicks inside the menu |
