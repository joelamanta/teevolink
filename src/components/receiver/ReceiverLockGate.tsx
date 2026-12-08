import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Lock } from 'lucide-react'
import { useLang } from '../../contexts/LangContext'
import { markReceiverUnlocked, verifyReceiverPassword } from './receiverUnlock'

type Props = {
  onUnlocked: () => void
}

export default function ReceiverLockGate({ onUnlocked }: Props) {
  const { t } = useLang()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (verifyReceiverPassword(password)) {
      markReceiverUnlocked()
      onUnlocked()
      return
    }
    setError(t('receiver.lock.error'))
    setPassword('')
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receiver-lock-title"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg3)',
        padding: 24,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
        style={{
          width: '100%',
          maxWidth: 380,
          background: 'var(--bg)',
          border: '1px solid var(--bd)',
          borderRadius: 'var(--rl)',
          padding: '28px 26px',
          boxShadow: '0 24px 48px rgba(0,0,0,0.35)',
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            background: 'var(--acl)',
            border: '1px solid rgba(120,190,31,0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 18,
            color: 'var(--acd)',
          }}
        >
          <Lock size={20} aria-hidden />
        </div>

        <h2
          id="receiver-lock-title"
          style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700, color: 'var(--tx)' }}
        >
          {t('receiver.lock.title')}
        </h2>
        <p style={{ margin: '0 0 22px', fontSize: 13, color: 'var(--tx2)', lineHeight: 1.55 }}>
          {t('receiver.lock.subtitle')}
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--tx3)' }}>
              {t('receiver.lock.label')}
            </span>
            <input
              type="password"
              autoComplete="off"
              autoFocus
              value={password}
              onChange={e => {
                setPassword(e.target.value)
                if (error) setError(null)
              }}
              style={{
                width: '100%',
                padding: '10px 12px',
                fontSize: 14,
                color: 'var(--tx)',
                background: 'var(--bg2)',
                border: `1px solid ${error ? 'rgba(239,68,68,0.45)' : 'var(--bd)'}`,
                borderRadius: 'var(--r)',
                outline: 'none',
              }}
            />
          </label>

          {error && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--r)',
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.25)',
                fontSize: 12,
                color: 'var(--rdx)',
                lineHeight: 1.45,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            style={{
              marginTop: 4,
              padding: '11px 16px',
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--bg)',
              background: 'var(--ac)',
              border: 'none',
              borderRadius: 'var(--r)',
              cursor: 'pointer',
            }}
          >
            {t('receiver.lock.submit')}
          </button>
        </form>
      </motion.div>
    </div>
  )
}