import { QueryClient } from '@tanstack/react-query'

/* یک نمونهٔ سراسری QueryClient — staleTime منطقی، retry کم، بدون refetch روی focus. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
