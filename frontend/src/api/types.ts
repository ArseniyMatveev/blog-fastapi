export interface User {
  id: string
  username: string
  email: string
  created_at: string
}

export interface Post {
  id: string
  title: string
  content: string
  published: boolean
  author_id: string
  created_at: string
}

export interface Comment {
  id: string
  text: string
  post_id: string
  author_id: string
  created_at: string
}

export interface CreateUserInput {
  username: string
  email: string
  password: string
}

export interface UpdateUserInput {
  username?: string
  email?: string
}

export interface RegisterInput {
  username: string
  email: string
  password: string
}

export interface LoginInput {
  username: string
  password: string
}

export interface Token {
  access_token: string
  token_type: string
}

export interface CreatePostInput {
  title: string
  content: string
  published: boolean
  author_id: string
}

export interface UpdatePostInput {
  title?: string
  content?: string
  published?: boolean
}

export interface CreateCommentInput {
  text: string
  post_id: string
  author_id: string
}

export interface ListParams {
  offset?: number
  limit?: number
}

export interface ListPostsParams extends ListParams {
  published?: boolean
  author_id?: string
}
