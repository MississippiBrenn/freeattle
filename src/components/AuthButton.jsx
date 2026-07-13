import { useState } from 'react'

function Avatar({ user }) {
  if (user.photo) return <img className="avatar" src={user.photo} alt={user.name} />
  const initial = (user.name || user.email || '?').trim().charAt(0).toUpperCase()
  return <div className="avatar">{initial}</div>
}

export default function AuthButton({ user, onSignIn, onSignOut, firebaseEnabled }) {
  const [open, setOpen] = useState(false)

  if (!user) {
    return (
      <button className="btn google" onClick={onSignIn}>
        <span className="g">G</span>
        {firebaseEnabled ? 'Sign in with Google' : 'Sign in (demo)'}
      </button>
    )
  }

  return (
    <div className="user-menu">
      <button
        className="btn"
        onClick={() => setOpen((v) => !v)}
        style={{ paddingLeft: 6, paddingRight: 12 }}
      >
        <Avatar user={user} />
        <span>{(user.name || 'You').split(' ')[0]}</span>
      </button>
      {open && (
        <div className="user-card">
          <div className="name">{user.name || 'Signed in'}</div>
          <div className="email">{user.email}</div>
          <button
            className="btn"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => {
              setOpen(false)
              onSignOut()
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
