import { motion } from 'framer-motion'
import { ArrowUpRight, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Post, User } from '@/api/types'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { PostActions } from '@/features/posts/post-actions'
import { excerpt, formatDate, readingTime } from '@/lib/utils'

interface PostCardProps {
  post: Post
  author?: User
  canManage?: boolean
  index?: number
}

export function PostCard({ post, author, canManage, index = 0 }: PostCardProps) {
  const authorName = author?.username ?? 'Неизвестный автор'

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.3), ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      <Card className="group relative flex h-full flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md">
        <div className="flex items-start justify-between gap-2 p-5 pb-0">
          <div className="flex flex-wrap items-center gap-2">
            {post.published ? (
              <Badge variant="success">Опубликовано</Badge>
            ) : (
              <Badge variant="muted">Черновик</Badge>
            )}
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="size-3" />
              {readingTime(post.content)} мин
            </span>
          </div>
          {canManage ? <PostActions post={post} /> : null}
        </div>

        <div className="flex flex-1 flex-col p-5 pt-3">
          <Link to={`/posts/${post.id}`} className="group/title block">
            <h2 className="line-clamp-2 text-lg font-semibold leading-snug tracking-tight transition-colors group-hover/title:text-foreground/80">
              {post.title}
            </h2>
          </Link>
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
            {excerpt(post.content, 160)}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <Avatar name={authorName} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium">{authorName}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(post.created_at, 'd MMM yyyy')}
                </p>
              </div>
            </div>
            <Link
              to={`/posts/${post.id}`}
              className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-all group-hover:bg-secondary group-hover:text-foreground"
              aria-label={`Читать «${post.title}»`}
            >
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
      </Card>
    </motion.article>
  )
}
