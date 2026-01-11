import antfu from "@antfu/eslint-config";

export default function createEslintConfig(options, ...userConfigs) {
  return antfu({formatters: true, ...options}, ...userConfigs)
}