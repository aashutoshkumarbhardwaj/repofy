declare module "fs/promises";
declare module "path";
declare module "fs" {
  export interface Dirent {
    name: string;
    isDirectory(): boolean;
  }
}