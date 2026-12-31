# ХРЮЧЕВО.exe

The alternate mode is a mobile-first terminal theme. RecipeBook remains the default when no preference is saved. Open the homepage and use the mode switch to change profiles.

- Original recipe database and legacy localStorage keys are unchanged.
- Terminal data uses terminal: prefixes; the mode selector is separately stored in recipebook:mode. This is browser-local profile isolation, not authentication.
- Backups have an explicit mode tag. Legacy untagged v1 backups are accepted only in RecipeBook. Import is additive, as before.
- Timers persist independently across reloads. A timer in an inactive profile cannot play a sound; return to that profile to see its status. Browser background restrictions apply.
- The central RNG button works in both profiles; terminal category/group filters also affect the wheel.
- Terminal UI sounds are short original synthesized cues; the sound setting disables UI cues, not the cooking timer alarm.
- 100 curated recipes. Old saved dishes are loaded from terminal-legacy.json when referenced by favorites, plans or notes. Quantities and cooking times are estimates from the recipe author, not kitchen-tested. Approximate macros are estimated from general ingredient composition, not a verified nutrition database; use packaging values for precision.
- Meat safety guidance: https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures
- Fonts: JetBrains Mono and IBM Plex Sans for the terminal. System fallbacks are provided if fonts cannot be loaded.

## Manual smoke test before deployment
1. In the classic mode add a favorite, note, personal recipe, stock item, diary entry and week plan.
2. Switch to the terminal from the homepage; verify an independent empty personal profile and 100 starting recipes. Add data in every section, then switch back and verify classic data remains intact.
3. Open a terminal recipe; verify ingredient scaling, timer start/+1/close, stars, notes, cooking confirmation and week plan. Verify warehouse → supply transfer.
4. Export both backups; verify each imports only into its originating mode. Test a pre-existing classic backup without a mode field.
5. Open and close RNG during spin, retry with a group filter and open the result. Verify all tabs at widths 320/360/390px and one real phone.
6. Disable UI sounds; confirm no UI cues and cooking timer alarm still works.

No deployment is made by this branch alone.
