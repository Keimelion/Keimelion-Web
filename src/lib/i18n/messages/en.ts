import addGift from './en/add-gift.json'
import auth from './en/auth.json'
import browse from './en/browse.json'
import collaboration from './en/collaboration.json'
import common from './en/common.json'
import dev from './en/dev.json'
import errorMessages from './en/error.json'
import feedback from './en/feedback.json'
import home from './en/home.json'
import inspiration from './en/inspiration.json'
import invites from './en/invites.json'
import itemSheet from './en/item-sheet.json'
import legal from './en/legal.json'
import lists from './en/lists.json'
import manageReservation from './en/manage-reservation.json'
import myReservations from './en/my-reservations.json'
import privacy from './en/privacy.json'
import profile from './en/profile.json'
import publicList from './en/public-list.json'
import query from './en/query.json'
import reserve from './en/reserve.json'
import share from './en/share.json'

export const enMessages = {
  ...common,
  ...home,
  ...browse,
  ...auth,
  ...lists,
  ...addGift,
  ...itemSheet,
  ...publicList,
  ...inspiration,
  ...reserve,
  ...share,
  ...manageReservation,
  ...myReservations,
  ...profile,
  ...privacy,
  ...invites,
  ...collaboration,
  ...legal,
  ...feedback,
  ...errorMessages,
  ...query,
  ...dev,
} satisfies Record<string, string>

export type MessageId = keyof typeof enMessages
