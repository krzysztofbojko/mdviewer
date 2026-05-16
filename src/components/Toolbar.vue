<template>
  <div class="toolbar">
    <div class="toolbar-group">
      <button
        class="toolbar-btn"
        :class="{ active: sidebarOpen }"
        title="Toggle Sidebar (Cmd+\)"
        @click="emit('toggleSidebar')"
      >
        <svg viewBox="0 0 16 16" fill="currentColor">
          <rect x="1" y="2" width="2.5" height="12" rx="0.5"/>
          <rect x="5.5" y="2" width="9.5" height="12" rx="1" fill="none" stroke="currentColor" stroke-width="1.3"/>
        </svg>
      </button>
    </div>

    <span class="toolbar-divider"></span>

    <div class="toolbar-group">
      <button class="toolbar-btn" title="New (Cmd+N)" @click="fs.newFile()">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M8 3v10M3 8h10" stroke-linecap="round"/>
        </svg>
      </button>
      <button class="toolbar-btn" title="Open (Cmd+O)" @click="fs.openFile()">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M2 4.5V13h12V5H8.5L7 3H4.5L2 4.5z" stroke-linejoin="round"/>
        </svg>
      </button>
      <button class="toolbar-btn" title="Save (Cmd+S)" @click="fs.saveFile()">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M3 13h10V4.5L10.5 2H3v11zM5 2v4h5V2" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>

    <span class="toolbar-divider"></span>

    <div class="toolbar-group">
      <button class="toolbar-btn" title="Bold (Cmd+B)" @click="store.insertFormatting('**', '**')">
        <span style="font-weight:700">B</span>
      </button>
      <button class="toolbar-btn" title="Italic (Cmd+I)" @click="store.insertFormatting('*', '*')">
        <span style="font-style:italic">I</span>
      </button>
      <button class="toolbar-btn" title="Heading" @click="store.insertFormatting('\n## ', '')">
        <span style="font-weight:600">H</span>
      </button>
      <button class="toolbar-btn" title="List" @click="store.insertFormatting('\n- ', '')">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M3 4h10M3 8h10M3 12h10" stroke-linecap="round"/>
          <circle cx="1.5" cy="4" r="0.6" fill="currentColor" stroke="none"/>
          <circle cx="1.5" cy="8" r="0.6" fill="currentColor" stroke="none"/>
          <circle cx="1.5" cy="12" r="0.6" fill="currentColor" stroke="none"/>
        </svg>
      </button>
      <button class="toolbar-btn" title="Link" @click="store.insertFormatting('[', '](url)')">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M6.5 9.5a3 3 0 010-4.24l1.06-1.06a3 3 0 014.24 4.24L10.5 9.5M9.5 6.5a3 3 0 010 4.24l-1.06 1.06a3 3 0 01-4.24-4.24L5.5 6.5" stroke-linecap="round"/>
        </svg>
      </button>
    </div>

    <span class="toolbar-divider"></span>

    <div class="toolbar-group">
      <button
        class="toolbar-btn"
        :class="{ active: store.layoutMode === 'split' }"
        title="Split View (Cmd+1)"
        @click="store.setLayoutMode('split')"
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="1" y="2" width="6" height="12" rx="1"/>
          <rect x="9" y="2" width="6" height="12" rx="1"/>
        </svg>
      </button>
      <button
        class="toolbar-btn"
        :class="{ active: store.layoutMode === 'preview' }"
        title="Preview Only (Cmd+2)"
        @click="store.setLayoutMode('preview')"
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="1" y="2" width="14" height="12" rx="1"/>
          <circle cx="8" cy="8" r="2"/>
          <path d="M1 8h14" stroke-dasharray="1 1"/>
        </svg>
      </button>
      <button
        class="toolbar-btn"
        :class="{ active: store.layoutMode === 'focus' }"
        title="Focus Mode (Cmd+3)"
        @click="store.setLayoutMode('focus')"
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="1" y="2" width="14" height="12" rx="1"/>
          <path d="M3 5h10M3 8h10M3 11h10" stroke-linecap="round"/>
        </svg>
      </button>
    </div>

    <span class="toolbar-divider"></span>

    <div class="toolbar-group">
      <button
        class="toolbar-btn"
        :title="'Theme: ' + store.theme"
        @click="cycleTheme"
      >
        <svg v-if="store.resolvedTheme === 'light'" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="8" cy="8" r="3.5"/>
          <path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.05 3.05l1.06 1.06M11.89 11.89l1.06 1.06M3.05 12.95l1.06-1.06M11.89 4.11l1.06-1.06" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
        </svg>
        <svg v-else viewBox="0 0 16 16" fill="currentColor">
          <path d="M13.5 10.5A5.5 5.5 0 015.5 2.5a5.5 5.5 0 108 8z"/>
        </svg>
      </button>
    </div>

    <div class="toolbar-group">
      <select
        class="toolbar-select"
        :value="store.editorFont"
        @change="onFontChange"
      >
        <option value="system">System</option>
        <option value="inter">Inter</option>
        <option value="jetbrains">JetBrains Mono</option>
        <option value="georgia">Georgia</option>
      </select>
    </div>

    <span class="toolbar-filename">{{ store.displayFileName }}</span>
  </div>
</template>

<script setup lang="ts">
import { useEditorStore, themeCycleOrder, type EditorFont } from "../stores/editor";
import { useFileSystem } from "../composables/useFileSystem";

defineProps<{ sidebarOpen: boolean }>();
const emit = defineEmits<{ toggleSidebar: [] }>();

const store = useEditorStore();
const fs = useFileSystem();

function cycleTheme() {
  const idx = themeCycleOrder.indexOf(store.theme);
  store.setTheme(themeCycleOrder[(idx + 1) % themeCycleOrder.length]);
}

function onFontChange(e: Event) {
  const value = (e.target as HTMLSelectElement).value;
  if (isEditorFont(value)) {
    store.setEditorFont(value);
  }
}

const editorFontValues: EditorFont[] = ["system", "inter", "jetbrains", "georgia"];
function isEditorFont(v: string): v is EditorFont {
  return editorFontValues.includes(v as EditorFont);
}
</script>
