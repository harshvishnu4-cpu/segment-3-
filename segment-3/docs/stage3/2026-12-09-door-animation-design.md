# Ananya opens Room 12

The agreed sequence is reach for the handle, push the existing Room 12 door, then walk through. Use matching generated rear-view sprite frames, since the ending camera stays behind Ananya. Preserve her outfit, bag, ponytail and scale.

## Approach
Add a separate transparent six-frame action strip and play it once, synchronized with the existing door tween. Reusing walking frames would not depict a hand reaching; replacing the sprite character with a rig is unnecessary for this interaction.

The action starts before the door moves, holds during the push, and finishes before walking resumes. Reset clears it. Reduced motion skips it. If the new asset fails, retain the current idle/walk behavior. Existing route, dialogue and ending pictures stay intact.
