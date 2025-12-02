import schemaUtils from '@app/schemas'
import { z } from 'zod'

export const formSchema1 = z.object({
  email: schemaUtils.getEmail(),
})

/**
 * Helpers to encode/decode stored first names.
 * Stored form: "Alice (1)"  → base: "Alice"
 */
export const toStoredName = (base: string, contactDisplayIndex: number) =>
  `${base} (${contactDisplayIndex})`

export const toBaseName = (stored: string) =>
  stored.replace(/\s*\(\d+\)$/, '')

const contactSchema = z.object({
  firstName: z
    .array(
      z
        .string()
        .min(1)
        .regex(/\(\d+\)$/, {
          message: 'First name must end with "(<contact index>)", e.g. "Alice (1)"',
        }),
    )
    .min(1, 'Select at least one first name'),
  middleName: schemaUtils.getString(true),
  lastName: schemaUtils.getString(),
})

export const formSchema2 = z.object({
  email: schemaUtils.getEmail(),
  contact: contactSchema,
})

export const formSchema3 = z.object({
  email: schemaUtils.getEmail(),
  contacts: schemaUtils.getObjectArray(contactSchema),
})

export const formSchema4 = z.object({
  optional: z.object({
    text: schemaUtils.getString(true),
    number: schemaUtils.getNumber(true),
    textarea: schemaUtils.getString(true),
    select: schemaUtils.getString(true),
    multiselect: schemaUtils.getStringArray(true),
  }),
  required: z.object({
    text: schemaUtils.getString(),
    number: schemaUtils.getNumberNonNegative(),
    textarea: schemaUtils.getString(),
    select: schemaUtils.getString(),
    multiselect: schemaUtils.getStringArray(),
  }),
})
