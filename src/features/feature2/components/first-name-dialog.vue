<template>
  <Dialog
    :visible="visible"
    modal
    header="Select First Names"
    :closable="false"
    @update:visible="(val) => emit('update:visible', val)"
  >
    <div class="flex flex-col gap-3">
      <p class="text-sm text-gray-600">
        Choose one or more first names. Names already used by other contacts are hidden.
      </p>

      <MultiSelect
        v-model="localSelected"
        :options="options"
        optionLabel="label"
        optionValue="value"
        placeholder="Select first names"
        display="chip"
        class="w-full"
      />
    </div>

    <template #footer>
      <Button
        label="Cancel"
        severity="secondary"
        @click="emit('update:visible', false)"
      />
      <Button
        label="OK"
        @click="confirmSelection"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import Dialog from 'primevue/dialog'
import MultiSelect from 'primevue/multiselect'
import Button from 'primevue/button'

type FirstNameOption = { label: string; value: string }

const props = defineProps<{
  visible: boolean
  options: FirstNameOption[]
  // base names, e.g., ["Alice", "Bob"]
  selected: string[]
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'confirm', value: string[]): void
}>()

// Local selection state inside the dialog (base names)
const localSelected = ref<string[]>([])

// Keep localSelected in sync with the parent-provided selected values
watch(
  () => props.selected,
  (newVal) => {
    localSelected.value = [...(newVal ?? [])]
  },
  { immediate: true, deep: true },
)

const confirmSelection = () => {
  emit('confirm', localSelected.value)
  emit('update:visible', false)
}
</script>
