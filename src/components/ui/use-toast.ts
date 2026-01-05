import * as React from "react"

type ToastVariant = "default" | "success" | "warning" | "error" | "destructive"

export type ToastProps = {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactElement
  variant?: ToastVariant
  duration?: number
}

type State = {
  toasts: ToastProps[]
}

type Action =
  | { type: "ADD_TOAST"; toast: ToastProps }
  | { type: "DISMISS_TOAST"; toastId?: string }
  | { type: "REMOVE_TOAST"; toastId?: string }

const TOAST_LIMIT = 3
const TOAST_REMOVE_DELAY = 1000

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()

const listeners: Array<(state: State) => void> = []

let memoryState: State = { toasts: [] }

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action)
  listeners.forEach((listener) => listener(memoryState))
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD_TOAST": {
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }
    }

    case "DISMISS_TOAST": {
      const { toastId } = action

      if (toastId) {
        const timeout = toastTimeouts.get(toastId)
        if (!timeout) {
          toastTimeouts.set(
            toastId,
            setTimeout(() => {
              toastTimeouts.delete(toastId)
              dispatch({ type: "REMOVE_TOAST", toastId })
            },
            TOAST_REMOVE_DELAY)
          )
        }
      } else {
        state.toasts.forEach((t) => {
          const timeout = toastTimeouts.get(t.id)
          if (!timeout) {
            toastTimeouts.set(
              t.id,
              setTimeout(() => {
                toastTimeouts.delete(t.id)
                dispatch({ type: "REMOVE_TOAST", toastId: t.id })
              },
              TOAST_REMOVE_DELAY)
            )
          }
        })
      }

      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId || toastId === undefined ? { ...t, duration: 0 } : t
        ),
      }
    }

    case "REMOVE_TOAST": {
      if (action.toastId === undefined) {
        return {
          ...state,
          toasts: [],
        }
      }

      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
    }

    default:
      return state
  }
}

export function toast(props: Omit<ToastProps, "id">) {
  const id = genId()

  const toastItem: ToastProps = {
    ...props,
    id,
  }

  dispatch({ type: "ADD_TOAST", toast: toastItem })

  const duration = props.duration ?? 3500

  if (duration > 0) {
    setTimeout(() => {
      dispatch({ type: "DISMISS_TOAST", toastId: id })
    }, duration)
  }

  return {
    id,
    dismiss: () => dispatch({ type: "DISMISS_TOAST", toastId: id }),
    update: (next: Partial<Omit<ToastProps, "id">>) =>
      dispatch({ type: "ADD_TOAST", toast: { ...toastItem, ...next, id } }),
  }
}

export function useToast() {
  const [state, setState] = React.useState<State>(memoryState)

  React.useEffect(() => {
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return {
    ...state,
    toast,
    dismiss: (toastId?: string) => dispatch({ type: "DISMISS_TOAST", toastId }),
  }
}
