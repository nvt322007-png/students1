const API_URL = 'https://jsonplaceholder.typicode.com/posts'

export async function getPosts(signal) {
  const response = await fetch(`${API_URL}?_limit=5`, { signal })
  if (!response.ok) throw new Error('Không tải được bài viết')

  const data = await response.json()
  return data.map(item => ({
    id: `api-${item.id}`,
    author: `Thành viên ${item.userId}`,
    topic: 'Công nghệ',
    content: item.body,
    likes: 0,
    liked: false,
    myReaction: null,
    reactions: { like: 0, love: 0, celebrate: 0 },
    comments: [],
    saved: false,
    image: '',
    createdAt: Date.now() - item.id * 60000,
  }))
}

export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: post.topic,
      body: post.content,
      userId: 1,
    }),
  })
  if (!response.ok) throw new Error('Gửi bài viết thất bại')
  return response.json()
}
