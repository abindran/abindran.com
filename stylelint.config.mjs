const cssWideKeywords = [
  "inherit",
  "initial",
  "unset",
  "revert",
  "revert-layer",
];
const spacingProperties = [
  "/^(margin|padding|inset|scroll-margin|scroll-padding)(-.+)?$/",
  "/^(gap|row-gap|column-gap|top|right|bottom|left)$/",
];
const radiusProperties = "/^border(-.+)?-radius$/";

export default {
  plugins: [
    "stylelint-declaration-strict-value",
    "./scripts/stylelint/generated-custom-property.ts",
  ],
  ignoreFiles: ["packages/design-tokens/generated/**", "**/dist/**"],
  rules: {
    "scale-unlimited/declaration-strict-value": [
      [
        "color",
        "background-color",
        "font-family",
        "z-index",
        ...spacingProperties,
        radiusProperties,
      ],
      {
        severity: "error",
        disableFix: true,
        expandShorthand: true,
        ignoreVariables: true,
        ignoreFunctions: false,
        ignoreValues: {
          color: [...cssWideKeywords, "currentColor", "transparent"],
          "background-color": [
            ...cssWideKeywords,
            "currentColor",
            "transparent",
          ],
          "font-family": cssWideKeywords,
          "z-index": ["auto", ...cssWideKeywords],
          [spacingProperties[0]]: ["0", "auto", ...cssWideKeywords],
          [spacingProperties[1]]: ["0", "auto", ...cssWideKeywords],
          [radiusProperties]: ["0", ...cssWideKeywords],
        },
      },
    ],
    "abindran/generated-custom-property": [true, { severity: "error" }],
    "media-feature-name-disallowed-list": [
      ["/^(min-|max-)?(device-)?width$/"],
      { severity: "error" },
    ],
  },
};
