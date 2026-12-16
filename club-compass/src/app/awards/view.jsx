'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import useAwards from '@/hooks/useAwards'
import CollectionPage from '@/components/pages/CollectionPage'

const headers = [
  { key: 'patchImageUrl', label: '', type: 'image', sortable: false },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'type', label: 'Type', sortable: false },
  { key: 'class', label: 'Class', sortable: true },
  { key: 'linkLabel', label: 'Link', hrefKey: 'link', hrefExternal: true, sortable: false },
]

export default function View() {
  const router = useRouter()
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState({ by: null, direction: 'asc' })
  const { awards, loading } = useAwards(null, { ...sort, filter })

  function handleSort(by) {
    setSort((prev) => ({
      by,
      direction: prev.by === by && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const breadcrumbs = [{ label: 'Awards' }]

  const actions = [
    {
      label: 'New Award',
      href: `/awards/new`,
    },
  ]

  return (
    <CollectionPage
      breadcrumbs={breadcrumbs}
      title="Awards"
      description="All available awards"
      headers={headers}
      data={awards}
      loading={loading}
      badge={awards?.length ?? 0}
      onRowClick={(item) => router.push(`/awards/${item.id}`)}
      actions={actions}
      sortBy={sort.by}
      sortDirection={sort.direction}
      handleSort={handleSort}
      handleSearch={(val) => setFilter(val)}
      searchPlaceholder="Search by name..."
    />
  )
}
