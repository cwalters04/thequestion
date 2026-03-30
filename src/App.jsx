import { useCallback, useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import './App.css'

const ESCAPE_DISTANCE = 130
const PUSH_STRENGTH = 28
const MAX_OFFSET = 140

function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max)
}

export default function App() {
  const [accepted, setAccepted] = useState(false)
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 })
  const noBtnRef = useRef(null)

  const onMouseMove = useCallback((e) => {
    const btn = noBtnRef.current
    if (!btn) return

    const rect = btn.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = cx - e.clientX
    const dy = cy - e.clientY
    const dist = Math.hypot(dx, dy)

    if (dist < ESCAPE_DISTANCE && dist > 1) {
      const nx = dx / dist
      const ny = dy / dist
      const urgency = (ESCAPE_DISTANCE - dist) / ESCAPE_DISTANCE
      setNoOffset((prev) => ({
        x: clamp(prev.x + nx * PUSH_STRENGTH * urgency, -MAX_OFFSET, MAX_OFFSET),
        y: clamp(prev.y + ny * PUSH_STRENGTH * urgency, -MAX_OFFSET, MAX_OFFSET),
      }))
    }
  }, [])

  useEffect(() => {
    window.addEventListener('mousemove', onMouseMove)
    return () => window.removeEventListener('mousemove', onMouseMove)
  }, [onMouseMove])

  useEffect(() => {
    if (!accepted) return

    const colors = ['#ff6b9d', '#f472b6', '#e879f9', '#c084fc', '#fcd34d', '#fef08a']

    const burst = () => {
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.55 },
        colors,
        ticks: 200,
      })
    }

    burst()

    const id = window.setInterval(() => {
      confetti({
        particleCount: 8,
        angle: 60,
        spread: 40,
        origin: { x: 0, y: 0.6 },
        colors,
      })
      confetti({
        particleCount: 8,
        angle: 120,
        spread: 40,
        origin: { x: 1, y: 0.6 },
        colors,
      })
    }, 400)

    return () => clearInterval(id)
  }, [accepted])

  if (accepted) {
    return (
      <div className="proposal celebration">
        <div className="celebration-inner">
          <p className="celebration-emoji" aria-hidden="true">
            💕
          </p>
          <h1 className="celebration-title">
            {"You're awesome! Here's to more good times!"}
          </h1>
          <p className="celebration-sub">Officially official.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="proposal ask">
      <h1 className="proposal-title">
        Camille, will you be my girlfriend?
      </h1>
      <div className="choices">
        <button
          type="button"
          className="choice choice-yes"
          onClick={() => setAccepted(true)}
        >
          Yes
        </button>
        <div className="no-zone">
          <button
            ref={noBtnRef}
            type="button"
            className="choice choice-no"
            style={{
              transform: `translate(${noOffset.x}px, ${noOffset.y}px)`,
            }}
          >
            No
          </button>
        </div>
      </div>
    </div>
  )
}
