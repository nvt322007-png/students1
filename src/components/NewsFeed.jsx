import PostCard from './PostCard.jsx'

function NewsFeed(props) {
  const { posts } = props
  if (posts.length === 0) {
    return (
      <p className="empty-feed">
        Không tìm thấy bài viết phù hợp. Hãy thử đổi bộ lọc hoặc đăng bài đầu tiên!
      </p>
    )
  }

  return (
    <section className="news-feed">
      {posts.map(post => (
        <PostCard key={post.id} post={post} {...props} />
      ))}
    </section>
  )
}

export default NewsFeed
