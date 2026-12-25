import { useEffect, useMemo, useState } from 'react'
import CreatePostForm from './components/CreatePostForm.jsx'
import NewsFeed from './components/NewsFeed.jsx'
import Footer from './components/Footer.jsx'
import { getPosts, sendPost } from './services/postService.js'

const initialPosts = [
  {
    id: 1,
    author: 'Lan',
    topic: 'Học tập',
    content: 'Hôm nay mình học React Conditional Rendering và thấy cách dùng if, toán tử ba ngôi với toán tử && trong JSX rất tiện lợi.',
    likes: 3,
    liked: false,
    myReaction: null,
    reactions: { like: 3, love: 0, celebrate: 0 },
    comments: [],
    saved: false,
    image: '',
    createdAt: Date.now() - 1000 * 60 * 18,
  },
  {
    id: 2,
    author: 'Minh',
    topic: 'Công nghệ',
    content: 'Chia sẻ một kinh nghiệm nhỏ: luôn kiểm tra dữ liệu đầu vào trước khi render, xử lý trạng thái rỗng để giao diện không bị bối rối. Với danh sách dài, có thể hiển thị bản xem ngắn rồi cho người dùng mở rộng nội dung khi cần.',
    likes: 5,
    liked: true,
    myReaction: null,
    reactions: { like: 5, love: 0, celebrate: 0 },
    comments: [],
    saved: false,
    image: '',
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
  },
  {
    id: 3,
    author: 'Hương',
    topic: 'Chia sẻ',
    content: 'Chúc cả lớp học tốt buổi thực hành hôm nay!',
    likes: 1,
    liked: false,
    myReaction: null,
    reactions: { like: 1, love: 0, celebrate: 0 },
    comments: [],
    saved: false,
    image: '',
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
  },
]

const reactionTypes = ['like', 'love', 'celebrate']

function readStorage(key, fallback, validate) {
  try {
    const value = localStorage.getItem(key)
    if (value === null) return fallback
    const parsed = JSON.parse(value)
    if (validate(parsed)) return parsed
    console.error(`Dữ liệu lưu "${key}" không đúng định dạng.`)
  } catch (error) {
    console.error(`Không thể đọc dữ liệu lưu "${key}".`, error)
  }
  return fallback
}

function getPostData() {
  const stored = readStorage('letters-posts-v1', initialPosts, Array.isArray)
  return stored.map(post => {
    const legacyComments = readStorage(`letters-comments-${post.id}`, [], Array.isArray)
    const reaction = reactionTypes.includes(post.myReaction)
      ? post.myReaction
      : post.liked ? 'like' : null
    return {
      ...post,
      myReaction: reaction,
      reactions: {
        like: post.reactions?.like ?? post.likes ?? 0,
        love: post.reactions?.love ?? 0,
        celebrate: post.reactions?.celebrate ?? 0,
      },
      comments: Array.isArray(post.comments) && post.comments.length
        ? post.comments
        : legacyComments,
      saved: Boolean(post.saved),
      image: post.image || '',
      createdAt: post.createdAt || Date.now(),
    }
  })
}

