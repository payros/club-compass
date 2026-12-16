'use client'

import { useRouter } from 'next/navigation'
import { Toaster as ChakraToaster, Portal, Spinner, Stack, Toast, createToaster } from '@chakra-ui/react'

export const toaster = createToaster({
  // Not bottom: iOS browsers tint their bottom toolbar with the color of fixed elements at the bottom edge.
  // Offset from the top so the toast doesn't touch the edge and tint the top bar either.
  placement: 'top-end',
  offsets: { top: '6rem', right: '1rem', bottom: '1rem', left: '1rem' },
  pauseOnPageIdle: true,
})

export const Toaster = () => {
  const router = useRouter()

  // Toasts with `meta.href` navigate there when clicked (except on the close button).
  function handleToastClick(event, toast) {
    const href = toast.meta?.href
    if (!href || event.target.closest('[data-part="close-trigger"]')) return
    toaster.dismiss(toast.id)
    router.push(href)
  }

  return (
    <Portal>
      <ChakraToaster toaster={toaster} insetInline={{ mdDown: '4' }}>
        {(toast) => (
          <Toast.Root
            width={{ md: 'sm' }}
            cursor={toast.meta?.href ? 'pointer' : undefined}
            onClick={(event) => handleToastClick(event, toast)}
          >
            {toast.type === 'loading' ? <Spinner size="sm" color="blue.solid" /> : <Toast.Indicator />}
            <Stack gap="1" flex="1" maxWidth="100%">
              {toast.title && <Toast.Title>{toast.title}</Toast.Title>}
              {toast.description && <Toast.Description>{toast.description}</Toast.Description>}
            </Stack>
            {toast.action && <Toast.ActionTrigger>{toast.action.label}</Toast.ActionTrigger>}
            {toast.closable && <Toast.CloseTrigger />}
          </Toast.Root>
        )}
      </ChakraToaster>
    </Portal>
  )
}
