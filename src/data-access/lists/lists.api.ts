import type {
  ListDetailParsed,
  ListsAddItemByIdRequestInput,
  ListItemDetailParsed,
  ListsAddItemResponseParsed,
  ListsAddProductRequestInput,
  ListsCreateRequestInput,
  ListsListQueryInput,
  ListsGetItemsResponseParsed,
  ListsListResponseParsed,
  ListsSetVisibilityRequestInput,
  ListsUpdateRequestInput,
} from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

const IMAGE_FIELD = 'image'
const CLEARED_FIELD_VALUE = ''

export async function fetchLists(query: ListsListQueryInput): Promise<ListsListResponseParsed> {
  return apiClient.lists.list(query)
}

export async function fetchList(listId: string): Promise<ListDetailParsed> {
  const { list } = await apiClient.lists.get(listId)
  return list
}

export async function fetchListItems(listId: string): Promise<ListsGetItemsResponseParsed> {
  return apiClient.lists.getItems(listId)
}

export interface SetListVisibilityInput {
  listId: string
  visibility: ListsSetVisibilityRequestInput['visibility']
}

export async function setListVisibility({
  listId,
  visibility,
}: SetListVisibilityInput): Promise<ListDetailParsed> {
  const { list } = await apiClient.lists.setVisibility(listId, { visibility })
  return list
}

export async function createList(input: ListsCreateRequestInput): Promise<ListDetailParsed> {
  const { list } = await apiClient.lists.create(input)
  return list
}

export interface UpdateListInput {
  listId: string
  changes: ListsUpdateRequestInput
  coverImage: File | null
}

export async function updateList({
  listId,
  changes,
  coverImage,
}: UpdateListInput): Promise<ListDetailParsed> {
  const body = coverImage === null ? changes : buildUpdateListFormData(changes, coverImage)
  const { list } = await apiClient.lists.update(listId, body)
  return list
}

export interface DuplicateListInput {
  listId: string
  title: string | null
}

export async function duplicateList({
  listId,
  title,
}: DuplicateListInput): Promise<ListDetailParsed> {
  const { list } = await apiClient.lists.duplicate(listId, title === null ? {} : { title })
  return list
}

export async function deleteList(listId: string): Promise<void> {
  await apiClient.lists.delete(listId)
}

export type AddedListItem = ListsAddItemResponseParsed['listItem']

export interface AddListItemInput {
  listId: string
  product: ListsAddProductRequestInput
  image: File | null
}

export async function addListItem({
  listId,
  product,
  image,
}: AddListItemInput): Promise<AddedListItem> {
  const body = image === null ? product : buildAddProductFormData(product, image)
  const { listItem } = await apiClient.lists.addItem(listId, body)
  return listItem
}

export interface AddCatalogItemInput {
  listId: string
  item: ListsAddItemByIdRequestInput
}

export async function addCatalogItemToList({
  listId,
  item,
}: AddCatalogItemInput): Promise<ListItemDetailParsed> {
  const { listItem } = await apiClient.lists.addItem(listId, item)
  return listItem
}

function buildAddProductFormData(product: ListsAddProductRequestInput, image: File): FormData {
  const formData = new FormData()
  Object.entries(product).forEach(([field, value]) => {
    if (value === undefined || value === null) return
    formData.set(field, typeof value === 'string' ? value : JSON.stringify(value))
  })
  formData.set(IMAGE_FIELD, image)
  return formData
}

function buildUpdateListFormData(changes: ListsUpdateRequestInput, coverImage: File): FormData {
  const formData = new FormData()
  Object.entries(changes).forEach(([field, value]) => {
    if (value === undefined) return
    formData.set(field, toFormDataValue(value))
  })
  formData.set(IMAGE_FIELD, coverImage)
  return formData
}

function toFormDataValue(value: unknown): string {
  if (value === null) return CLEARED_FIELD_VALUE
  return typeof value === 'string' ? value : JSON.stringify(value)
}
