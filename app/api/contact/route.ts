import { handleForm } from '@/lib/mail-form'

export const POST = (request: Request) => handleForm(request, { isComment: false })
