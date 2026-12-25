import { useState } from 'react'

const reactions = [
  { id: 'like', label: 'Thích', icon: '👍' },
  { id: 'love', label: 'Yêu thích', icon: '❤️' },
  { id: 'celebrate', label: 'Chúc mừng', icon: '🎉' },
]

function formatTime(timestamp) {
  const minutes = Math.floor((Date.now() - timestamp) / 60000)
  if (minutes < 1) return 'Vừa xong'
  if (minutes < 60) return `${minutes} phút trước`
  if (minutes < 1440) return `${Math.floor(minutes / 60)} giờ trước`
  return new Date(timestamp).toLocaleDateString('vi-VN')
}

function PostCard({
  post,
  onReact,
  onAddComment,
  onToggleSaved,
  onViewProfile,
  onFollow,
  currentUser,
  following,
}) {
  const [expanded, setExpanded] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [showReactions, setShowReactions] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [commentError, setCommentError] = useState('')
  const isLongPost = post.content.length > 120
  const totalReactions = Object.values(post.reactions).reduce((total, count) => total + count, 0)
  const myReaction = reactions.find(reaction => reaction.id === post.myReaction)

  function handleCommentSubmit(event) {
    event.preventDefault()
    if (!commentText.trim()) {
      setCommentError('Vui lòng nhập nội dung bình luận.')
      return
    }
    onAddComment(post.id, commentText.trim())
    setCommentText('')
    setCommentError('')
  }

  return (
    <article className="post-card">
      <div className="post-meta">
        <button
          className="author-avatar"
          type="button"
          onClick={() => onViewProfile(post.author)}
          aria-label={`Xem hồ sơ ${post.author}`}
        >{post.author.charAt(0).toUpperCase()}</button>
        <div className="author-info">
          <button className="author-name" type="button" onClick={() => onViewProfile(post.author)}>
            {post.author}
          </button>
          <span>{formatTime(post.createdAt)} · {post.topic}</span>
        </div>
        {post.author !== currentUser && (
          <button
            className={`post-follow-button ${following.includes(post.author) ? 'following' : ''}`}
            type="button"
            onClick={() => onFollow(post.author)}
          >{following.includes(post.author) ? 'Đang theo dõi' : '+ Theo dõi'}</button>
        )}
        <button
          className={`save-button ${post.saved ? 'saved' : ''}`}
          type="button"
          aria-label={post.saved ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}
          title={post.saved ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}
          onClick={() => onToggleSaved(post.id)}
        >{post.saved ? '▣' : '▢'}</button>
      </div>
      <p className="post-content">
        {expanded || !isLongPost
          ? post.content
          : post.content.slice(0, 120) + '...'}
      </p>
      {isLongPost && (
        <button className="expand-button" type="button" onClick={() => setExpanded(value => !value)}>
          {expanded ? 'Thu gọn' : 'Xem thêm'}
        </button>
      )}
      {post.image && <img className="post-image" src={post.image} alt="Ảnh đính kèm bài viết" />}
      <div className="post-summary">
        {totalReactions > 0 && (
          <span className="reaction-summary">
            <span aria-hidden="true">👍❤️🎉</span> {totalReactions}
          </span>
        )}
        <button type="button" onClick={() => setShowComments(value => !value)}>
          {post.comments.length} bình luận
        </button>
      </div>
      <div className="post-actions">
        <div className="reaction-wrap">
          <button
            className={`like-button ${myReaction ? 'liked' : ''}`}
            type="button"
            aria-expanded={showReactions}
            onClick={() => setShowReactions(value => !value)}
          >
            <span aria-hidden="true">{myReaction?.icon || '♡'}</span>
            {myReaction?.label || 'Thích'}
          </button>
          {showReactions && (
            <div className="reaction-picker" aria-label="Chọn cảm xúc">
              {reactions.map(reaction => (
                <button
                  type="button"
                  key={reaction.id}
                  title={reaction.label}
                  aria-label={reaction.label}
                  onClick={() => {
                    onReact(post.id, reaction.id)
                    setShowReactions(false)
                  }}
                >{reaction.icon}</button>
              ))}
            </div>
          )}
        </div>
        <button
          className={`comment-button ${showComments ? 'active' : ''}`}
          type="button"
          onClick={() => setShowComments(value => !value)}
        >
          <span aria-hidden="true">◯</span>
          Bình luận
          {post.comments.length > 0 && <strong>{post.comments.length}</strong>}
        </button>
      </div>
      {showComments && (
        <section className="comments-section" aria-label="Bình luận">
          {post.comments.length === 0 ? (
            <p className="no-comments">Chưa có bình luận nào.</p>
          ) : (
            <div className="comments-list">
              {post.comments.map(comment => (
                <div className="comment-item" key={comment.id}>
                  <button
                    className="comment-avatar"
                    type="button"
                    onClick={() => onViewProfile(comment.author)}
                    aria-label={`Xem hồ sơ ${comment.author}`}
                  >{comment.author.charAt(0).toUpperCase()}</button>
                  <div className="comment-body">
                    <div className="comment-header">
                      <strong>{comment.author}</strong>
                      <span>{formatTime(comment.createdAt)}</span>
                    </div>
                    <p>{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <div className="comment-avatar">{currentUser.slice(0, 1).toUpperCase()}</div>
            <div className="comment-input-wrap">
              <input
                type="text"
                value={commentText}
                onChange={event => {
                  setCommentText(event.target.value)
                  if (commentError) setCommentError('')
                }}
                placeholder="Viết bình luận..."
                aria-label="Nội dung bình luận"
                maxLength="500"
              />
              {commentError && <p className="comment-error">{commentError}</p>}
            </div>
            <button type="submit">Gửi</button>
          </form>
        </section>
      )}
    </article>
  )
}

export default PostCard
