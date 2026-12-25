import { useState } from 'react'

function Footer() {
  const [suggestion, setSuggestion] = useState('')
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!suggestion.trim()) {
      setMessage('Vui lòng nhập góp ý.')
      return
    }
    setMessage('Cảm ơn bạn đã gửi góp ý!')
    setSuggestion('')
  }

  return (
    <footer className="app-footer">
      <div className="footer-heading">
        <span className="footer-icon" aria-hidden="true">✦</span>
        <h2>Góp ý cho chúng mình</h2>
      </div>
      <form className="feedback-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={suggestion}
          onChange={event => setSuggestion(event.target.value)}
          placeholder="Nhập góp ý..."
        />
        <button type="submit">Gửi</button>
      </form>
      {message && <p>{message}</p>}
    </footer>
  )
}

export default Footer
