import type { RepoConfigs } from "../types/analysis";

function collectDependencies(configs: RepoConfigs): string[] {
  const packageJson = configs.packageJson ?? {};
  const dependencies = (packageJson as Record<string, unknown>).dependencies;
  const devDependencies = (packageJson as Record<string, unknown>).devDependencies;

  const deps = [
    ...Object.keys((dependencies as Record<string, string>) ?? {}),
    ...Object.keys((devDependencies as Record<string, string>) ?? {}),
  ];

  return deps;
}

export function detectTechStack(configs: RepoConfigs): string[] {
  const deps = collectDependencies(configs);
  const stack = new Set<string>();

  if (deps.includes("react")) stack.add("React");
  if (deps.includes("next")) stack.add("Next.js");
  if (deps.includes("vue")) stack.add("Vue");
  if (deps.includes("svelte")) stack.add("Svelte");
  if (deps.includes("express")) stack.add("Express");
  if (deps.includes("fastify")) stack.add("Fastify");
  if (deps.includes("typescript")) stack.add("TypeScript");
  if (deps.includes("jest")) stack.add("Jest");
  if (deps.includes("vitest")) stack.add("Vitest");

  if (configs.tsconfig) {
    stack.add("TypeScript");
  }

  if (stack.size === 0) {
    stack.add("Unknown");
  }

  return Array.from(stack).sort();
}
