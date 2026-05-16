<template>
  <div class="pane pane-preview">
    <div class="preview-header">
      <span class="preview-header-label">Preview</span>
    </div>
    <div class="preview-pane" ref="previewPane" @scroll="onScroll">
      <div
        class="preview-content"
        :class="'font-' + store.editorFont"
        ref="previewContent"
        v-html="renderedHtml"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from "vue";
import { useEditorStore } from "../stores/editor";
import { useMarkdown } from "../composables/useMarkdown";

const store = useEditorStore();
const { render, highlight } = useMarkdown();

const previewPane = ref<HTMLElement | null>(null);
const previewContent = ref<HTMLElement | null>(null);

const emit = defineEmits<{ scroll: [headingIndex: number] }>();

const renderedHtml = computed(() => render(store.content));

function getDomHeadingElements(): HTMLElement[] {
  if (!previewContent.value) return [];
  const tags = previewContent.value.querySelectorAll("h1, h2, h3, h4, h5, h6");
  return Array.from(tags) as HTMLElement[];
}

// Re-highlight code blocks after render
watch(renderedHtml, async () => {
  await nextTick();
  if (previewContent.value) {
    highlight(previewContent.value);
  }
});

function onScroll() {
  const pane = previewPane.value;
  if (!pane) return;
  const headingEls = getDomHeadingElements();
  let idx = -1;
  for (let i = headingEls.length - 1; i >= 0; i--) {
    if (headingEls[i].offsetTop <= pane.scrollTop + 60) {
      idx = i;
      break;
    }
  }
  emit("scroll", idx);
}

defineExpose({
  syncScroll(headingIndex: number) {
    const pane = previewPane.value;
    if (!pane || headingIndex < 0) return;
    const headingEls = getDomHeadingElements();
    if (headingIndex < headingEls.length) {
      headingEls[headingIndex].scrollIntoView({ block: "start" });
    }
  },
});
</script>
