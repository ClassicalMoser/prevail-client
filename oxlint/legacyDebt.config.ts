/**
 * Files that break a rule this repo now holds, listed so the rule can be on
 * for everything else. Remove a file as it is brought into line; do not add
 * one without a reason.
 */

/**
 * Interface modules that import rules-package values (`traits`,
 * `statModifiers`, `unitFacings`) to fill their controls. Application should
 * hand them the choices, as it already does with `commandCardTraitChoices`.
 */
const interfaceRulesValueDebt: string[] = [
  'src/interface/components/authoring/command-cards/command-card-command-fields.tsx',
  'src/interface/components/authoring/command-cards/command-card-discard-modifiers-section.tsx',
  'src/interface/components/authoring/command-cards/unit-support-variant-fields.tsx',
  'src/interface/components/authoring/modifier-list-editor.tsx',
  'src/interface/components/authoring/restrictions-editor.tsx',
  'src/interface/components/authoring/unit-cards/unit-card-stats-section.tsx',
  'src/interface/components/authoring/unit-cards/unit-card-traits-section.tsx',
  'src/interface/facing-arrow-pad.tsx',
];

export { interfaceRulesValueDebt };
