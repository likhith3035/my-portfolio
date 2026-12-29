import { renderToReadableStream } from 'react-dom/server'
import App from './App'
import profile from './data/profile.json'
import { PROJECTS } from './data/projects'
import { DATAVALLEY_CREDENTIAL, SUPRAJA_CREDENTIAL } from './data/experience'

export const galleryImages = PROJECTS.flatMap(project => (project.screenshots || []).map(screen => screen.src))

export const previews = [
  ...PROJECTS.map(project => project.coverImage),
  ...PROJECTS.find(project => project.id === 'auramusic').screenshots.map(screen => screen.src),
  ...PROJECTS.find(project => project.id === 'owndocs').screenshots.map(screen => screen.src),
].filter(src => src && !src.endsWith('.svg'))

export async function render() {
  const stream = await renderToReadableStream(<App />)
  await stream.allReady
  const markup = await new Response(stream).text()
  const [site, page, person] = profile
  const projects = {
    '@type': 'ItemList',
    '@id': site.url + '#projects',
    name: 'Selected projects by Kami Likhith',
    numberOfItems: PROJECTS.length,
    itemListElement: PROJECTS.map((project, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'SoftwareApplication',
        name: project.title,
        description: project.id === 'auramusic'
          ? 'Kotlin Multiplatform music player for Android, desktop and Android TV with 150+ downloads, synced listening rooms and offline lyrics.'
          : project.shortDesc,
        url: project.liveLink || (project.link !== person.sameAs[0] ? project.link : undefined),
        image: new URL(project.coverImage, site.url).href,
        author: { '@id': person['@id'] },
      },
    })),
  }
  const roles = [
    [DATAVALLEY_CREDENTIAL, '2026-05-01', '2026-06-30'],
    [SUPRAJA_CREDENTIAL, '2025-06', '2025-07'],
  ].map(([job, startDate, endDate]) => ({
    '@type': 'EmployeeRole',
    roleName: job.title.split(' — ')[0],
    startDate, endDate,
    description: job.desc,
    worksFor: { '@type': 'Organization', name: job.org.split(' · ')[0] },
  }))
  const graph = [site, { ...page, mentions: { '@id': projects['@id'] } }, { ...person, worksFor: roles }, projects]
  return { markup, schema: { '@context': 'https://schema.org', '@graph': graph } }
}
