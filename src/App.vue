<template>
  <div class="app-layout" :class="'layout-' + store.layoutMode">
    <div class="app-toolbar">
      <Toolbar :sidebar-open="sidebarOpen" @toggle-sidebar="sidebarOpen = !sidebarOpen" />
    </div>
    <div class="app-body">
      <FileTree v-if="sidebarOpen" />
      <div class="app-main">
        <EditorPanel
          ref="editorPanelRef"
          @scroll="onEditorScroll"
        />
        <PreviewPanel
          ref="previewPanelRef"
          @scroll="onPreviewScroll"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import Toolbar from "./components/Toolbar.vue";
import FileTree from "./components/FileTree.vue";
import EditorPanel from "./components/EditorPanel.vue";
import PreviewPanel from "./components/PreviewPanel.vue";
import { useEditorStore } from "./stores/editor";
import { useKeyboardShortcuts } from "./composables/useKeyboardShortcuts";

const store = useEditorStore();
const sidebarOpen = ref(true);

const editorPanelRef = ref<InstanceType<typeof EditorPanel> | null>(null);
const previewPanelRef = ref<InstanceType<typeof PreviewPanel> | null>(null);

let isSyncing = false;

function onEditorScroll(headingIndex: number) {
  if (isSyncing) return;
  isSyncing = true;
  previewPanelRef.value?.syncScroll(headingIndex);
  requestAnimationFrame(() => { isSyncing = false; });
}

function onPreviewScroll(headingIndex: number) {
  if (isSyncing) return;
  isSyncing = true;
  editorPanelRef.value?.syncScroll(headingIndex);
  requestAnimationFrame(() => { isSyncing = false; });
}

// Update window title when title changes
watch(() => store.title, (t) => {
  document.title = t;
}, { immediate: true });

// Keyboard shortcuts
useKeyboardShortcuts();

// Sidebar toggle shortcut
function handleSidebarShortcut(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key === "\\") {
    e.preventDefault();
    sidebarOpen.value = !sidebarOpen.value;
  }
}
window.addEventListener("keydown", handleSidebarShortcut);
</script>
