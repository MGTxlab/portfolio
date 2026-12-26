import { useEffect, useState } from 'react'
import { reducedMotion } from '../lib/motion'

/** Texte qui s'écrit, s'efface et passe au suivant. Version figée si mouvement réduit. */
export function Typewriter({ words, className }: { words: string[]; className?: string }) {
  const [text, setText] = useState(words[0])
  const reduce = typeof window !== 'undefined' && reducedMotion()

  useEffect(() => {
    if (reduce) return
    let i = 0
    let len = words[0].length
    let deleting = false
    let timer = 0
    const step = () => {
      const word = words[i]
      if (!deleting) {
        len++
        if (len >= word.length) {
          len = word.length
          deleting = true
          setText(word)
          timer = window.setTimeout(step, 1700)
          return
        }
      } else {
        len--
        if (len <= 0) {
          len = 0
          deleting = false
          i = (i + 1) % words.length
          setText('')
          timer = window.setTimeout(step, 260)
          return
        }
      }
      setText(words[i].slice(0, len))
      timer = window.setTimeout(step, deleting ? 32 : 62)
    }
    // le premier mot est affiché complet, puis le cycle commence
    setText(words[0])
    deleting = true
    timer = window.setTimeout(step, 1900)
    return () => clearTimeout(timer)
  }, [words, reduce])

  if (reduce) return <span className={className}>{words.join(' · ')}</span>

  return (
    <span className={className}>
      <span className="sr-only">{words.join(', ')}</span>
      <span aria-hidden="true">
        {text}
        <span className="caret" />
      </span>
    </span>
  )
}
