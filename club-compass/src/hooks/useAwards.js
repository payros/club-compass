import { useEffect, useState } from 'react'
import { fromSnakeCaseToTitleCase } from '@/utils/stringUtils'
import { filterByProps } from '@/utils/arrayUtils'
import { ADVENTURER_CLASSES } from '@/utils/consts'

function transform(raw) {
  return raw.map((a) => {
    const type = a.type ? fromSnakeCaseToTitleCase(a.type) : null
    return {
      id: a.id,
      name: a.name ?? '—',
      type: type ?? '—',
      level: a.level ? fromSnakeCaseToTitleCase(a.level) : 'No level (multi-level award)',
      class: a.level ? fromSnakeCaseToTitleCase(a.level) : '—',
      levelOrder: ADVENTURER_CLASSES[a.level]?.order ?? 99,
      link: a.link || null,
      linkLabel: a.link ? `${a.name ?? ''} ${type ?? ''} requirements`.trim() : '—',
      patchImageUrl: a.patchImageUrl || null,
    }
  })
}

function sortAwards(list, by, direction) {
  if (!by) return list
  const orderDirection = direction === 'asc' ? 1 : -1
  return [...list].sort((a, b) => {
    switch (by) {
      case 'name':
        return a.name.toLowerCase().localeCompare(b.name.toLowerCase()) * orderDirection
      case 'level':
      case 'class':
        return (
          (a.levelOrder - b.levelOrder) * orderDirection || a.name.toLowerCase().localeCompare(b.name.toLowerCase())
        )
      default:
        return 0
    }
  })
}

function prepare(raw, { by, direction, filter }) {
  return filterByProps(sortAwards(transform(raw), by, direction), ['name'], filter)
}

function useAwards(clubYearLabel = null, { by, direction, filter } = {}, initialData = null) {
  const [rawAwards, setRawAwards] = useState(initialData ?? [])
  const [awards, setAwards] = useState(() => (initialData ? prepare(initialData, { by, direction, filter }) : []))
  const [loading, setLoading] = useState(initialData === null)

  useEffect(() => {
    if (initialData !== null) return
    setLoading(true)
    const url = clubYearLabel ? `/api/club-years/${clubYearLabel}/awards` : '/api/awards'
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setRawAwards(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [clubYearLabel])

  // Recompute derived list whenever raw data or sort/filter inputs change
  useEffect(() => {
    if (rawAwards.length === 0) return
    setAwards(prepare(rawAwards, { by, direction, filter }))
  }, [rawAwards, by, direction, filter])

  return { awards, loading }
}

export default useAwards
