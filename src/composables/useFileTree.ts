import { ref } from "vue";
import { readDir } from "@tauri-apps/plugin-fs";
import { homeDir } from "@tauri-apps/api/path";

export interface TreeNode {
  name: string;
  path: string;
  isDir: boolean;
  expanded: boolean;
  loaded: boolean;
  children: TreeNode[];
}

const allowedExtensions = ["md", "markdown", "txt"];

function isAllowedFile(name: string): boolean {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  return allowedExtensions.includes(ext);
}

const rootChildren = ref<TreeNode[]>([]);
const loading = ref(false);

export function useFileTree() {
  async function loadDir(path: string): Promise<TreeNode[]> {
    try {
      const entries = await readDir(path);
      const nodes: TreeNode[] = [];

      for (const entry of entries) {
        if (entry.isSymlink) continue;
        if (entry.isDirectory) {
          nodes.push({
            name: entry.name,
            path: path + (path.endsWith("/") ? "" : "/") + entry.name,
            isDir: true,
            expanded: false,
            loaded: false,
            children: [],
          });
        } else if (entry.isFile && isAllowedFile(entry.name)) {
          nodes.push({
            name: entry.name,
            path: path + (path.endsWith("/") ? "" : "/") + entry.name,
            isDir: false,
            expanded: false,
            loaded: true,
            children: [],
          });
        }
      }

      nodes.sort((a, b) => {
        if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
        return a.name.localeCompare(b.name);
      });

      return nodes;
    } catch {
      return [];
    }
  }

  async function loadRoot() {
    loading.value = true;
    const home = await homeDir();
    rootChildren.value = await loadDir(home);
    loading.value = false;
  }

  async function toggleExpand(node: TreeNode) {
    if (node.expanded) {
      node.expanded = false;
      return;
    }
    node.expanded = true;
    if (!node.loaded) {
      node.children = await loadDir(node.path);
      node.loaded = true;
    }
  }

  return { rootChildren, loading, loadRoot, toggleExpand };
}
