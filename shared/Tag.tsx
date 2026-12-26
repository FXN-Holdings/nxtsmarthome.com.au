import React, { FC } from 'react'
import { Link } from './link'

interface Props {
  className?: string
  children?: React.ReactNode
  href?: string
}

const Tag: FC<Props> = ({ className, children, href }) => {
  const styles = `nc-tag inline-block rounded-lg border bg-white px-3 py-2 text-sm md:px-4 md:py-2.5 dark:bg-white/5 ${className}`
  if (href?.startsWith('/search/?q=')) {
    const term = new URLSearchParams(href.split('?')[1]).get('q') || ''
    return (
      <form className="inline-block" action="/search/" method="get">
        <button className={styles} name="q" value={term} type="submit">#{children}</button>
      </form>
    )
  }
  return <Link className={styles} href={href || '#'}>#{children}</Link>
}

export default Tag
