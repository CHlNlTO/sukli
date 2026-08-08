beUI motion system

Motion that explains, not distracts.
A practical guide to deciding when something should move, choosing the right token, and shipping motion that stays fast, coherent, and accessible.

Decision framework

Four questions before motion
The best animation decision is often made before touching a duration or spring value.

01
Check frequency
Repeated actions should feel nearly instant. Save expressive motion for moments users see occasionally.

100× a day: no choreography. Rare moments: more delight is allowed.

02
Name the purpose
Motion should explain space, confirm input, show state, or soften a change. Decoration alone is not enough.

If you cannot explain why it moves, remove the movement.

03
Choose the physics
Use ease-out for entrances, ease-in-out for movement, linear for progress, and springs for gestures.

The curve should match what the object is doing, not personal taste.

04
Design the fallback
Reduced motion keeps useful opacity and color feedback while removing travel, scale, and parallax.

Accessibility is a motion state, not an afterthought.

Motion tokens

Use one language everywhere
beUI keeps deliberate motion in shared tokens. Choose by purpose so components feel related without moving identically.

Compare the curves

Same distance and duration. Different jobs.

Replay
EASE_OUT
[0.16, 1, 0.3, 1]
Entrances and exits respond immediately, then settle quietly.

EASE_IN_OUT
[0.77, 0, 0.175, 1]
Objects already on screen accelerate and decelerate naturally.

SPRING_PRESS

Fast, weighted feedback for buttons and other pressable surfaces.

SPRING_LAYOUT

Shared surfaces and indicators that need continuous spatial movement.

Timing

Fast enough to feel immediate
Duration depends on size, distance, and frequency. These ranges are starting points, not targets to hit mechanically.

Interaction
Range
Desired feel
Press feedback
100–160ms
Immediate and physical
Tooltip / popover
125–200ms
Quick, origin-aware
Dropdown / select
150–250ms
Responsive, no waiting
Modal / drawer
200–500ms
Enough time to explain space
Marketing demo
Flexible
Clarity matters more than speed
Under 300ms is the default for interface motion. Longer motion belongs to explanatory demos, deliberate gestures, and large spatial changes.

Recipes

Patterns you can copy
Each recipe connects a purpose to a production token, a reduced-motion state, and a concrete failure mode.

Feedback
Press feedback
A press should acknowledge input before the action finishes. Keep the scale small and the response immediate.

Press me
Purpose
Confirms that the interface heard the user.
Avoid
Large scale changes, slow rebounds, or a spring on every child.
View recipe +
Meaning
Semantic icon motion
Let the icon imitate its real action. A bell swings from its hinge; a download arrow drops toward its tray.

Hover bell
Purpose
Reinforces what the action does without adding another label.
Avoid
The same generic bounce on every icon, or motion on touch hover.
View recipe +
Entrance
Content reveal
Reveal one meaningful surface with a short lift and restrained blur. The motion should finish before it becomes the focus.

Replay
New surface

Ready before focus.

Purpose
Prevents new content from appearing as a jarring visual cut.
Avoid
Half-second UI entrances or a long stagger across every small child.
View recipe +
Movement
Layout continuity
Keep the same surface visible while its footprint changes. Move the shape first, then introduce its label.

Purpose
Preserves object identity while a compact control expands.
Avoid
Direct width tweens or text appearing before the surface makes room.
View recipe +
State change
Content swap
For small view changes, let the old content leave faster than the new content arrives. Keep travel to a few pixels.

Preview
Code
Live component view
Purpose
Clarifies that content changed while the surrounding context stayed put.
Avoid
Large page-like transitions for tabs, filters, or frequently changed views.
View recipe +
Accessibility

Reduced motion is a designed state
Do not remove every transition. Keep feedback that helps comprehension and remove movement that can cause discomfort.

Keep meaning. Remove travel.
Preserve opacity, color, and instant state changes. Drop parallax, large transforms, repeated scale, and spring overshoot.

const reduce = useReducedMotion();

const hidden = {
opacity: 0,
transform: reduce ? "none" : "translateY(8px)",
};

const visible = {
opacity: 1,
transform: "translateY(0px)",
};
