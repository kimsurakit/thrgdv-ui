export {}

declare global {
  interface Window {
    $message: any
    $dialog: any
    $notification: any
    $loading: any
  }
}
