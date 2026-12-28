'use client'

import type {
  OccasionTypesListResponseParsed,
  OccasionTypeSummaryParsed,
} from '@keimelion/sdk/schemas'
import { useId } from 'react'
import { useWatch } from 'react-hook-form'
import { AppLink } from '@/components/shared/app-link'
import { FormRootError } from '@/components/shared/form-root-error'
import { Form } from '@/components/ui/form'
import { FIRST_LIST_NAME_IDS } from '@/features/lists/first-list-name'
import { markFirstListCreated, pickFirstVisitOccasion } from '@/features/lists/first-visit-store'
import { useListForm } from '@/features/lists/hooks/use-list-form'
import { ListFormModes } from '@/features/lists/list-form'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { toKnownOccasionSlug } from '@/lib/occasions/occasion-paper'
import { FirstListName } from './first-list-name'
import { FirstVisitCard } from './first-visit-card'
import { OccasionChoices } from './occasion-choices'

interface FirstListFormProps {
  occasionTypes: OccasionTypesListResponseParsed
}

export function FirstListForm({ occasionTypes }: FirstListFormProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  const { form, submit, isPending } = useListForm({
    type: ListFormModes.CREATE,
    occasionTypeId: null,
    onCreated: ({ id }) => {
      markFirstListCreated(id)
    },
  })
  const occasionTypeId = useWatch({ control: form.control, name: 'occasionTypeId' })
  const picked = occasionTypes.find(({ id }) => id === occasionTypeId) ?? null
  const suggestedName = picked === null ? '' : t(getSuggestedNameId(picked))
  const pick = (occasion: OccasionTypeSummaryParsed): void => {
    const hasOwnName = ![suggestedName, ''].includes(form.getValues('title').trim())
    form.setValue('occasionTypeId', occasion.id)
    if (!hasOwnName) form.setValue('title', t(getSuggestedNameId(occasion)))
    pickFirstVisitOccasion(occasion.slug)
  }
  return (
    <FirstVisitCard aria-labelledby={titleId}>
      <h2
        id={titleId}
        className="text-[27px] leading-8 min-[761px]:text-[34px] min-[761px]:leading-10"
      >
        {t('lists.first_visit.title')}
      </h2>
      <Form {...form}>
        <form
          noValidate
          onSubmit={(event) => {
            void form.handleSubmit(submit)(event)
          }}
        >
          <OccasionChoices
            occasionTypes={occasionTypes}
            selectedId={occasionTypeId}
            isDisabled={isPending}
            onPick={pick}
          />
          {picked === null ? null : (
            <FirstListName
              control={form.control}
              suggestedName={suggestedName}
              isPending={isPending}
            />
          )}
          <FormRootError message={form.formState.errors.root?.server?.message} />
        </form>
      </Form>
      <ReadyMadeHint />
    </FirstVisitCard>
  )
}

function getSuggestedNameId({
  slug,
}: OccasionTypeSummaryParsed): (typeof FIRST_LIST_NAME_IDS)[keyof typeof FIRST_LIST_NAME_IDS] {
  return FIRST_LIST_NAME_IDS[toKnownOccasionSlug(slug)]
}

function ReadyMadeHint(): React.JSX.Element {
  const translateRich = useTranslateRich()
  return (
    <p className="mt-5 text-[15px] leading-[22px] text-muted-foreground">
      {translateRich('lists.first_visit.no_idea', {
        link: (chunks) => (
          <AppLink
            href={AppPaths.INSPIRATION}
            className="rounded-sm font-bold text-hand underline underline-offset-3 focus-ring"
          >
            {chunks}
          </AppLink>
        ),
      })}
    </p>
  )
}
