<template>
  <li class="tree-node">
    <div
      class="tree-row"
      :class="{ 'tree-row--active': isActive }"
      :style="{ paddingLeft: depth * 16 + 8 + 'px' }"
      @click="onClick"
    >
      <span class="tree-arrow" v-if="node.isDir">
        <svg :class="{ rotated: node.expanded }" viewBox="0 0 10 14" fill="currentColor">
          <path d="M1 1l6 6-6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>
        </svg>
      </span>
      <span class="tree-icon">
        <svg v-if="node.isDir" viewBox="0 0 16 16" fill="currentColor">
          <path d="M2 3.5A1.5 1.5 0 013.5 2h2.879a1.5 1.5 0 011.06.44l1.122 1.12H13.5A1.5 1.5 0 0115 5.06V12.5a1.5 1.5 0 01-1.5 1.5h-10A1.5 1.5 0 012 12.5V3.5z"/>
        </svg>
        <svg v-else viewBox="0 0 16 16" fill="currentColor">
          <path d="M3 2h6l2 2h3v10H3V2z"/>
        </svg>
      </span>
      <span class="tree-name">{{ node.name }}</span>
    </div>
    <ul class="tree-children" v-if="node.expanded && node.children.length">
      <TreeNodeItem
        v-for="child in node.children"
        :key="child.path"
        :node="child"
        :depth="depth + 1"
      />
    </ul>
  </li>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useEditorStore } from "../stores/editor";
import { useFileTree, type TreeNode } from "../composables/useFileTree";
import { readTextFile } from "@tauri-apps/plugin-fs";
import { message } from "@tauri-apps/plugin-dialog";

const props = defineProps<{ node: TreeNode; depth: number }>();

const store = useEditorStore();
const { toggleExpand } = useFileTree();

const isActive = computed(() => store.filePath === props.node.path);

async function onClick() {
  if (props.node.isDir) {
    toggleExpand(props.node);
    return;
  }

  // If unsaved changes, confirm before switching
  if (store.isDirty && store.filePath !== props.node.path) {
    const { confirm } = await import("@tauri-apps/plugin-dialog");
    const ok = await confirm(
      "You have unsaved changes. Open this file?",
      { title: "Unsaved Changes", kind: "warning" },
    );
    if (!ok) return;
  }

  try {
    const content = await readTextFile(props.node.path);
    const name = props.node.path.split("/").pop() || "Untitled";
    store.loadFile(props.node.path, name, content);
  } catch (e) {
    await message(`Failed to open file: ${e}`, { title: "Error", kind: "error" });
  }
}
</script>
