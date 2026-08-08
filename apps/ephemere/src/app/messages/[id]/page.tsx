import { Conversation } from '@/components/messages/Conversation'

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <Conversation threadId={id} />
}
