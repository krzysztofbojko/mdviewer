<template>
  <div class="editor-pane pane pane-editor">
    <textarea
      id="editor-textarea"
      class="editor-textarea"
      :class="'font-' + store.editorFont"
      :value="store.content"
      placeholder="Start writing..."
      @input="onInput"
      @scroll="onScroll"
    ></textarea>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useEditorStore } from "../stores/editor";
import { useMarkdown } from "../composables/useMarkdown";

const store = useEditorStore();
const { extractHeadings, findLastHeadingIndex } = useMarkdown();
const emit = defineEmits<{ scroll: [headingIndex: number] }>();

const headings = computed(() => extractHeadings(store.content));

function onInput(e: Event) {
  const target = e.target as HTMLTextAreaElement;
  store.setContent(target.value);
}

function onScroll(e: Event) {
  const target = e.target as HTMLTextAreaElement;
  const style = getComputedStyle(target);
  const lineHeight = parseFloat(style.lineHeight) || 24;
  const firstVisibleLine = Math.floor(target.scrollTop / lineHeight);
  emit("scroll", findLastHeadingIndex(headings.value, firstVisibleLine));
}

defineExpose({
  syncScroll(headingIndex: number) {
    const textarea = document.querySelector(
      "#editor-textarea",
    ) as HTMLTextAreaElement | null;
    if (!textarea || headingIndex < 0) return;
    const h = headings.value[headingIndex];
    if (!h) return;
    const style = getComputedStyle(textarea);
    const lineHeight = parseFloat(style.lineHeight) || 24;
    textarea.scrollTop = h.line * lineHeight;
  },
});
</script>
