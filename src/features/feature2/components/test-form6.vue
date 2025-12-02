<template>
  <div class="grid grid-cols-2 gap-2">
    <div>
      <form class="flex flex-col gap-4 w-full sm:w-56" @submit="onSubmit">
        <div class="flex flex-col gap-1">
          <AppInputText field="email" label="Email" />
          <Button
            type="button"
            size="small"
            icon="pi pi-plus"
            label="Add Contact"
            @click="push(emptyContact)"
          />
          <div v-for="(field, index) in fields" :key="field.key">
            <Fieldset>
              <template #legend>
                <span>{{ `Contact ${index + 1}` }}</span>
                <i
                  v-show="doesSectionContainErrors(`contacts[${index}]`)"
                  class="ml-2 pi pi-times-circle text-red-600"
                />
              </template>
              <div class="flex flex-col gap-1">
                <!-- FIRST NAME: button ↔ AppMultiSelect -->
                <div>
                  <!-- Show button when empty -->
                  <Button
                    v-if="!values.contacts?.[index]?.firstNames?.length"
                    type="button"
                    size="small"
                    label="Select First Names"
                    icon="pi pi-plus"
                    @click="openFirstNameDialog(index)"
                  />

                  <!-- Show AppMultiSelect once we have a value; it will display the chips "Alice (1)", etc. -->
                  <!-- no :options so it falls back to the current value -->
                  <AppMultiSelect
                    v-else
                    :field="`contacts[${index}].firstNames`"
                    label="First Names"
                    placeholder="Select first names"
                    @click="openFirstNameDialog(index)"
                  />
                </div>

                  <!-- If you still want a plain single firstName field instead of array,
                       change firstNames -> firstName everywhere and adjust schema. -->
                <AppInputText :field="`contacts[${index}].middleName`" label="Middle Name" />
                <AppInputText :field="`contacts[${index}].lastName`" label="Last Name" />
              </div>
              <Button
                class="mt-2"
                icon="pi pi-times"
                severity="danger"
                type="submit"
                size="small"
                label="Remove Contact"
                @click="remove(index)"
              />
            </Fieldset>
          </div>
        </div>
        <Button severity="secondary" label="Clear" @click="resetForm()" />
        <Button type="submit" label="Submit" />
      </form>
    </div>
    <div class="overflow-x-auto whitespace-nowrap">
      <p class="font-bold">Raw Form Values</p>
      <pre>{{ values }}</pre>
      <p class="font-bold">Raw Form Errors</p>
      <pre>{{ errors }}</pre>
    </div>

    <!-- Single shared dialog, used for whichever row is “active” -->
    <FirstNameDialog
      v-model:visible="isFirstNameDialogVisible"
      :options="dialogOptions"
      :selected="activeBaseFirstNames"
      @confirm="onFirstNamesSelected"
    />
  </div>
</template>

<script setup lang="ts">
import AppInputText from '@app/components/forms/app-input-text.vue'
import { useToast } from 'primevue/usetoast'
import { useFieldArray, useForm } from 'vee-validate'
import { formSchema3, toBaseName, toStoredName } from '../schemas'
import { scrollToFieldError } from '../utils'
import AppMultiSelect from '@app/components/forms/app-multi-select.vue'
import { computed, ref } from 'vue'
import { normalizeFormValues } from '../utils/name-parsing'

const toast = useToast()

type FirstNameOption = { label: string; value: string }

// Adjust this type to match your Zod schema
interface Contact {
  firstNames: string[] // or string if you only want one selection
  middleName: string
  lastName: string
}

const emptyContact: Contact = {
  firstNames: [],
  middleName: '',
  lastName: '',
}

const {
  handleSubmit,
  resetForm,
  values,
  errors,
  setFieldValue,
} = useForm<{
  email: string
  contacts: Contact[]
}>({
  validationSchema: formSchema3,
  initialValues: {
    email: '',
    contacts: [emptyContact],
  },
})

const { fields, push, remove } = useFieldArray<Contact>('contacts')

// --- dialog state ---
const isFirstNameDialogVisible = ref(false)
const activeContactIndex = ref<number | null>(null)

// Base pool of first names (replace with whatever you actually have)
const ALL_FIRST_NAMES = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank']

/**
 * First names available to the *active* contact as { label, value }:
 * - Start from ALL_FIRST_NAMES_BASE
 * - Remove base names already used by other contacts
 *   (so Alice can't be reused)
 * - label: just base (dialog shows "Alice")
 * - value: base as well
 */
const dialogOptions = computed<FirstNameOption[]>(() => {
  if (!values.contacts) {
    return ALL_FIRST_NAMES_BASE.map((base) => ({
      label: base,
      value: base,
    }))
  }

  const activeIndex = activeContactIndex.value
  const usedByOthers = new Set<string>()

  values.contacts.forEach((contact, idx) => {
    if (idx === activeIndex) return
    contact.firstNames?.forEach((stored) => {
      usedByOthers.add(toBaseName(stored))
    })
  })

  return ALL_FIRST_NAMES_BASE
    .filter((base) => !usedByOthers.has(base))
    .map((base) => ({
      label: base,
      value: base,
    }))
})

/**
 * The currently selected first names for the active contact, as BASE names.
 * (e.g., ["Alice", "Bob"]), even though the form stores them as "Alice (1)".
 */
const activeBaseFirstNames = computed<string[]>(() => {
  const idx = activeContactIndex.value
  if (idx === null) return []
  const stored = values.contacts?.[idx]?.firstNames ?? []
  return stored.map(toBaseName)
})

/**
 * Open the dialog for a specific contact row.
 */
const openFirstNameDialog = (index: number) => {
  activeContactIndex.value = index
  isFirstNameDialogVisible.value = true
}

/**
 * Dialog confirms BASE names; we convert them to stored names with index suffix:
 *   "Alice" + index 0 → "Alice (1)"
 */
const onFirstNamesSelected = (selectedBaseNames: string[]) => {
  if (activeContactIndex.value === null) return

  const displayIndex = activeContactIndex.value + 1 // 1-based for user-facing index
  const storedNames = selectedBaseNames.map((base) =>
    toStoredName(base, displayIndex),
  )

  setFieldValue(
    `contacts[${activeContactIndex.value}].firstNames`,
    storedNames,
  )

  isFirstNameDialogVisible.value = false
  activeContactIndex.value = null
}

/**
 * Submit handlers
 */
const onSubmitSuccess = () => {
  toast.add({ severity: 'success', summary: 'Form submitted.', life: 3000 })

  const normalized = normalizeFormValues(values.value)

  console.log("SEND TO BACKEND:", normalized)

  // Example structure sent to backend:
  // {
  //   email: "abc@example.com",
  //   contacts: [
  //     {
  //       index: 1,
  //       firstNames: [
  //         { base: "Alice", index: 1 },
  //         { base: "Bob", index: 1 }
  //       ],
  //       middleName: "...",
  //       lastName: "..."
  //     },
  //   ]
  // }

  resetForm()
}

const onSubmitError = () => {
  const errorKeys = Object.keys(errors.value)
  if (errorKeys.length > 0) {
    scrollToFieldError(errorKeys[0]!)
  }
}

const onSubmit = handleSubmit(onSubmitSuccess, onSubmitError)

/**
 * Used for showing the red error icon in the Fieldset legend.
 */
const doesSectionContainErrors = (sectionPrefix: string) => {
  return Object.keys(errors.value).some((key) => key.startsWith(sectionPrefix))
}
</script>