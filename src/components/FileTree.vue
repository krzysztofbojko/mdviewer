<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <span class="sidebar-title">Files</span>
      <button class="sidebar-refresh-btn" title="Refresh" @click="refresh">&#x21bb;</button>
    </div>
    <div class="sidebar-tree" v-if="!loading">
      <template v-for="node in rootChildren" :key="node.path">
        <TreeNodeItem :node="node" :depth="0" />
      </template>
      <p class="sidebar-empty" v-if="rootChildren.length === 0">
        No Markdown files found
      </p>
    </div>
    <p class="sidebar-loading" v-else>Loading...</p>
  </aside>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useFileTree } from "../composables/useFileTree";
import TreeNodeItem from "./TreeNodeItem.vue";

const { rootChildren, loading, loadRoot } = useFileTree();

onMounted(() => loadRoot());

function refresh() {
  loadRoot();
}
</script>
