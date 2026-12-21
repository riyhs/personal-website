import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'

interface MdxPreProps extends HTMLAttributes<HTMLPreElement> {
  children?: ReactNode
  'data-language'?: string
  'data-title'?: string
}

async function writeClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  textarea.remove()
}

export function MdxPre({
  children,
  style,
  'data-title': title,
  'data-language': language,
  ...props
}: MdxPreProps) {
  const preRef = useRef<HTMLPreElement>(null)
  const timeoutRef = useRef<number | undefined>(undefined)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== undefined) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const preStyle =
    style && typeof style === 'object'
      ? ({ ...style, backgroundColor: 'transparent' } as CSSProperties)
      : style
  const wrapperStyle =
    style && typeof style === 'object'
      ? ({
          backgroundColor: (style as CSSProperties).backgroundColor,
          color: (style as CSSProperties).color,
        } as CSSProperties)
      : undefined

  const handleCopy = async () => {
    const text = preRef.current?.textContent ?? ''
    try {
      await writeClipboard(text)
      setCopied(true)
      if (timeoutRef.current !== undefined) {
        window.clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard access can be blocked; keep the button usable without throwing.
    }
  }

  return (
    <div className="code-block" style={wrapperStyle}>
      <div className="code-block-bar">
        <span className="code-block-language">{title ?? language ?? 'code'}</span>
        <button
          type="button"
          className="code-block-copy"
          onClick={handleCopy}
          aria-label={copied ? 'Code copied' : 'Copy code'}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre ref={preRef} {...props} style={preStyle}>
        {children}
      </pre>
    </div>
  )
}
