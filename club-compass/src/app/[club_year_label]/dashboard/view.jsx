'use client'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import useChildren from '@/hooks/useChildren'
import useEvents from '@/hooks/useEvents'
import useStaff from '@/hooks/useStaff'
import useClasses from '@/hooks/useClasses'
import useAwards from '@/hooks/useAwards'
import DashboardPage from '@/components/pages/DashboardPage'
import CertificateStatusIcon from '@/components/CertificateStatusIcon'
import { toaster } from '@/components/ui/toaster'

const View = ({
  children: initialChildren = null,
  events: initialEvents = null,
  staff: initialStaff = null,
  classes: initialClasses = null,
  awards: initialAwards = null,
  clubYear = null,
}) => {
  const clubYearLabel = useParams()['club_year_label']
  const router = useRouter()

  const [sortBy, setSortBy] = useState({
    children: { by: null, direction: 'asc' },
    events: { by: null, direction: 'asc' },
    awards: { by: null, direction: 'asc' },
  })

  const { children, loading: loadingChildren } = useChildren(clubYear, sortBy.children, initialChildren)
  const { events, loadingEvents } = useEvents(clubYearLabel, sortBy.events, initialEvents)
  const { staff, loading: loadingStaff } = useStaff(clubYearLabel, initialStaff)
  const { classes, loading: loadingClasses } = useClasses(clubYearLabel, initialClasses)
  const [awardsFilter, setAwardsFilter] = useState('')
  const { awards, loading: loadingAwards } = useAwards(
    clubYearLabel,
    { ...sortBy.awards, filter: awardsFilter },
    initialAwards
  )

  const expiringCertificates = staff.filter((s) => s.certificateStatus === 'expiring').length

  useEffect(() => {
    if (loadingStaff || expiringCertificates === 0) return
    toaster.create({
      id: `expiring-certificates-${clubYearLabel}`,
      type: 'warning',
      title:
        expiringCertificates === 1
          ? '1 staff member has an expiring certificate that needs your attention'
          : `${expiringCertificates} staff have expiring certificates that need your attention`,
      duration: 10000,
      closable: true,
      meta: { href: `/${clubYearLabel}/staff` },
    })
  }, [loadingStaff, expiringCertificates, clubYearLabel])

  function handleSorting(by, tableKey) {
    setSortBy((prev) => {
      const newDirection = prev[tableKey]?.by === by && prev[tableKey]?.direction === 'asc' ? 'desc' : 'asc'
      return { ...prev, [tableKey]: { by, direction: newDirection } }
    })
  }

  const actions = [
    {
      label: 'View Directories',
      href: `/directories`,
    },
  ]

  const cards = [
    {
      title: 'Adventurers',
      description: `${children.length} registered for ${clubYearLabel}`,
      href: `/${clubYearLabel}/adventurers`,
      action: {
        label: 'Enroll Family',
        href: `/${clubYearLabel}/families/enroll`,
      },
      headers: [
        { key: 'profileImageUrl', label: '', sortable: false, type: 'avatar' },
        { key: 'name', label: 'Name', sortable: true },
        { key: 'age', label: 'Age', sortable: true },
        { key: 'class', label: 'Class', sortable: true },
      ],
      data: children,
      loading: loadingChildren,
      sortBy: sortBy.children.by,
      sortDirection: sortBy.children.direction,
      handleSort: (by) => handleSorting(by, 'children'),
      onRowClick: (item) => router.push(`/${clubYearLabel}/adventurers/${item.id}`),
    },
    {
      title: 'Events',
      description: `${events.length} scheduled for ${clubYearLabel}`,
      href: `/${clubYearLabel}/events`,
      action: {
        label: 'Add Event',
        href: `/${clubYearLabel}/events/new`,
      },
      headers: [
        { key: 'title', label: 'Title', sortable: true },
        { key: 'eventDate', label: 'Date', sortable: true },
      ],
      data: events,
      loading: loadingEvents,
      sortBy: sortBy.events.by,
      sortDirection: sortBy.events.direction,
      handleSort: (by) => handleSorting(by, 'events'),
      onRowClick: (item) => router.push(`/${clubYearLabel}/events/${item.id}`),
    },
    {
      title: 'Staff',
      description: `${staff.length} helping in ${clubYearLabel}`,
      href: `/${clubYearLabel}/staff`,
      action: {
        label: 'Enroll Staff',
        href: `/${clubYearLabel}/staff/enroll`,
      },
      headers: [
        {
          key: 'certificateStatus',
          label: '',
          sortable: false,
          type: 'icon',
          render: (item) => <CertificateStatusIcon status={item.certificateStatus} />,
        },
        { key: 'name', label: 'Name', sortable: false },
        { key: 'role', label: 'Role', sortable: false },
      ],
      data: staff,
      loading: loadingStaff,
      onRowClick: (item) => router.push(`/${clubYearLabel}/staff/${item.id}`),
    },
    {
      title: 'Classes',
      description: `Classes instructors in ${clubYearLabel}`,
      href: `/${clubYearLabel}/classes`,
      action: {
        label: 'Update Instructors',
        href: `/${clubYearLabel}/classes/new`,
      },
      headers: [
        { key: 'imageUrl', label: '', sortable: false, type: 'image' },
        { key: 'class', label: 'Class', sortable: false },
        { key: 'instructor', label: 'Instructor', sortable: false },
      ],
      data: classes,
      loading: loadingClasses,
      onRowClick: (item) => router.push(`/${clubYearLabel}/classes/${item.slug}`),
    },

    {
      title: 'Awards',
      description: `${awards.length} offered in ${clubYearLabel}`,
      href: `/${clubYearLabel}/awards`,
      badge: awards?.length ?? 0,
      headers: [
        { key: 'patchImageUrl', label: '', sortable: false, type: 'image' },
        { key: 'name', label: 'Name', sortable: true },
        { key: 'level', label: 'Level', sortable: true },
      ],
      data: awards,
      width: 'medium',
      loading: loadingAwards,
      sortBy: sortBy.awards.by,
      sortDirection: sortBy.awards.direction,
      handleSort: (by) => handleSorting(by, 'awards'),
      onRowClick: (item) => router.push(`/${clubYearLabel}/awards/${item.id}`),
      handleSearch: (val) => setAwardsFilter(val),
      searchPlaceholder: 'Search by name...',
    },
  ]

  return <DashboardPage actions={actions} cards={cards} />
}

export default View
