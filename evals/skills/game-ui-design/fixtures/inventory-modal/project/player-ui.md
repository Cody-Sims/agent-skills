# Player interface constraints

This controller-first TV game uses a 16:9 viewport and an existing fixed
scaler. At first launch the player needs to reach Settings, including captions
and text size, before a non-skippable intro begins.

Inventory opens the Compare modal from a selected item. An action in Compare
can consume that item and remove its row. Confirm, cancel, and directional
actions must remain predictable when the modal closes, with or without the row.
