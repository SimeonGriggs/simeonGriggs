import {z} from 'zod'

// Portable Text blocks are passed through without validation
export const typedObjectZ = z.any()
