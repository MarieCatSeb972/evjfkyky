import { createServerFn } from '@tanstack/react-start'
import { desc, eq } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '../../db/index.js'
import { attendees, guestbookMessages } from '../../db/schema.js'

const attendanceSchema = z.object({
  name: z.string().trim().min(2, 'Indique ton prénom.').max(60),
  email: z.string().trim().email('Indique une adresse e-mail valide.'),
  paymentMethod: z.enum(['Carte bancaire', 'PayPal', 'Virement']),
})

const guestbookSchema = z.object({
  author: z.string().trim().min(2, 'Indique ton prénom.').max(60),
  message: z.string().trim().min(8, 'Écris au moins quelques mots pour KYKY.').max(600),
})

export const getEventCommunity = createServerFn({ method: 'GET' }).handler(async () => {
  const [confirmedGuests, messages] = await Promise.all([
    db
      .select({ id: attendees.id, name: attendees.name, createdAt: attendees.createdAt })
      .from(attendees)
      .where(eq(attendees.confirmed, true))
      .orderBy(desc(attendees.createdAt)),
    db
      .select({
        id: guestbookMessages.id,
        author: guestbookMessages.author,
        message: guestbookMessages.message,
        createdAt: guestbookMessages.createdAt,
      })
      .from(guestbookMessages)
      .where(eq(guestbookMessages.approved, true))
      .orderBy(desc(guestbookMessages.createdAt))
      .limit(12),
  ])

  return { attendees: confirmedGuests, messages }
})

export const confirmAttendance = createServerFn({ method: 'POST' })
  .inputValidator(attendanceSchema)
  .handler(async ({ data }) => {
    const [guest] = await db
      .insert(attendees)
      .values(data)
      .onConflictDoUpdate({
        target: attendees.email,
        set: {
          name: data.name,
          paymentMethod: data.paymentMethod,
          confirmed: true,
        },
      })
      .returning({ id: attendees.id, name: attendees.name })

    return guest
  })

export const addGuestbookMessage = createServerFn({ method: 'POST' })
  .inputValidator(guestbookSchema)
  .handler(async ({ data }) => {
    const [entry] = await db
      .insert(guestbookMessages)
      .values(data)
      .returning({
        id: guestbookMessages.id,
        author: guestbookMessages.author,
        message: guestbookMessages.message,
        createdAt: guestbookMessages.createdAt,
      })

    return entry
  })
