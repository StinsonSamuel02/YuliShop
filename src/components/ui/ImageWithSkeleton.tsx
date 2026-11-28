import { useEffect, useRef, useState } from 'react'

type Props = {
  src: string
  alt: string
  className?: string
  imageClassName?: string
  loading?: 'eager' | 'lazy'
}

export function ImageWithSkeleton({ src, alt, className = '', imageClassName = '', loading = 'lazy' }: Props) {
  const imageRef = useRef<HTMLImageElement>(null)
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>(src ? 'loading' : 'failed')

  useEffect(() => {
    setStatus(src ? 'loading' : 'failed')
    const image = imageRef.current
    if (image?.complete && src) setStatus(image.naturalWidth > 0 ? 'loaded' : 'failed')
  }, [src])

  return <span className={`image-frame image-frame--${status} ${className}`} aria-busy={status === 'loading'}>
    {status !== 'loaded' && <span className="image-frame__skeleton" aria-hidden="true"/>}
    {src && status !== 'failed' && <img ref={imageRef} className={`image-frame__image ${imageClassName}`} src={src} alt={alt} loading={loading} onLoad={() => setStatus('loaded')} onError={() => setStatus('failed')}/>}
  </span>
}
