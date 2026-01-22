// Represents a node in the repository structure tree.
export type FolderNode = {
  name: string;
  path: string;
  children?: FolderNode[];
};

// Raw repository analysis output. Must match the contract exactly.
export type RepoAnalysis = {
  name: string;
  root: string;
  structure: FolderNode;
  techStack: string[];
  entryPoints: string[];
  configs: Record<string, any>;
};

export type RepoConfigs = {
  packageJson?: Record<string, unknown>;
  tsconfig?: Record<string, unknown>;
  envFiles: string[];
};
