import { notFound } from 'next/navigation'
import { RESOURCE_CONFIGS } from '@/features/admin/model/resources'
import { ResourceManager } from '@/features/admin/ui/ResourceManager'

export default async function AdminResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params
  const config = RESOURCE_CONFIGS[resource]
  if (!config) notFound()
  return <ResourceManager config={config} />
}
