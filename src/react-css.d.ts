import 'react'

declare module 'react' {
  interface CSSProperties {
    // Cho phép đặt biến CSS qua thuộc tính style.
    [name: `--${string}`]: string | number | undefined
  }
}
