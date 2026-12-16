import sql from 'src/lib/postgres'
import { resolveImageUrl } from '@/lib/storage/index.js'

async function list(clubYearLabel = null, search = null, toBeAwardedAt = null) {
  try {
    let result
    if (clubYearLabel && toBeAwardedAt) {
      // Pending awards (not yet awarded) earned at earlier events of the same club year
      result = await sql`
        SELECT DISTINCT a.id, a.name, a.level::text AS level, a.level AS level_order, a.type::text AS type, a.link, a.patch_image_url
        FROM adv_db.awards_children AS ac
        JOIN adv_db.awards AS a ON ac.award_id = a.id
        JOIN adv_db.events AS src ON ac.event_id = src.id
        JOIN adv_db.events AS target ON target.id = ${toBeAwardedAt}
        JOIN adv_db.club_years AS cy ON target.club_year_id = cy.id
        WHERE cy.label = ${clubYearLabel}
          AND src.club_year_id = target.club_year_id
          AND src.event_date < target.event_date
          AND ac.awarded_on IS NULL
        ORDER BY level_order ASC, a.name ASC`
    } else if (clubYearLabel) {
      result = search
        ? await sql`
            SELECT DISTINCT a.id, a.name, a.level::text AS level, a.level AS level_order, a.type::text AS type, a.link, a.patch_image_url
            FROM adv_db.awards AS a
            JOIN adv_db.events_awards AS ea ON ea.award_id = a.id
            JOIN adv_db.events AS ev ON ea.event_id = ev.id
            JOIN adv_db.club_years AS cy ON ev.club_year_id = cy.id
            WHERE cy.label = ${clubYearLabel}
              AND a.name ILIKE ${'%' + search + '%'}
            ORDER BY level_order ASC, a.name ASC
            LIMIT 10`
        : await sql`
            SELECT DISTINCT a.id, a.name, a.level::text AS level, a.level AS level_order, a.type::text AS type, a.link, a.patch_image_url
            FROM adv_db.awards AS a
            JOIN adv_db.events_awards AS ea ON ea.award_id = a.id
            JOIN adv_db.events AS ev ON ea.event_id = ev.id
            JOIN adv_db.club_years AS cy ON ev.club_year_id = cy.id
            WHERE cy.label = ${clubYearLabel}
            ORDER BY level_order ASC, a.name ASC`
    } else {
      result = search
        ? await sql`
            SELECT id, name, level::text AS level, type::text AS type, link, patch_image_url
            FROM adv_db.awards AS a
            WHERE name ILIKE ${'%' + search + '%'}
            ORDER BY a.level ASC, name ASC
            LIMIT 10`
        : await sql`
            SELECT id, name, level::text AS level, type::text AS type, link, patch_image_url
            FROM adv_db.awards AS a
            ORDER BY a.level ASC, name ASC`
    }
    return Promise.all(
      result.map(async (a) => ({
        ...a,
        patchImageUrl: await resolveImageUrl(a.patchImageUrl),
      }))
    )
  } catch (err) {
    console.error(err)
  }
  return []
}

async function getById(id, clubYearLabel = null) {
  try {
    let result
    if (clubYearLabel) {
      result = await sql`
        SELECT
          a.id, a.name, a.level::text AS level, a.type::text AS type, a.link, a.patch_image_url,
          coalesce(json_agg(DISTINCT jsonb_build_object(
            'id', c.id,
            'firstName', c.first_name,
            'lastName', c.last_name,
            'class', cl.class::text,
            'earnedOn', ac.awarded_on,
            'eventId', COALESCE(ac.event_id, ac.award_ceremony_id)
          )) FILTER (WHERE c.id IS NOT NULL AND cc.child_id IS NOT NULL), '[]'::json) AS children_awarded
        FROM adv_db.awards AS a
        LEFT JOIN adv_db.awards_children AS ac ON ac.award_id = a.id
        LEFT JOIN adv_db.children AS c ON ac.child_id = c.id
        LEFT JOIN adv_db.classes_children AS cc
          ON c.id = cc.child_id
          AND cc.club_year_id = (SELECT id FROM adv_db.club_years WHERE label = ${clubYearLabel})
        LEFT JOIN adv_db.classes AS cl ON cc.class_id = cl.id
        WHERE a.id = ${id}
        GROUP BY a.id`
    } else {
      result = await sql`
        SELECT
          a.id, a.name, a.level::text AS level, a.type::text AS type, a.link, a.patch_image_url,
          coalesce(json_agg(DISTINCT jsonb_build_object(
            'id', c.id,
            'firstName', c.first_name,
            'lastName', c.last_name,
            'earnedOn', ac.awarded_on,
            'eventId', COALESCE(ac.event_id, ac.award_ceremony_id)
          )) FILTER (WHERE c.id IS NOT NULL), '[]'::json) AS children_awarded
        FROM adv_db.awards AS a
        LEFT JOIN adv_db.awards_children AS ac ON ac.award_id = a.id
        LEFT JOIN adv_db.children AS c ON ac.child_id = c.id
        WHERE a.id = ${id}
        GROUP BY a.id`
    }
    const award = result[0]
    if (!award) return award
    return { ...award, patchImageUrl: await resolveImageUrl(award.patchImageUrl) }
  } catch (err) {
    console.error(err)
  }
  return null
}

async function create({ name, level, type, link }) {
  const levelValue = level || null
  const result = await sql`
    INSERT INTO adv_db.awards (name, level, type, link)
    VALUES (${name}, ${levelValue}::adv_db.adventurer_class, ${type}::adv_db.award_type, ${link ?? null})
    RETURNING id, name, level::text AS level, type::text AS type, link`
  return result[0]
}

async function update(id, { name, level, type, link }) {
  const levelValue = level || null
  const result = await sql`
    UPDATE adv_db.awards
    SET name = ${name}, level = ${levelValue}::adv_db.adventurer_class, type = ${type}::adv_db.award_type, link = ${link ?? null}
    WHERE id = ${id}
    RETURNING id, name, level::text AS level, type::text AS type, link`
  return result[0]
}

async function updatePatchImageUrl(id, url) {
  const result = await sql`
    UPDATE adv_db.awards
    SET patch_image_url = ${url}
    WHERE id = ${id}
    RETURNING id, patch_image_url`
  return result[0]
}

const awardsService = { list, getById, create, update, updatePatchImageUrl }
export default awardsService
