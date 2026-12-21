declare module '*.mdx' {
  import type { ComponentType } from 'react'

  interface MdxContentProps {
    components?: Record<string, ComponentType<any>>
  }

  const Content: ComponentType<MdxContentProps>
  export default Content
}
