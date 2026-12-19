import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import stylelint from "stylelint";
import type { Rule, RuleMeta } from "stylelint";

/**
 * Stylelint rule name of the in-repo plugin.
 */
export const ruleName = "abindran/generated-custom-property";

/**
 * Default path of the generated custom property file.
 */
export const DEFAULT_TOKENS_FILE =
  "packages/design-tokens/generated/tokens.css";

/**
 * Custom property prefixes that only the generated file may declare.
 */
export const GENERATED_PREFIXES = [
  "--color-",
  "--font-family-",
  "--spacing-",
  "--radius-",
  "--breakpoint-",
  "--z-index-",
] as const;

/**
 * A group of checked properties and the generated prefix their `var()` must use.
 */
export interface PropertyGroup {
  readonly prefix: string;
  readonly matches: (property: string) => boolean;
}

const COLOR_PROPERTIES = new Set(["color", "background-color"]);
const SPACING_PATTERN =
  /^(margin|padding|inset|scroll-margin|scroll-padding)(-.+)?$|^(gap|row-gap|column-gap|top|right|bottom|left)$/;
const RADIUS_PATTERN = /^border(-.+)?-radius$/;

/**
 * Checked property groups, from the REQ-HAR-003 table.
 */
export const PROPERTY_GROUPS: readonly PropertyGroup[] = [
  { prefix: "--color-", matches: (property) => COLOR_PROPERTIES.has(property) },
  {
    prefix: "--font-family-",
    matches: (property) => property === "font-family",
  },
  { prefix: "--z-index-", matches: (property) => property === "z-index" },
  {
    prefix: "--spacing-",
    matches: (property) => SPACING_PATTERN.test(property),
  },
  { prefix: "--radius-", matches: (property) => RADIUS_PATTERN.test(property) },
];

/**
 * Rule messages of the in-repo plugin.
 */
export const messages = stylelint.utils.ruleMessages(ruleName, {
  unknown: (name: string, prefix: string) =>
    `${name} is not a ${prefix}* custom property declared in the generated file`,
  fallback: (name: string) => `var(${name}) must not have a fallback`,
  declared: (property: string) =>
    `${property} uses a generated prefix and is declared outside the generated file`,
});

/**
 * One `var()` reference found in a declaration value.
 */
export interface VarReference {
  readonly name: string;
  readonly hasFallback: boolean;
}

/**
 * Lists the custom properties declared in a CSS text.
 *
 * @param css - The text of the generated custom property file.
 * @returns Every declared custom property name.
 */
export function declaredCustomProperties(css: string): Set<string> {
  const names = new Set<string>();
  for (const match of css.matchAll(/(--[A-Za-z0-9_-]+)\s*:/g)) {
    names.add(match[1] ?? "");
  }
  return names;
}

/**
 * Lists the `var()` references in a declaration value.
 *
 * @param value - A CSS declaration value.
 * @returns Each referenced custom property and whether it has a fallback.
 */
export function varReferences(value: string): VarReference[] {
  const references: VarReference[] = [];
  for (const match of value.matchAll(/var\(\s*(--[A-Za-z0-9_-]+)\s*([,)])/gi)) {
    references.push({ name: match[1] ?? "", hasFallback: match[2] === "," });
  }
  return references;
}

/**
 * Finds the property group that checks a property.
 *
 * @param property - A CSS property name.
 * @returns The group, or `undefined` when the property is not checked.
 */
export function groupFor(property: string): PropertyGroup | undefined {
  const name = property.toLowerCase();
  return PROPERTY_GROUPS.find((group) => group.matches(name));
}

/**
 * Checks one declaration against the generated custom properties.
 *
 * @param property - The declaration property.
 * @param value - The declaration value.
 * @param declared - Custom properties declared in the generated file.
 * @returns The messages for every problem, empty when the declaration passes.
 */
export function checkDeclaration(
  property: string,
  value: string,
  declared: ReadonlySet<string>,
): string[] {
  const problems: string[] = [];
  if (GENERATED_PREFIXES.some((prefix) => property.startsWith(prefix))) {
    problems.push(messages.declared(property));
  }
  const group = groupFor(property);
  if (group === undefined) {
    return problems;
  }
  for (const reference of varReferences(value)) {
    if (reference.hasFallback) {
      problems.push(messages.fallback(reference.name));
    }
    if (
      !reference.name.startsWith(group.prefix) ||
      !declared.has(reference.name)
    ) {
      problems.push(messages.unknown(reference.name, group.prefix));
    }
  }
  return problems;
}

/**
 * Options of the in-repo plugin.
 */
export interface PluginOptions {
  readonly tokensFile?: string;
}

function readDeclared(tokensFile: string): Set<string> {
  try {
    return declaredCustomProperties(readFileSync(resolve(tokensFile), "utf8"));
  } catch {
    return new Set();
  }
}

const meta: RuleMeta = {
  url: "SDD/specs/001-harness-and-ci/spec.md#req-har-003",
};

const rule: Rule<boolean, PluginOptions> = (primary, secondaryOptions) => {
  return (root, result) => {
    const valid = stylelint.utils.validateOptions(
      result,
      ruleName,
      { actual: primary, possible: [true] },
      {
        actual: secondaryOptions,
        possible: {
          tokensFile: [(value: unknown) => typeof value === "string"],
        },
        optional: true,
      },
    );
    if (!valid) {
      return;
    }
    const declared = readDeclared(
      secondaryOptions?.tokensFile ?? DEFAULT_TOKENS_FILE,
    );
    root.walkDecls((decl) => {
      for (const message of checkDeclaration(decl.prop, decl.value, declared)) {
        stylelint.utils.report({
          ruleName,
          result,
          node: decl,
          message,
          word: decl.prop,
        });
      }
    });
  };
};

rule.ruleName = ruleName;
rule.messages = messages;
rule.meta = meta;

/**
 * The in-repo Stylelint plugin `abindran/generated-custom-property`.
 */
export default stylelint.createPlugin(ruleName, rule);
