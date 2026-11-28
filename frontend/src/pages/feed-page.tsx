import { FileText, PenLine, RotateCcw, Search, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { PostCard } from '@/features/posts/post-card'
import { PostGridSkeleton } from '@/features/posts/post-card-skeleton'
import { useInfinitePosts } from '@/features/posts/hooks'
import { useUserMap } from '@/features/users/hooks'
import { useCurrentUser } from '@/features/auth/hooks'

type PublishedFilter = 'published' | 'drafts' | 'all'

export function FeedPage() {
  const [publishedFilter, setPublishedFilter] =
    useState<PublishedFilter>('published')
  const [authorFilter, setAuthorFilter] = useState('all')
  const [search, setSearch] = useState('')

  const currentUser = useCurrentUser()
  const { data: users, map } = useUserMap()

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfinitePosts({
    published:
      publishedFilter === 'all' ? undefined : publishedFilter === 'published',
    authorId: authorFilter === 'all' ? undefined : authorFilter,
  })

  const posts = useMemo(
    () => data?.pages.flatMap((page) => page) ?? [],
    [data],
  )

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return posts
    return posts.filter(
      (post) =>
        post.title.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query),
    )
  }, [posts, search])

  const hasFilters =
    publishedFilter !== 'published' || authorFilter !== 'all' || search !== ''

  const resetFilters = () => {
    setPublishedFilter('published')
    setAuthorFilter('all')
    setSearch('')
  }

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-secondary via-background to-background p-8 sm:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-gradient-to-br from-violet-500/20 to-sky-500/10 blur-3xl"
        />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <Sparkles className="size-3.5" />
            Блог сообщества
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            Пишите. Читайте. Обсуждайте.
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            Свежие заметки, идеи и размышления авторов Inkwell. Войдите, чтобы
            публиковать и обсуждать.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {currentUser ? (
              <Button asChild>
                <Link to="/posts/new">
                  <PenLine />
                  Написать пост
                </Link>
              </Button>
            ) : (
              <Button asChild>
                <Link to="/login" state={{ from: '/posts/new' }}>
                  <PenLine />
                  Войти и написать
                </Link>
              </Button>
            )}
            <Button variant="outline" asChild>
              <Link to="/authors">Смотреть авторов</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Лента</h2>
            <p className="text-sm text-muted-foreground">
              {posts.length > 0
                ? `Загружено постов: ${filteredPosts.length}`
                : 'Публикации авторов блога'}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Поиск по загруженным постам…"
                className="pl-9 sm:w-64"
                aria-label="Поиск по постам"
              />
            </div>
            <Select
              value={publishedFilter}
              onValueChange={(value) =>
                setPublishedFilter(value as PublishedFilter)
              }
            >
              <SelectTrigger className="sm:w-40" aria-label="Статус публикации">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="published">Опубликованные</SelectItem>
                <SelectItem value="drafts">Черновики</SelectItem>
                <SelectItem value="all">Все статусы</SelectItem>
              </SelectContent>
            </Select>
            <Select value={authorFilter} onValueChange={setAuthorFilter}>
              <SelectTrigger className="sm:w-44" aria-label="Автор">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все авторы</SelectItem>
                {(users ?? []).map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasFilters ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={resetFilters}
                aria-label="Сбросить фильтры"
                title="Сбросить фильтры"
              >
                <RotateCcw className="size-4" />
              </Button>
            ) : null}
          </div>
        </div>

        {isLoading ? (
          <PostGridSkeleton />
        ) : isError ? (
          <ErrorState
            message={getErrorMessage(error)}
            onRetry={() => void refetch()}
          />
        ) : filteredPosts.length === 0 ? (
          <EmptyState
            icon={FileText}
            title={
              search ? 'Ничего не найдено' : 'Здесь пока пусто'
            }
            description={
              search
                ? 'Попробуйте изменить запрос или сбросить фильтры.'
                : hasFilters
                  ? 'По выбранным фильтрам постов нет. Попробуйте другие параметры.'
                  : 'Опубликуйте первый пост — и он появится в ленте.'
            }
            action={
              hasFilters ? (
                <Button variant="outline" onClick={resetFilters}>
                  <RotateCcw />
                  Сбросить фильтры
                </Button>
              ) : currentUser ? (
                <Button asChild>
                  <Link to="/posts/new">
                    <PenLine />
                    Написать пост
                  </Link>
                </Button>
              ) : (
                <Button asChild>
                  <Link to="/register">
                    <PenLine />
                    Создать аккаунт
                  </Link>
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPosts.map((post, index) => (
                <PostCard
                  key={post.id}
                  post={post}
                  author={map.get(post.author_id)}
                  canManage={currentUser?.id === post.author_id}
                  index={index}
                />
              ))}
            </div>

            {hasNextPage ? (
              <div className="flex justify-center pt-2">
                <Button
                  variant="outline"
                  onClick={() => void fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? <Spinner /> : null}
                  Показать ещё
                </Button>
              </div>
            ) : null}
          </>
        )}
      </section>
    </div>
  )
}
