import { useState } from 'react'

function CreatePostForm({ onAddPost, sending = false }) {
  const [topic, setTopic] = useState('Học tập')
  const [content, setContent] = useState('')
  const [image, setImage] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (!content.trim() && !image) {
      setError('Hãy nhập nội dung hoặc chọn ảnh cho bài viết.')
      return
    }

    const submitted = await onAddPost({
      topic,
      content: content.trim(),
      image,
    })
    if (submitted === false) return
    setTopic('Học tập')
    setContent('')
    setImage('')
    setError('')
  }

  return (
    <form className="create-post-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <div>
          <span className="eyebrow">Chia sẻ ngay</span>
          <h2>Tạo bài viết mới</h2>
        </div>
      </div>
      <div className="form-grid">
        <label>
          Chủ đề
          <select value={topic} onChange={event => setTopic(event.target.value)}>
            <option>Học tập</option>
            <option>Công nghệ</option>
            <option>Chia sẻ</option>
          </select>
        </label>
      </div>
      <label className="content-label">
        Nội dung
        <textarea
          value={content}
          placeholder="Bạn đang nghĩ gì?"
          onChange={event => setContent(event.target.value)}
          rows="4"
        />
      </label>
      <label className="image-upload-label">
        Thêm ảnh <span>(tối đa 500 KB)</span>
        <input
          type="file"
          accept="image/*"
          onChange={event => {
            const file = event.target.files?.[0]
            if (!file) {
              setImage('')
              return
            }
            if (!file.type.startsWith('image/')) {
              setError('Vui lòng chọn tệp ảnh.')
              event.target.value = ''
              return
            }
            if (file.size > 500 * 1024) {
              setError('Ảnh cần nhỏ hơn 500 KB để lưu trên thiết bị.')
              event.target.value = ''
              return
            }
            const reader = new FileReader()
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                setImage(reader.result)
                setError('')
              } else {
                setError('Không thể đọc ảnh đã chọn.')
              }
            }
            reader.onerror = () => setError('Không thể đọc ảnh đã chọn.')
            reader.readAsDataURL(file)
          }}
        />
      </label>
      {image && <img className="image-preview" src={image} alt="Ảnh xem trước bài viết" />}
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <button className="primary-button" type="submit" disabled={sending}>
          {sending ? 'Đang gửi...' : 'Đăng bài'}
        </button>
      </div>
    </form>
  )
}

export default CreatePostForm
