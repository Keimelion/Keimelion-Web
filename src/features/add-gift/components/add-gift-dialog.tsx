'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { EditIcon, LinkIcon } from '@/components/icons'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AddGiftStart } from '@/features/add-gift/components/add-gift-start'
import { AlreadyInListPrompt } from '@/features/add-gift/components/already-in-list-prompt'
import { GiftForm } from '@/features/add-gift/components/gift-form'
import { LinkTab } from '@/features/add-gift/components/link-tab'
import {
  AddGiftSteps,
  AddGiftTabs,
  GiftFormModes,
  resolveStepTab,
} from '@/features/add-gift/add-gift'
import type { AddGiftIntent } from '@/features/add-gift/add-gift'
import { useAddGiftFlow } from '@/features/add-gift/hooks/use-add-gift-flow'
import type { AddGiftFlow } from '@/features/add-gift/hooks/use-add-gift-flow'
import type { GiftFormTarget } from '@/features/add-gift/hooks/use-gift-form'
import { useTranslate } from '@/lib/i18n/use-translate'

export interface AddGiftList {
  id: string
  slug: string
}

interface AddGiftDialogProps {
  list: AddGiftList
  intent: AddGiftIntent
  onClose: () => void
}

export function AddGiftDialog({ list, intent, onClose }: AddGiftDialogProps): React.JSX.Element {
  const t = useTranslate()
  const flow = useAddGiftFlow(list.id, intent)
  const isAlreadyInList = flow.step.type === AddGiftSteps.ALREADY_IN_LIST
  return (
    <ResponsiveDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={isAlreadyInList ? t('add_gift.already.title') : t('add_gift.title')}
      description={null}
      footer={null}
      size={isAlreadyInList ? ResponsiveDialogSizes.DEFAULT : ResponsiveDialogSizes.WIDE}
    >
      <AddGiftBody
        flow={flow}

        target={{
          listId: list.id,
          listSlug: list.slug,
          onAdded: onClose,
          onAlreadyInList: flow.showAlreadyInList,
        }}
        onClose={onClose}
      />
    </ResponsiveDialog>
  )
}

interface AddGiftBodyProps {
  flow: AddGiftFlow
  target: GiftFormTarget
  onClose: () => void
}

function AddGiftBody({ flow, target, onClose }: AddGiftBodyProps): React.JSX.Element {
  const { step } = flow
  if (step.type === AddGiftSteps.CHOOSE) {
    return (
      <AddGiftStart
        onReadLink={flow.readLink}
        onFillByHand={() => {
          flow.fillByHand(null)
        }}
      />
    )
  }
  if (step.type === AddGiftSteps.ALREADY_IN_LIST) {
    return <AlreadyInListPrompt match={step} listSlug={target.listSlug} onDone={onClose} />
  }
  return <AddGiftTabsView flow={flow} target={target} onCancel={onClose} />
}

interface AddGiftTabsViewProps {
  flow: AddGiftFlow
  target: GiftFormTarget
  onCancel: () => void
}

function AddGiftTabsView({ flow, target, onCancel }: AddGiftTabsViewProps): React.JSX.Element {
  const t = useTranslate()
  const { step } = flow
  return (
    <Tabs
      value={resolveStepTab(step) ?? AddGiftTabs.LINK}
      onValueChange={(value) => {
        flow.switchTab(value === AddGiftTabs.BY_HAND ? AddGiftTabs.BY_HAND : AddGiftTabs.LINK)
      }}
      className="flex min-w-0 flex-col"
    >
      <TabsList aria-label={t('add_gift.tabs.label')}>
        <TabsTrigger value={AddGiftTabs.LINK}>
          <LinkIcon />
          {t('add_gift.tabs.link')}
        </TabsTrigger>
        <TabsTrigger value={AddGiftTabs.BY_HAND}>
          <EditIcon />
          {t('add_gift.tabs.by_hand')}
        </TabsTrigger>
      </TabsList>
      <TabsContent value={AddGiftTabs.LINK}>
        <LinkTab flow={flow} target={target} onCancel={onCancel} />
      </TabsContent>
      <TabsContent value={AddGiftTabs.BY_HAND}>
        {step.type === AddGiftSteps.BY_HAND ? (
          <GiftForm
            key={step.sourceUrl ?? ''}
            mode={{
              type: GiftFormModes.BY_HAND,
              sourceUrl: step.sourceUrl,
              hasReadFailed: step.hasReadFailed,
            }}

            target={target}
            onCancel={onCancel}
            onFillByHand={null}
          />
        ) : null}
      </TabsContent>
    </Tabs>
  )
}
