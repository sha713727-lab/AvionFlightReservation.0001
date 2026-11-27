import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { SiteImage } from './SiteImage'

/**
 * Renders the content markdown subset (##/### headings, - lists, > quotes, **bold**, [links](url), ![images](url))
 * as React nodes. No raw HTML is ever injected; only http(s) and site-relative URLs are allowed.
 */
const SAFE_URL = /^(https?:\/\/|\/(?!\/))/

export const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part)
    if (link?.[1] && link[2] && SAFE_URL.test(link[2])) {
      return link[2].startsWith('/')
        ? <Link key={index} href={link[2]}>{link[1]}</Link>
        : <a key={index} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>
    }
    return <Fragment key={index}>{part}</Fragment>
  })
}

export function extractHeadings(source: string): { id: string; text: string }[] {
  return source.split('\n').filter((line) => line.startsWith('## ')).map((line) => ({ id: slugify(line.slice(3)), text: line.slice(3).trim() }))
}

export function RichText({ source }: { source: string }) {
  const blocks: ReactNode[] = []
  let list: string[] = []
  const flush = () => {
    if (!list.length) return
    blocks.push(<ul key={`ul-${blocks.length}`}>{list.map((item, i) => <li key={i}>{inline(item)}</li>)}</ul>)
    list = []
  }
  for (const raw of source.split('\n')) {
    const line = raw.trim()
    if (line.startsWith('- ')) { list.push(line.slice(2)); continue }
    flush()
    if (!line) continue
    const image = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(line)
    if (line.startsWith('### ')) blocks.push(<h3 key={blocks.length}>{line.slice(4)}</h3>)
    else if (line.startsWith('## ')) blocks.push(<h2 key={blocks.length} id={slugify(line.slice(3))}>{line.slice(3)}</h2>)
    else if (line.startsWith('> ')) blocks.push(<blockquote key={blocks.length}>{inline(line.slice(2))}</blockquote>)
    else if (image?.[2] && SAFE_URL.test(image[2])) {
      blocks.push(
        <figure key={blocks.length} className="relative my-8 aspect-[16/9] overflow-hidden rounded-2xl">
          <SiteImage src={image[2]} alt={image[1] ?? ''} fill sizes="(min-width:768px) 720px, 100vw" className="object-cover" />
        </figure>,
      )
    } else blocks.push(<p key={blocks.length}>{inline(line)}</p>)
  }
  flush()
  return <div className="prose-legal">{blocks}</div>
}
