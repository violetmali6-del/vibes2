export function useAuthEvents() {
  function dispatchLoginEvent() {
    window.dispatchEvent(new CustomEvent('userLoggedIn'))
  }

  function dispatchLogoutEvent() {
    window.dispatchEvent(new CustomEvent('userLoggedOut'))
  }

  return {
    dispatchLoginEvent,
    dispatchLogoutEvent
  }
}
