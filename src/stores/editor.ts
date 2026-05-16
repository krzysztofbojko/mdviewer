import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";

export type LayoutMode = "split" | "preview" | "focus";
export type Theme = "light" | "dark" | "system";
export type EditorFont = "system" | "inter" | "jetbrains" | "georgia";

function detectSystemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export const useEditorStore = defineStore("editor", () => {
  const content = ref("");
  const filePath = ref<string | null>(null);
  const fileName = ref("Untitled");
  const isDirty = ref(false);
  const layoutMode = ref<LayoutMode>("split");
  const theme = ref<Theme>(
    (localStorage.getItem("mdviewer-theme") as Theme) || "system",
  );
  const editorFont = ref<EditorFont>(
    (localStorage.getItem("mdviewer-font") as EditorFont) || "system",
  );

  const resolvedTheme = computed(() => {
    if (theme.value === "system") return detectSystemTheme();
    return theme.value;
  });

  const title = computed(() => {
    const dirty = isDirty.value ? "*" : "";
    return `${dirty}${fileName.value} - MD Viewer`;
  });

  watch(resolvedTheme, (t) => {
    document.documentElement.classList.toggle("dark", t === "dark");
  }, { immediate: true });

  watch(theme, (t) => {
    localStorage.setItem("mdviewer-theme", t);
  });

  watch(editorFont, (f) => {
    localStorage.setItem("mdviewer-font", f);
  });

  function setContent(newContent: string) {
    content.value = newContent;
    isDirty.value = true;
  }

  function loadFile(path: string, name: string, text: string) {
    filePath.value = path;
    fileName.value = name;
    content.value = text;
    isDirty.value = false;
  }

  function markSaved() {
    isDirty.value = false;
  }

  function newFile() {
    content.value = "";
    filePath.value = null;
    fileName.value = "Untitled";
    isDirty.value = false;
  }

  function setLayoutMode(mode: LayoutMode) {
    layoutMode.value = mode;
  }

  function setTheme(t: Theme) {
    theme.value = t;
  }

  function setEditorFont(font: EditorFont) {
    editorFont.value = font;
  }

  function insertFormatting(before: string, after: string) {
    const textarea = document.querySelector(
      "#editor-textarea",
    ) as HTMLTextAreaElement | null;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.value.substring(start, end);
    const replacement = before + selected + after;

    content.value =
      content.value.substring(0, start) +
      replacement +
      content.value.substring(end);
    isDirty.value = true;

    // Restore cursor position
    requestAnimationFrame(() => {
      textarea.focus();
      if (selected.length > 0) {
        textarea.selectionStart = start + before.length;
        textarea.selectionEnd = start + before.length + selected.length;
      } else {
        const pos = start + before.length;
        textarea.selectionStart = pos;
        textarea.selectionEnd = pos;
      }
    });
  }

  return {
    content,
    filePath,
    fileName,
    isDirty,
    layoutMode,
    theme,
    editorFont,
    resolvedTheme,
    title,
    setContent,
    loadFile,
    markSaved,
    newFile,
    setLayoutMode,
    setTheme,
    setEditorFont,
    insertFormatting,
  };
});
