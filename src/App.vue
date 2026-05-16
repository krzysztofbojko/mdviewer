<template>
  <div class="app-layout" :class="layoutClass">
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
import { ref, computed } from "vue";
import Toolbar from "./components/Toolbar.vue";
import FileTree from "./components/FileTree.vue";
import EditorPanel from "./components/EditorPanel.vue";
import PreviewPanel from "./components/PreviewPanel.vue";
import { useEditorStore, layoutClassMap } from "./stores/editor";
import { useKeyboardShortcuts } from "./composables/useKeyboardShortcuts";

const store = useEditorStore();
const sidebarOpen = ref(true);

const layoutClass = computed(() => layoutClassMap[store.layoutMode]);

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

useKeyboardShortcuts(sidebarOpen);

document.title = store.title;
store.$subscribe(() => {
  document.title = store.title;
});
</script>
