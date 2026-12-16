'use client'
import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import useAwards from '@/hooks/useAwards'
import CollectionPage from '@/components/pages/CollectionPage'

const headers = [
  { key: 'patchImageUrl', label: '', type: 'image', sortable: false },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'type', label: 'Type', sortable: false },
  { key: 'level', label: 'Level', sortable: true },
  { key: 'linkLabel', label: 'Link', hrefKey: 'link', hrefExternal: true, sortable: false },
]

export default function View() {
  const clubYearLabel = useParams()['club_year_label']
  const router = useRouter()
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState({ by: null, direction: 'asc' })
  const { awards, loading } = useAwards(clubYearLabel, { ...sort, filter })

  function handleSort(by) {
    setSort((prev) => ({
      by,
      direction: prev.by === by && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const breadcrumbs = [{ label: 'Awards' }]

  return (
    <CollectionPage
      breadcrumbs={breadcrumbs}
      clubName={`${clubYearLabel} Club`}
      title="Awards"
      description={`Awards for the ${clubYearLabel} club year`}
      headers={headers}
      data={awards}
      loading={loading}
      badge={awards?.length ?? 0}
      sortBy={sort.by}
      sortDirection={sort.direction}
      handleSort={handleSort}
      onRowClick={(item) => router.push(`/awards/${item.id}`)}
      handleSearch={(val) => setFilter(val)}
      searchPlaceholder="Search by name..."
    />
  )
}
