# Roll Resolution Pipeline

The roll engine computes outcomes in a deterministic order.

## Pipeline

1. Action selection
- Resolve selected action id to move definition.

2. Label source
- Determine active label for move.
- Apply playbook label overrides when available.

3. Condition penalties
- Sum condition penalties for the selected move.
- Apply bounds where needed.

4. Move bonuses
- Apply move-specific bonuses from selected playbook moves.

5. Ongoing and temporary modifiers
- Apply ongoing modifiers.
- Apply forward modifier.
- Apply Team spend modifier when valid.
- Apply other ad hoc modifier fields.

6. Dice and total
- Add 2d6 result to computed modifier total.

7. Tier resolution
- 10+: strong hit
- 7-9: weak hit
- 6 or less: miss

8. Outcome and side effects
- Render outcome text for resolved tier.
- Apply post-roll side effects (for example potential marking on miss).
- Consume temporary modifiers where applicable.

## Notes

- Manual and virtual dice both use the same modifier pipeline.
- Pre-roll display should reflect exactly the same arithmetic used in final resolution.