function formatTime(timestamp) {
  if (typeof timestamp !== 'number') return timestamp || 'Vừa xong'
  const elapsed = Math.max(0, Date.now() - timestamp)
  const minutes = Math.floor(elapsed / 60000)
  if (minutes < 1) return 'Vừa xong'
  if (minutes < 60) return `${minutes} phút trước`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} giờ trước`
  return new Date(timestamp).toLocaleDateString('vi-VN')
}

function App() {
  const [posts, setPosts] = useState(getPostData)
  const [profile, setProfile] = useState(() =>
    readStorage('letters-profile-v1', { name: 'Sinh viên', bio: 'Mạng xã hội học tập' },
      value => Boolean(value && typeof value.name === 'string' && typeof value.bio === 'string'))
  )
  const [following, setFollowing] = useState(() =>
    readStorage('letters-following-v1', [], Array.isArray)
  )
  const [notifications, setNotifications] = useState(() =>
    readStorage('letters-notifications-v1', [], Array.isArray)
  )
  const [showForm, setShowForm] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileEditor, setShowProfileEditor] = useState(false)
  const [selectedProfile, setSelectedProfile] = useState(null)
  const [activeFeed, setActiveFeed] = useState('all')
  const [selectedTopic, setSelectedTopic] = useState('Tất cả')
  const [likedOnly, setLikedOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [storageError, setStorageError] = useState('')
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [apiLoading, setApiLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      localStorage.setItem('letters-posts-v1', JSON.stringify(posts))
      localStorage.setItem('letters-profile-v1', JSON.stringify(profile))
      localStorage.setItem('letters-following-v1', JSON.stringify(following))
      localStorage.setItem('letters-notifications-v1', JSON.stringify(notifications))
    }).then(() => {
      if (active) setStorageError('')
    }).catch(error => {
      console.error('Không thể lưu dữ liệu vào trình duyệt.', error)
      if (active) setStorageError('Không thể lưu dữ liệu. Bộ nhớ trình duyệt có thể đã đầy.')
    })
    return () => {
      active = false
    }
  }, [posts, profile, following, notifications])

  useEffect(() => {
    const controller = new AbortController()

    async function loadInitialApiPosts() {
      try {
        setLoading(true)
        setApiError('')
        const apiPosts = await getPosts(controller.signal)
        setPosts(current => {
          const existingIds = new Set(current.map(post => post.id))
          return [
            ...current,
            ...apiPosts.filter(post => !existingIds.has(post.id)),
          ]
        })
      } catch (error) {
        if (error.name !== 'AbortError') setApiError(error.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadInitialApiPosts()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    document.title = `Letters Social Mini - ${posts.length} bài viết`
  }, [posts.length])

  async function reloadApiPosts() {
    const controller = new AbortController()
    try {
      setApiLoading(true)
      setApiError('')
      const apiPosts = await getPosts(controller.signal)
      setPosts(current => [
        ...current.filter(post => !String(post.id).startsWith('api-')),
        ...apiPosts,
      ])
    } catch (error) {
      setApiError(error.message)
    } finally {
      setApiLoading(false)
    }
  }

  function addNotification(post, type, text) {
    if (post.author === profile.name) return
    setNotifications(current => [{
      id: Date.now() + Math.random(),
      postId: post.id,
      actor: profile.name,
      type,
      text,
      createdAt: Date.now(),
      read: false,
    }, ...current].slice(0, 50))
  }

  async function handleAddPost(post) {
    try {
      setSending(true)
      setSendError('')
      await sendPost(post)
      setPosts(current => [{
        ...post,
        id: `local-${Date.now()}`,
        author: profile.name,
        likes: 0,
        liked: false,
        myReaction: null,
        reactions: { like: 0, love: 0, celebrate: 0 },
        comments: [],
        saved: false,
        createdAt: Date.now(),
      }, ...current])
      setActiveFeed('all')
      setShowForm(false)
      setSelectedTopic('Tất cả')
      setLikedOnly(false)
      setSearch('')
      return true
    } catch (error) {
      setSendError(error.message)
      return false
    } finally {
      setSending(false)
    }
  }

  function handleReact(id, reaction) {
    const post = posts.find(item => item.id === id)
    if (!post) return
    const previousReaction = post.myReaction
    const nextReaction = previousReaction === reaction ? null : reaction

    setPosts(current => current.map(item => {
      if (item.id !== id) return item
      const reactions = { ...item.reactions }
      if (previousReaction && reactionTypes.includes(previousReaction)) {
        reactions[previousReaction] = Math.max(0, reactions[previousReaction] - 1)
      }
      if (nextReaction) reactions[nextReaction] += 1
      return {
        ...item,
        myReaction: nextReaction,
        liked: nextReaction === 'like',
        reactions,
        likes: Object.values(reactions).reduce((total, count) => total + count, 0),
      }
    }))

    if (nextReaction) {
      const reactionName = { like: 'thích', love: 'thả tim', celebrate: 'chúc mừng' }[nextReaction]
      addNotification(post, 'reaction', `đã ${reactionName} bài viết của bạn`)
    }
  }

  function handleAddComment(postId, text) {
    const post = posts.find(item => item.id === postId)
    if (!post) return
    const comment = {
      id: Date.now() + Math.random(),
      author: profile.name,
      text,
      createdAt: Date.now(),
    }
    setPosts(current => current.map(item =>
      item.id === postId ? { ...item, comments: [...item.comments, comment] } : item
    ))
    addNotification(post, 'comment', 'đã bình luận về bài viết của bạn')
  }

  function toggleFollow(author) {
    if (!author || author === profile.name) return
    setFollowing(current =>
      current.includes(author)
        ? current.filter(name => name !== author)
        : [...current, author]
    )
  }

  function toggleSaved(id) {
    setPosts(current => current.map(post =>
      post.id === id ? { ...post, saved: !post.saved } : post
    ))
  }

  function markNotificationsRead() {
    setNotifications(current => current.map(item => ({ ...item, read: true })))
  }

  const unreadCount = notifications.filter(item => !item.read).length
  const filteredPosts = useMemo(() => posts.filter(post => {
    const matchesTopic = selectedTopic === 'Tất cả' || post.topic === selectedTopic
    const matchesLiked = !likedOnly || post.myReaction !== null
    const matchesSearch = `${post.author} ${post.topic} ${post.content}`
      .toLocaleLowerCase('vi')
      .includes(search.trim().toLocaleLowerCase('vi'))
    const matchesFeed = activeFeed === 'following'
      ? following.includes(post.author)
      : activeFeed === 'saved'
        ? post.saved
        : true
    return matchesTopic && matchesLiked && matchesSearch && matchesFeed
  }), [posts, selectedTopic, likedOnly, search, activeFeed, following])

  const suggestedUsers = [...new Set(posts.map(post => post.author))]
    .filter(author => author !== profile.name && !following.includes(author))
    .slice(0, 4)
  const viewedProfilePosts = selectedProfile
    ? posts.filter(post => post.author === selectedProfile)
    : []
  const apiPostCount = posts.filter(post => String(post.id).startsWith('api-')).length
  const localPostCount = posts.filter(post => !String(post.id).startsWith('api-')).length

  const feedTitle = activeFeed === 'following'
    ? 'Đang theo dõi'
    : activeFeed === 'saved'
      ? 'Bài viết đã lưu'
      : 'Bảng tin'

  function clearFilters() {
    setSelectedTopic('Tất cả')
    setLikedOnly(false)
    setSearch('')
    setActiveFeed('all')
  }

  return (
    <div className="app-page">
      <header className="app-header">
        <div className="header-inner">
          <button className="brand" type="button" onClick={() => setActiveFeed('all')}>
            <span className="brand-mark">L</span>
            <span>Letters</span>
          </button>
          <nav className="top-nav" aria-label="Điều hướng chính">
            <button
              className={`nav-link ${activeFeed === 'all' ? 'active' : ''}`}
              type="button"
              onClick={() => setActiveFeed('all')}
            >Bảng tin</button>
            <button
              className={`nav-link ${activeFeed === 'following' ? 'active' : ''}`}
              type="button"
              onClick={() => setActiveFeed('following')}
            >Đang theo dõi</button>
            <button
              className={`nav-link ${activeFeed === 'saved' ? 'active' : ''}`}
              type="button"
              onClick={() => setActiveFeed('saved')}
            >Đã lưu</button>
          </nav>
          <div className="header-actions">
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Tìm bài viết..."
                aria-label="Tìm bài viết"
              />
            </label>
            <div className="notification-wrap">
              <button
                className="notification-button"
                type="button"
                aria-label={`Thông báo, ${unreadCount} chưa đọc`}
                onClick={() => {
                  setShowNotifications(value => !value)
                  markNotificationsRead()
                }}
              >
                ♧
                {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
              </button>
              {showNotifications && (
                <section className="notification-popover">
                  <div className="popover-heading">
                    <strong>Thông báo</strong>
                    <button type="button" onClick={markNotificationsRead}>Đã đọc hết</button>
                  </div>
                  {notifications.length === 0
                    ? <p className="notification-empty">Chưa có thông báo mới.</p>
                    : notifications.slice(0, 8).map(item => (
                      <button
                        className={`notification-item ${item.read ? '' : 'unread'}`}
                        type="button"
                        key={item.id}
                        onClick={() => {
                          setShowNotifications(false)
                          setActiveFeed('all')
                        }}
                      >
                        <span className="notification-icon">
                          {item.type === 'comment' ? '◯' : '♥'}
                        </span>
                        <span>
                          <strong>{item.actor}</strong> {item.text}
                          <small>{formatTime(item.createdAt)}</small>
                        </span>
                      </button>
                    ))}
                </section>
              )}
            </div>
            <button
              className="header-avatar"
              type="button"
              aria-label="Chỉnh sửa hồ sơ"
              onClick={() => setShowProfileEditor(value => !value)}
            >{profile.name.slice(0, 1).toUpperCase()}</button>
          </div>
        </div>
      </header>

      <main className="app-shell">
        <section className="feed-column">
          {storageError && <p className="storage-warning" role="alert">{storageError}</p>}
          {showProfileEditor && (
            <form
              className="profile-editor"
              onSubmit={event => {
                event.preventDefault()
                const data = new FormData(event.currentTarget)
                const name = String(data.get('name') || '').trim()
                const bio = String(data.get('bio') || '').trim()
                if (name) {
                  if (name !== profile.name) {
                    const previousName = profile.name
                    setPosts(current => current.map(post => ({
                      ...post,
                      author: post.author === previousName ? name : post.author,
                      comments: post.comments.map(comment => ({
                        ...comment,
                        author: comment.author === previousName ? name : comment.author,
                      })),
                    })))
                    setNotifications(current => current.map(item => ({
                      ...item,
                      actor: item.actor === previousName ? name : item.actor,
                    })))
                    setFollowing(current => current.filter(author => author !== name))
                  }
                  setProfile({ name, bio: bio || 'Mạng xã hội học tập' })
                }
                setShowProfileEditor(false)
              }}
            >
              <strong>Chỉnh sửa hồ sơ</strong>
              <input name="name" defaultValue={profile.name} maxLength="40" required aria-label="Tên hiển thị" />
              <input name="bio" defaultValue={profile.bio} maxLength="80" aria-label="Giới thiệu" />
              <button className="primary-button" type="submit">Lưu hồ sơ</button>
            </form>
          )}
          {showForm && (
            <div>
              {sending && <p role="status" className="api-status">Đang gửi bài viết...</p>}
              {sendError && <p role="alert" className="storage-warning">{sendError}</p>}
              <CreatePostForm
                onAddPost={handleAddPost}
                sending={sending}
              />
            </div>
          )}

          {loading && <p role="status" className="api-status">Đang tải bài viết từ API...</p>}
          {apiError && <p role="alert" className="storage-warning">{apiError}. Đang dùng dữ liệu mẫu.</p>}

          <section className="filter-bar" aria-label="Bộ lọc bài viết">
            <label className="topic-control" htmlFor="topic-filter">
              <span>Chủ đề</span>
              <select
                id="topic-filter"
                value={selectedTopic}
                onChange={event => setSelectedTopic(event.target.value)}
              >
                <option>Tất cả</option>
                <option>Học tập</option>
                <option>Công nghệ</option>
                <option>Chia sẻ</option>
              </select>
            </label>
            <label className="liked-control">
              <input
                type="checkbox"
                checked={likedOnly}
                onChange={event => setLikedOnly(event.target.checked)}
              />
              <span className="custom-checkbox" aria-hidden="true">✓</span>
              Bài đã thích
            </label>
            {(selectedTopic !== 'Tất cả' || likedOnly || search || activeFeed !== 'all') && (
              <button className="clear-button" type="button" onClick={clearFilters}>
                Xóa bộ lọc
              </button>
            )}
          </section>

          <div className="feed-heading">
            <div>
              <span className="eyebrow">Cộng đồng Letters</span>
              <h1>{feedTitle}</h1>
            </div>
            <div>
              <p className="result-count">
                <strong>{filteredPosts.length}</strong> / {posts.length} bài viết
              </p>
              <p className="result-count">{localPostCount} cục bộ · {apiPostCount} từ API</p>
              <button
                className="clear-button"
                type="button"
                onClick={reloadApiPosts}
                disabled={apiLoading}
              >
                {apiLoading ? 'Đang tải lại...' : 'Tải lại từ API'}
              </button>
            </div>
          </div>

          <NewsFeed
            posts={filteredPosts}
            onReact={handleReact}
            onAddComment={handleAddComment}
            onToggleSaved={toggleSaved}
            onViewProfile={setSelectedProfile}
            onFollow={toggleFollow}
            currentUser={profile.name}
            following={following}
          />
        </section>

        <aside className="sidebar">
          <section className="profile-card">
            <div className="profile-cover"></div>
            <button
              className="profile-avatar"
              type="button"
              onClick={() => setShowProfileEditor(true)}
              aria-label="Chỉnh sửa hồ sơ"
            >{profile.name.slice(0, 2).toUpperCase()}</button>
            <h2>{profile.name}</h2>
            <p>{profile.bio}</p>
            <div className="profile-stats">
              <div><strong>{posts.filter(post => post.author === profile.name).length}</strong><span>Bài viết</span></div>
              <div><strong>{following.length}</strong><span>Đang theo dõi</span></div>
            </div>
            <button
              className="edit-profile-button"
              type="button"
              onClick={() => setShowProfileEditor(value => !value)}
            >Chỉnh sửa hồ sơ</button>
          </section>

          <section className="suggestions-card">
            <div className="suggestions-heading">
              <h2>Gợi ý kết nối</h2>
              <span>✦</span>
            </div>
            {suggestedUsers.length === 0
              ? <p className="suggestions-empty">Bạn đã theo dõi mọi người rồi!</p>
              : suggestedUsers.map(name => (
                <div className="suggested-user" key={name}>
                  <button
                    className="suggested-avatar"
                    type="button"
                    onClick={() => setSelectedProfile(name)}
                  >{name.slice(0, 1).toUpperCase()}</button>
                  <button
                    className="suggested-name"
                    type="button"
                    onClick={() => setSelectedProfile(name)}
                  >{name}</button>
                  <button className="follow-button" type="button" onClick={() => toggleFollow(name)}>
                    Theo dõi
                  </button>
                </div>
              ))}
          </section>
          <Footer />
        </aside>
      </main>

      {selectedProfile && (
        <div className="modal-backdrop" onClick={() => setSelectedProfile(null)}>
          <section
            className="user-profile-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Hồ sơ ${selectedProfile}`}
            onClick={event => event.stopPropagation()}
          >
            <button className="modal-close" type="button" onClick={() => setSelectedProfile(null)}>×</button>
            <div className="modal-cover"></div>
            <div className="modal-user-avatar">{selectedProfile.slice(0, 2).toUpperCase()}</div>
            <h2>{selectedProfile}</h2>
            <p>Thành viên cộng đồng Letters</p>
            <div className="modal-user-stats">
              <span><strong>{viewedProfilePosts.length}</strong> bài viết</span>
              <span><strong>{following.includes(selectedProfile) ? 'Đang theo dõi' : 'Cộng đồng'}</strong></span>
            </div>
            <button
              className={`primary-button modal-follow ${following.includes(selectedProfile) ? 'secondary-button' : ''}`}
              type="button"
              onClick={() => toggleFollow(selectedProfile)}
            >{following.includes(selectedProfile) ? 'Đang theo dõi' : 'Theo dõi'}</button>
            <div className="modal-post-list">
              <strong>Bài viết gần đây</strong>
              {viewedProfilePosts.length === 0
                ? <p>Chưa có bài viết.</p>
                : viewedProfilePosts.slice(0, 3).map(post => (
                  <p key={post.id}>{post.content.slice(0, 90)}{post.content.length > 90 ? '...' : ''}</p>
                ))}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
