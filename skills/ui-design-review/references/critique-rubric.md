# Rendered design critique rubric

Score only evidenced dimensions: **1** prevents the task, **2** creates
material friction, **3** serves the stated need, **4** is notably clear and
consistent, **5** resolves the task and hard states with exceptional economy.
Use **unknown** when the supplied evidence does not establish a result.
Do not average away a task blocker or an unverified required state.

| Dimension | What the reviewer checks |
|---|---|
| Coherence | Composition, typography, color, and narrative reinforce the subject and approved direction. |
| Distinctiveness | Choices fit this audience rather than copying a reference or default kit. Weight this only as strongly as the brief warrants. |
| Craft | Layout, density, spacing, state cues, and legibility hold across the provided conditions. |
| Comprehension | Someone new can tell what the screen is, what matters, which choice to make, and what its label promises. |
| Task behavior | Entry, action, feedback, reversal, and recovery work in recorded interactions. Keyboard or controller and accessibility gaps need separate evidence. |

For each finding: `severity | screen/scene + condition | evidence |
observation | user impact | recommended change`.
Identify the capture or trace by revision and condition, then separate a
visible symptom from its possible cause and the observation that would close it.

Calibration examples, using synthetic observations:

- **Material, comprehension:** A billing confirmation says "Continue" and
  does not name what it submits. The capture shows the ambiguity, but not
  whether billing occurs. Recommend consequence-specific copy and verify the
  transition separately.
- **Blocker, task behavior:** In a controller trace, closing an inventory
  dialog focuses a deleted item and subsequent directional presses do nothing.
  Recommend restoring the previous visible item or a documented fallback.
- **Preference, not a defect:** A plain table is less expressive than a card
  grid but supports side-by-side comparison and follows the approved
  high-density brief. Do not recommend a redesign only for novelty.
- **Unverified closure:** A narrow-window regression was recorded in the
  Settings tray. A newer capture shows the profile page, not that tray. Use
  it only for the profile page and request a matched tray capture.
