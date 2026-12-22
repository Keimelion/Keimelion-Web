import type { MessageId } from './en'
import addGift from './fr/add-gift.json'
import auth from './fr/auth.json'
import browse from './fr/browse.json'
import collaboration from './fr/collaboration.json'
import common from './fr/common.json'
import dev from './fr/dev.json'
import errorMessages from './fr/error.json'
import feedback from './fr/feedback.json'
import home from './fr/home.json'
import inspiration from './fr/inspiration.json'
import invites from './fr/invites.json'
import itemSheet from './fr/item-sheet.json'
import legal from './fr/legal.json'
import lists from './fr/lists.json'
import manageReservation from './fr/manage-reservation.json'
import myReservations from './fr/my-reservations.json'
import privacy from './fr/privacy.json'
import profile from './fr/profile.json'
import publicList from './fr/public-list.json'
import query from './fr/query.json'
import reserve from './fr/reserve.json'
import share from './fr/share.json'

export const frMessages = {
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
} satisfies Record<MessageId, string>
