<template>
  <div @click="handleContainerClick">
    <FloatLabel variant="on">
      <!-- When options are objects -->
      <MultiSelect
        v-if="isObjectArray"
        v-model="value"
        filter
        fluid
        :disabled="isDisabled"
        :input-id="fieldName"
        :aria-label="ariaLabel"
        :name="fieldName"
        :invalid="!!errorMessage"
        :max-selected-labels="optionSelectedMax"
        :display="optionDisplayFormat"
        :options="internalOptions"
        :option-value="optionValue"
        :option-label="optionLabel"
        @change="emit('change')"
      />
      <!-- When options are primitives (or when we fall back to value as options) -->
      <MultiSelect
        v-else
        v-model="value"
        filter
        fluid
        :disabled="isDisabled"
        :input-id="fieldName"
        :aria-label="ariaLabel"
        :name="fieldName"
        :invalid="!!errorMessage"
        :max-selected-labels="optionSelectedMax"
        :display="optionDisplayFormat"
        :options="internalOptions"
        @change="emit('change')"
      />
      <AppLabel :field="fieldName" :label="label" :is-required="isRequired" />
    </FloatLabel>
    <AppErrorMessage :error="errorMessage" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useField } from 'vee-validate'
import MultiSelect from 'primevue/multiselect'
import FloatLabel from 'primevue/floatlabel'

import AppErrorMessage from './app-error-message.vue'
import AppLabel from './app-label.vue'
import type { AppMultiSelectProps } from './types'
import { DEFAULT_REQUIRED_INDICATOR, isObject } from './utils'

const {
  label,
  options,
  field = undefined,
  optionLabel = 'label',
  optionValue = 'value',
  optionDisplayFormat = 'chip',
  optionSelectedMax = 3,
  isRequired = false,
  isDisabled = false,
} = defineProps<AppMultiSelectProps>()

/**
 * v-model support when used outside vee-validate forms.
 * Inside forms, we sync this with useField via syncVModel.
 */
defineModel<string[] | number[]>()

const emit = defineEmits<{
  change: []
  click: [MouseEvent]
}>()

/**
 * Account for field being used inside or outside of forms.
 * - If `field` prop is provided, use it (e.g. "contacts[0].firstNames")
 * - Otherwise derive from label (e.g. "First Names" -> "FirstNames")
 */
const fieldName = computed(() => {
  return field ? field : label.replaceAll(' ', '')
})

/**
 * Bind to vee-validate field and sync with v-model.
 * NOTE: the value here is an array (string[] | number[]).
 */
const { value, errorMessage } = useField<string[] | number[]>(
  () => fieldName.value,
  undefined,
  {
    syncVModel: true,
  },
)

/**
 * Internal options:
 * - If `options` are provided, use them normally.
 * - If `options` are not provided, fall back to using the current value
 *   as the options array. This is what enables your first-name use case,
 *   where the field already contains values like "Alice (1)", "Bob (2)"
 *   and we just want MultiSelect to display those chips.
 */
const internalOptions = computed(() => {
  if (options && options.length > 0) {
    return options
  }

  const current = value.value ?? []
  return Array.isArray(current) ? current : []
})

const isObjectArray = computed(() => {
  const first = (internalOptions.value && internalOptions.value[0]) ?? null
  return !!first && isObject(first)
})

const ariaLabel = computed(() => {
  return isRequired ? `${DEFAULT_REQUIRED_INDICATOR}${label}` : label
})

/**
 * Emit a click from the container. This lets you do:
 *   <AppMultiSelect @click="openFirstNameDialog(index)" />
 *
 * In your first-name case, you won't rely on the dropdown to change values;
 * you'll open the dialog instead, and write values into the field via
 * setFieldValue in the parent.
 */
const handleContainerClick = (event: MouseEvent) => {
  emit('click', event)
}
</script>
