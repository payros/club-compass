'use client'
import { useParams, useRouter } from 'next/navigation'

import ResourcePage from '@/components/pages/ResourcePage'
import useClasses from '@/hooks/useClasses'
import { fromDateToString } from '@/utils/dateUtils'
import { fromSnakeCaseToTitleCase } from '@/utils/stringUtils'
import { ADVENTURER_CLASSES } from '@/utils/consts'

// One row per award; classes are combined as 'All Classes' or a comma-separated list
function groupAwardsByClass(awards, allClassSlugs) {
  const grouped = new Map()
  for (const a of awards) {
    if (!grouped.has(a.id)) grouped.set(a.id, { ...a, classSlugs: new Set() })
    if (a.class) grouped.get(a.id).classSlugs.add(a.class)
  }
  return Array.from(grouped.values()).map(({ classSlugs, ...a }) => {
    const sorted = [...classSlugs].sort(
      (x, y) => (ADVENTURER_CLASSES[x]?.order ?? 99) - (ADVENTURER_CLASSES[y]?.order ?? 99)
    )
    const coversAll = allClassSlugs.length > 0 && allClassSlugs.every((slug) => classSlugs.has(slug))
    return {
      ...a,
      class: coversAll ? 'All Classes' : sorted.length ? sorted.map(fromSnakeCaseToTitleCase).join(', ') : '—',
    }
  })
}

export default function View({ event }) {
  const { club_year_label: clubYearLabel, event_id: eventId } = useParams()
  const router = useRouter()
  const { classes, loading: loadingClasses } = useClasses(clubYearLabel)
  const loadingEvent = false
  const groupedAwards = groupAwardsByClass(
    event?.awards ?? [],
    classes.map((c) => c.slug)
  )

  const breadcrumbs = [{ label: 'Events', href: `/${clubYearLabel}/events` }, { label: event?.title ?? 'Event' }]

  const fields = event
    ? [
        { label: 'Date', value: event.eventDate ? fromDateToString(event.eventDate) : '—' },
        { label: 'Award Ceremony', value: event.awardCeremony ? 'Yes' : 'No' },
        { label: 'Number of Attendees', value: event.children?.length ?? 0 },
        { label: 'Number of Awards', value: groupedAwards.length },
      ]
    : []

  const actions = [
    {
      label: 'Edit Event',
      href: `/${clubYearLabel}/events/${eventId}/edit`,
    },
    {
      label: 'Edit Awards',
      href: `/${clubYearLabel}/events/${eventId}/edit-awards`,
    },
    {
      label: 'Roll Call',
      href: `/${clubYearLabel}/events/${eventId}/roll-call`,
    },
    ...(event?.awardCeremony
      ? [{ label: 'Awards Report', href: `/${clubYearLabel}/events/${eventId}/awards-report` }]
      : []),
  ]

  const relatedCards = [
    {
      title: 'Attendees',
      headers: [{ key: 'name', label: 'Name', sortable: false }],
      data:
        event?.children?.map((a) => ({
          id: a.id,
          name: `${a.firstName} ${a.lastName}`,
        })) ?? [],
      loading: loadingEvent,
      onRowClick: (item) => router.push(`/${clubYearLabel}/adventurers/${item.id}`),
    },
    {
      title: 'Awards',
      width: 'medium',
      headers: [
        { key: 'patchImageUrl', label: '', type: 'image', sortable: false },
        { key: 'name', label: 'Award Name', sortable: false },
        { key: 'class', label: 'Class', sortable: false },
      ],
      data: groupedAwards.map((a) => ({
        id: a.id,
        patchImageUrl: a.patchImageUrl ?? null,
        name: a.name,
        class: a.class,
      })),
      loading: loadingEvent || loadingClasses,
    },
  ]

  return (
    <ResourcePage
      breadcrumbs={breadcrumbs}
      title={event?.title ?? 'Event'}
      loading={loadingEvent}
      fields={fields}
      relatedCards={relatedCards}
      actions={actions}
    />
  )
}
